<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ApiLog extends Model
{
    public $timestamps = false;

    protected $table = 'api_logs';

    protected $fillable = [
        'request_id',
        'user_id',
        'method',
        'api_name',
        'api_url',
        'status_code',
        'duration_ms',
        'ip_address',
        'request_headers',
        'request_data',
        'response_data',
        'datetime_request',
        'datetime_response',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'request_headers' => 'array',
            'request_data' => 'array',
            'response_data' => 'array',
            'datetime_request' => 'datetime',
            'datetime_response' => 'datetime',
            'duration_ms' => 'float',
            'status_code' => 'integer',
        ];
    }
}
