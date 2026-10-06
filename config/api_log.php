<?php

return [

    'enabled' => env('API_LOG_ENABLED', true),

    /*
    | Route keys (path after "api/" prefix) to skip logging.
    */
    'skip_paths' => [
        'admin/get-app-settings-from-cache',
    ],

    /*
    | Request/response keys redacted recursively (case-insensitive match).
    */
    'redact_keys' => [
        'password',
        'password_confirmation',
        'current_password',
        'new_password',
        'token',
        'otp',
        'authorization',
        'cookie',
        'remember_token',
        'secret',
        'api_key',
    ],

    'header_whitelist' => [
        'accept',
        'content-type',
        'user-agent',
        'referer',
        'x-request-id',
        'x-requested-with',
    ],

    'max_body_length' => (int) env('API_LOG_MAX_BODY', 8192),

];
