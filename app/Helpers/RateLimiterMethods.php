<?php

namespace App\Helpers;

use App\Services\ResponseServices;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

trait RateLimiterMethods
{
    private $retryAfterSec = 60; // 60 seconds
    private $retryAfterMinutes = 3600; // 1 hour
    private $verifyOTPMaxAttempts = 5;
    private $verifyOTPRetryAfterMinutes = 3600; // 1 hour

    //Forgot Password Username Link
    private function ensureSendOtpIsNotRateLimited(Request $request, ResponseServices $response): void
    {
        
        $keyMinute = $this->sendOtpThrottleKey($request, 'min');   // cooldown
        $keyHour   = $this->sendOtpThrottleKey($request, 'hour');  // hourly cap
        $username=$request->input('username');

        // 1 OTP per 60 seconds
        if (RateLimiter::tooManyAttempts($keyMinute, 1)) {
            $seconds = RateLimiter::availableIn($keyMinute);

            throw new HttpResponseException(
                $response->error_code(
                    "Please wait {$seconds} seconds before requesting a new OTP.",
                    429,
                    [
                        'message' => "Please wait {$seconds} seconds before requesting a new OTP.",
                        'username' => $username,
                        'retry_after_seconds' => $seconds,
                    ]
                )
            );
        }

        // 5 OTP per hour
        if (RateLimiter::tooManyAttempts($keyHour, 5)) {
            $seconds = RateLimiter::availableIn($keyHour);
            $minutes = (int) ceil($seconds / 60);

            throw new HttpResponseException(
                $response->error_code(
                    "OTP request limit reached. Try again in {$minutes} minutes.",
                    429,
                    [
                        'message' => "OTP request limit reached. Try again in {$minutes} minutes.",
                        'username' => $username,
                        'retry_after_minutes' => $minutes
                    ]
                )
            );
        }
    }

    /**
     * Call this only when you actually send OTP
     */
    private function hitSendOtpLimiter(Request $request): void
    {
        RateLimiter::hit($this->sendOtpThrottleKey($request, 'min'), $this->retryAfterSec);
        RateLimiter::hit($this->sendOtpThrottleKey($request, 'hour'), $this->retryAfterMinutes);
    }

    private function clearSendOtpRateLimit(Request $request): void
    {
        $keyMinute = $this->sendOtpThrottleKey($request, 'min'); 
        $keyHour   = $this->sendOtpThrottleKey($request, 'hour');
        RateLimiter::clear($keyMinute);
        RateLimiter::clear($keyHour);
    }

    private function sendOtpThrottleKey(Request $request, string $bucket): string
    {
        $username = trim((string) $request->input('username', ''));
        $base = Str::transliterate(Str::lower($username));
        return "send-otp:{$bucket}:{$base}";
    }

    //For Verify OTP Rate Limiting Methods
    private function ensureVerifyOtpIsNotRateLimited(Request $request, ResponseServices $response): void
    {
        $key = $this->verifyOtpThrottleKey($request);

        if (RateLimiter::tooManyAttempts($key, $this->verifyOTPMaxAttempts)) {
            $seconds = RateLimiter::availableIn($key);
            $minutes = ceil($seconds / 60);

            throw new HttpResponseException(
                $response->error_code(
                    "Too many invalid OTP attempts. Try again in {$minutes} minutes.",
                    429,
                    [
                        'message' => "Too many invalid OTP attempts.",
                        'retry_after_minutes' => $minutes
                    ]
                )
            );
        }
    }

    private function hitVerifyOtpLimiter(Request $request): void
    {
        RateLimiter::hit($this->verifyOtpThrottleKey($request), $this->verifyOTPRetryAfterMinutes);
    }

    private function verifyOtpThrottleKey(Request $request): string
    {
        $username = trim((string) $request->input('username', ''));
        $ip = (string) $request->ip();

        $base = Str::transliterate(Str::lower($username . '|' . $ip));

        return "verify-otp:{$base}";
    }

    private function remainingVerifyOtpAttempts(Request $request): int
    {
        $key = $this->verifyOtpThrottleKey($request);
        return max(0, $this->verifyOTPMaxAttempts - RateLimiter::attempts($key));
    }

    private function clearVerifyOtpLimiter(Request $request): void
    {
        RateLimiter::clear($this->verifyOtpThrottleKey($request));
    }
}