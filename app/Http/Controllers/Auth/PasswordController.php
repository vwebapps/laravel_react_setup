<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Helpers\RateLimiterMethods;
use App\Mail\ForgotPasswordMail;
use App\Models\User;
use App\Services\ResponseServices;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class PasswordController extends Controller
{
    use RateLimiterMethods;

    public function forgetPassword(Request $request, ResponseServices $response)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|max:50',
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        $this->ensureSendOtpIsNotRateLimited($request, $response);

        try {
            $username = $request->username;

            $user = User::where('is_active', 1)
                ->where(function ($query) use ($username) {
                    $query->where('email', $username)
                        ->orWhere('phone', $username);
                })
                ->first();

            if ($user) {
                $this->hitSendOtpLimiter($request);

                $email = $user->email;

                $res = $this->generateResetUrl($email);

                if ($resetUrl = $res['reset_url']) {
                    Mail::to($email)->send(new ForgotPasswordMail($resetUrl));
                }
            }

            return $response->success('A password reset link has been sent to your registered email address.', [
                'retry_after_seconds' => 60,
            ]);
        } catch (\Exception $e) {
            return $response->server_error('Something went wrong, please try again later.', '');
        }
    }

    public function generateResetUrl($email)
    {
        try {
            $tokenExpMin = 30;
            $plainToken = Str::random(64);
            $tokenHash = hash('sha256', $plainToken);

            $resetUrl = url('/auth/reset-password').'?'.http_build_query([
                'email' => $email,
                'token' => $plainToken,
            ]);

            DB::table('password_reset_tokens')->where('email', $email)->delete();

            DB::table('password_reset_tokens')->insert([
                'email' => $email,
                'token' => $tokenHash,
                'url' => $resetUrl,
                'created_at' => Carbon::now('Asia/Kolkata'),
                'expires_at' => Carbon::now('Asia/Kolkata')->addMinutes($tokenExpMin),
            ]);

            return ['reset_url' => $resetUrl];
        } catch (\Exception $e) {
            return ['reset_url' => ''];
        }
    }

    public function validateResetLink(Request $request, ResponseServices $response)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'token' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        $tokenHash = hash('sha256', $request->token);

        try {
            $row = DB::table('password_reset_tokens')
                ->where('email', $request->email)
                ->where('token', $tokenHash)
                ->first();

            if (! $row || Carbon::parse($row->expires_at)->isPast()) {
                return $response->error('This reset link is invalid or has expired.');
            }

            return $response->success('Reset link is valid.');
        } catch (\Exception $e) {
            return $response->server_error('Something went wrong, please try again later.', $e->getMessage());
        }
    }

    public function confirmReset(Request $request, ResponseServices $response)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'token' => 'required|string',
            'password' => [
                'required',
                'confirmed',
                Password::min(8)->mixedCase()->numbers()->symbols(),
            ],
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        $tokenHash = hash('sha256', $request->token);

        try {
            $row = DB::table('password_reset_tokens')
                ->where('email', $request->email)
                ->where('token', $tokenHash)
                ->first();

            if (! $row || Carbon::parse($row->expires_at)->isPast()) {
                return $response->error('This reset link is invalid or has expired.');
            }

            $user = User::where('email', $request->email)->where('is_active', 1)->first();

            if (! $user) {
                return $response->error('User account not found.');
            }

            $user->password = $request->password;
            $user->save();

            DB::table('password_reset_tokens')->where('email', $request->email)->delete();

            return $response->success('Password updated successfully. You can sign in with your new password.');
        } catch (\Exception $e) {
            return $response->server_error('Something went wrong, please try again later.', $e->getMessage());
        }
    }
}
