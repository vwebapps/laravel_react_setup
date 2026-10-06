<?php

namespace App\Services;

use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Http\Resources\UserResource;
use Carbon\Carbon;
use App\Services\HanuOtpService;
use App\Models\{User, OtpValidation, RefreshToken};
use App\Helpers\Helper;
use App\Helpers\FileHelper;

class AuthService
{
    use Helper, FileHelper;

    public function login($request, $response)
    {
        $username = trim($request->username);

        try {
            $user = User::query()
                ->where('is_active', 1)
                ->where(function ($query) use ($username) {
                    $query->where('email', $username)
                        ->orWhere('phone', $username);
                })
                ->first();

            if (!$user || !$user->password || !Hash::check($request->password, $user->password)) {
                return $response->error('Invalid Credentials');
            }

            Auth::guard('web')->login($user, $request->boolean('remember'));
            
            $request->session()->regenerate();

            return $response->success('Login successful', new UserResource($user));
        } 
        catch (\Exception $e) {
            return $response->server_error('Login failed. Please try again.', $e->getMessage());
        }
    }

    public function sendOtp($request, $response)
    {

        $phone = $request->phone;
        $isAdmin = $request->is_admin ?? false;

        try {
            $user = $isAdmin ? User::where('phone', $phone)->where('is_active', 1)->first() : null;
            
            if ($isAdmin && !$user) {
                return $response->success('OTP sent successfully to your registered mobile number.');
            }

            $otp = (string) random_int(100000, 999999);
            if(config('app.debug')){
                $otp = '123456';
            }
            else{
                $hanuOtp = new HanuOtpService();
                $hanuOtpResponse = $hanuOtp->send($phone, $otp);
            }

            OtpValidation::where('user_name', $phone)->delete();

            OtpValidation::create([
                'user_name' => $phone,
                'otp' => $otp,
                'is_verified' => false,
                'expires_at' => Carbon::now()->addMinutes(10),
            ]);

            $data = [];
            if (config('app.debug')) {
                $data['debug_otp'] = $otp;
            }

            return $response->success("OTP sent successfully to +91 {$phone}", $data);
        } 
        catch (\Exception $e) {
            return $response->server_error('Failed to generate OTP. Please try again.', $e->getMessage());
        }
    }

    public function verifyOtp($request, $response)
    {
        $username = $request->username;
        $otp = trim((string)$request->otp);

        try{
            $otpValidation = OtpValidation::where('user_name', $username)
                ->where('otp', $otp)
                ->where('expires_at', '>', Carbon::now())
                ->latest('id')
                ->first();

            if (!$otpValidation && config('app.debug') && $otp === '123456') {} 
            else if (!$otpValidation) {
                return $response->error('Invalid OTP. Please try again.');
            }

            $otpValidation->update([
                'is_verified' => true,
            ]);

            return $response->success('OTP verified successfully');
        }
        catch(\Exception $e){
            return $response->server_error('Failed to verify OTP. Please try again.', $e->getMessage());
        }
    }

    public function loginWithOtp($request, $response)
    {
        try {

            $username = $request->username;

            $otpVerified = OtpValidation::where('user_name', $username)->where('is_verified', 1)->latest('id')->first();

            if (!$otpVerified) {
                return $response->error('Invalid Credentials');
            }

            $user = User::where('is_active', 1)
                ->where(function ($query) use ($username) {
                    $query->where('email', $username)
                        ->orWhere('phone', $username);
                })
                ->first();

            if (!$user) {
                return $response->error('Invalid Credentials');
            }

            if ($otpVerified) {
                $otpVerified->delete();
            }

            Auth::guard('web')->login($user, false);

            $request->session()->regenerate();

            $data=[
                'user' => new UserResource($user),
                'tokens' => $this->issueTokenPair($user, 'app'),
            ];

            return $response->success('Login successful', $data);
        } 
        catch (\Exception $e) {
            return $response->server_error('An error occurred during verification: ' . $e->getMessage());
        }
    }

    public function authUser($request, $response)
    {
        try{
            $user = $request->user();
            return $response->success('User fetched successfully.', new UserResource($user));
        }
        catch(\Exception $e){
            return $response->server_error('Unauthorized', $e->getMessage());
        }
    }

