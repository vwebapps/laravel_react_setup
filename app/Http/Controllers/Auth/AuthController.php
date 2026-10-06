<?php
namespace App\Http\Controllers\Auth;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Services\ResponseServices;
use App\Http\Resources\UserResource;
use Carbon\Carbon;
use App\Models\{User,OtpValidation};
use App\Helpers\FileHelper;
use App\Services\HanuOtpService;
use App\Services\AuthService;

class AuthController extends Controller
{
    use FileHelper;

    protected $authService;
    public function __construct(AuthService $authService)
    {
        $this->authService = $authService;
    }

    public function login(Request $request, ResponseServices $response)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|string|max:255',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        return $this->authService->login($request, $response);
    }

    public function sendOtp(Request $request, ResponseServices $response, AuthService $authService)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|numeric|digits:10',
        ]);

        if ($validator->fails()) {
            return $response->error('Please enter a valid 10-digit mobile number.', $response->errorParse($validator->errors()));
        }

        return $authService->sendOtp($request, $response);
    }

    public function verifyOtp(Request $request, ResponseServices $response)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|numeric|digits:10',
            'otp' => 'required|string|digits:6',
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        $result = $this->authService->verifyOtp($request, $response);

        if($result['status'] == 'success' && $result['code'] == 200) {
            $result = $this->authService->loginWithOtp($request, $response);
        }

        return $result;

    }

    public function authUser(Request $request, ResponseServices $response)
    {
        return $this->authService->authUser($request, $response);
    }

    public function updateProfile(Request $request, ResponseServices $response)
    {
        $user = $request->user();
        if (!$user) {
            return $response->error('User not found');
        }

        $validator = Validator::make($request->all(), [
            'first_name'    => 'nullable|string|max:100',
            'last_name'     => 'nullable|string|max:100',
            'name'          => 'nullable|string|max:200',
            'email'         => 'required|email|max:255|unique:users,email,' . $user->id,
            'phone'         => ['required', 'digits:10', Rule::unique('users', 'phone')->ignore($user->id)->where(fn ($q) => $q->whereNull('deleted_at'))],
            'gender'        => 'nullable|string|in:male,female,other',
            'dob'           => 'nullable|date',
            'password'      => 'nullable|string|min:6',
            'profile_image' => 'nullable|file|mimes:jpg,jpeg,png,webp,gif|max:5120',
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        return $this->authService->updateProfile($request, $response);
    }

    public function updatePassword(Request $request, ResponseServices $response)
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'new_password'     => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        return $this->authService->updatePassword($request, $response);
    }

    public function logout(Request $request, ResponseServices $response)
    {
        try {
            $guard = Auth::guard('web');
            $user = $request->user();

            if ($user !== null && method_exists($user, 'tokens')) {
                $user->tokens()->delete();
            }

            $guard->logout();

            $request->session()->invalidate();
            $request->session()->regenerateToken();

            $sessionCookie = config('session.cookie');
            $sessionPath = config('session.path', '/');
            $sessionDomain = config('session.domain');
            $rememberCookie = $guard->getRecallerName();

            return $response->success('Logged out successfully')
                ->withCookie(cookie()->forget($sessionCookie, $sessionPath, $sessionDomain))
                ->withCookie(cookie()->forget($rememberCookie, $sessionPath, $sessionDomain));
        } 
        catch (\Exception $e) {
            return $response->error('Error during logout', $e->getMessage());
        }
    }
}