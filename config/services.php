<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'hanuotp' => [
        'api_key' => env('HANUOTP_API_KEY'),
        'base_url' => env('HANUOTP_BASE_URL', 'https://api.hanuotp.in'),
        'template_id' => env('HANUOTP_TEMPLATE_ID', 'default'),
        /*
         * SSL verify for outbound OTP HTTP calls. On Windows/local PHP, CA bundle is often
         * missing (cURL error 60). Set HANUOTP_VERIFY_SSL=false in .env for local dev, or
         * point php.ini curl.cainfo to a current cacert.pem. Keep true in production.
         */
        'verify_ssl' => env('HANUOTP_VERIFY_SSL'),
    ],

];