    public function updateProfile($request, $response)
    {
        try{
            
            $user = $request->user();

            $payload = [
                'first_name'  => trim($request->first_name),
                'last_name'   => $request->last_name ? trim($request->last_name) : null,
                'email'       => trim(strtolower($request->email)),
                'phone'       => $request->phone ? $this->normalizePhone($request->phone) : null,
                'gender'      => $request->gender ?? null,
                'dob'         => $request->dob ?? null,
                'updated_at'  => $this->currentTimeStamp(),
                'updated_by'  => auth()->id(),
            ];

            if ($request->password) {
                $payload['password'] = Hash::make($request->password);
            }

            if ($request->hasFile('profile_image')) {
                if ($user->profile_image) {
                    $this->deleteMediaFile($user->profile_image);
                }
                $saved = $this->saveMediaFile($request->file('profile_image'), "user_profile$user->id", 'users');
                $payload['profile_image'] = $saved['path'];
            } 
            elseif ($request->boolean('remove_image')) {
                if ($user->profile_image) {
                    $this->deleteMediaFile($user->profile_image);
                    $user->profile_image = null;
                }
            }

            $user->update($payload);

            return $response->success('Profile updated successfully', new UserResource($user));
        }
        catch(\Exception $e){
            return $response->server_error('An error occurred during update profile: ' . $e->getMessage());
        }
    }

    public function updatePassword($request, $response){
        try{

            $user = $request->user();

            if (!Hash::check($request->current_password, $user->password)) {
                return $response->error('Current password is incorrect');
            }

            $user->password = Hash::make($request->new_password);
            $user->save();

            return $response->success('Password updated successfully');
        }
        catch(\Exception $e){
            return $response->server_error('An error occurred during update password: ' . $e->getMessage());
        }

    }

    public function refresh(Request $request, ResponseServices $response)
    {
        try{
            $refreshTokenHash = hash('sha256', $request->refresh_token);

            $tokens = DB::transaction(function () use ($refreshTokenHash) {

                $storedToken = RefreshToken::with('user')
                    ->where('token_hash', $refreshTokenHash)
                    ->lockForUpdate()
                    ->first();

                if (!$storedToken || $storedToken->isExpired()) {
                    return null;
                }

                $user = $storedToken->user;
                $deviceName = $storedToken->device_name ?: 'unknown-device';
                $oldAccessTokenId = $storedToken->access_token_id;

                $storedToken->delete();

                if ($oldAccessTokenId) {
                    $user->tokens()->where('id', $oldAccessTokenId)->delete();
                }

                return $this->issueTokenPair($user, $deviceName);
            });

            if (!$tokens) {
                return $response->unauthorized('Invalid Refresh Token');
            }

            return $response->success('Token refreshed successfully.', $tokens);
        }
        catch(\Exception $e){
            return $response->server_error('An error occurred during refresh: ' . $e->getMessage());
        }
    }

    public function logout($request, $response)
    {
        try{
            $currentAccessToken = $request->user()->currentAccessToken();
            $refreshToken = $request->refresh_token;
            $authUserId = $request->user()->id;

            if ($currentAccessToken) {
                $accessTokenId = $currentAccessToken->id;
                RefreshToken::where('user_id', $authUserId)
                    ->where('access_token_id', $accessTokenId)
                    ->delete();
                $currentAccessToken->delete();
            }

            if ($refreshToken) {
                RefreshToken::where('token_hash', hash('sha256', $refreshToken))
                    ->where('user_id', $authUserId)
                    ->delete();
            }

            return $response->success('Logged out successfully.');
        }
        catch(\Exception $e){
            return $response->server_error('An error occurred during logout: ' . $e->getMessage());
        }
    }

    public function logoutAll(Request $request, ResponseServices $response)
    {
        try{
            DB::transaction(function () use ($request) {
                RefreshToken::where('user_id', $request->user()->id)->delete();
                $request->user()->tokens()->delete();
            });

            return $response->success('Logged out from all devices successfully.');
        }
        catch(\Exception $e){
            return $response->server_error('An error occurred during logout all: ' . $e->getMessage());
        }
    }

    public function issueTokenPair(User $user, string $deviceName): array
    {
        try{
            $sanctumToken = $user->createToken($deviceName, ['access-api']);
            $plainRefreshToken = Str::random(80);

            RefreshToken::create([
                'user_id' => $user->id,
                'access_token_id' => $sanctumToken->accessToken->id,
                'token_hash' => hash('sha256', $plainRefreshToken),
                'device_name' => $deviceName,
                'expires_at' => now()->addDays((int) config('app.refresh_token_expiration_days', 30)),
            ]);

            return [
                'access_token' => $sanctumToken->plainTextToken,
                'refresh_token' => $plainRefreshToken,
            ];
        }
        catch(\Exception $e){
            throw new \Exception('An error occurred during token pair issue: ' . $e->getMessage());
        }
    }
}
