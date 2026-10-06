<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class HanuOtpService
{
    public function send(string $mobile, string $otp): array
    {
        $response = $this->httpClient()
            ->get(config('services.hanuotp.base_url'), [
                'apikey' => config('services.hanuotp.api_key'),
                'number' => $mobile,
                'OTP' => $otp,
                'templatesid' => config('services.hanuotp.template_id'),
            ]);

        if (! $response->successful()) {
            throw new RuntimeException(
                'OTP provider request failed (HTTP '.$response->status().').'
            );
        }

        return $response->json() ?? [];
    }

    private function httpClient()
    {
        $client = Http::timeout(15);
        $verify = config('services.hanuotp.verify_ssl');

        if ($verify === null) {
            $verify = ! app()->environment('local');
        } 
        else {
            $verify = filter_var($verify, FILTER_VALIDATE_BOOLEAN);
        }

        return $client->withOptions(['verify' => $verify]);
    }
}
