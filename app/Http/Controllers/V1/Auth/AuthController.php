<?php

namespace App\Http\Controllers\V1\Auth;

use App\Http\Controllers\Controller;
use App\Services\ResponseServices;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Helpers\Helper;
use App\Services\AuthService;

class AuthController extends Controller
{
    use Helper;

    protected $authService;
    public function __construct(AuthService $authService)
    {
        $this->authService = $authService;
    }

    public function sendOtp(Request $request, ResponseServices $response, AuthService $authService)
    {
        $validator = Validator::make($request->all(), [
            'phone' => 'required|numeric|digits:10',
        ]);

        if ($validator->fails()) {
            return $response->error('Please enter a valid 10-digit mobile number.', $response->errorParse($validator->errors()));
        }

        return $authService->sendOtp($request, $response);
    }

    public function verifyOtp(Request $request, ResponseServices $response)
    {
        $validator = Validator::make($request->all(), [
            'phone' => 'required|numeric|digits:10',
            'otp' => 'required|numeric|digits:6',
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

    public function refresh(Request $request, ResponseServices $response)
    {
        $validator = Validator::make($request->all(), [
            'refresh_token' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        return $this->authService->refresh($request, $response);
    }

    public function logout(Request $request, ResponseServices $response)
    {
        $validator = Validator::make($request->all(), [
            'refresh_token' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $response->error('Validation error', $response->errorParse($validator->errors()));
        }

        return $this->authService->logout($request, $response);
    }

    public function logoutAll(Request $request, ResponseServices $response)
    {
        return $this->authService->logoutAll($request, $response);
    }
}
