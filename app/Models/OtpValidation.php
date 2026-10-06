<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OtpValidation extends Model
{
    protected $fillable = [
        'user_name',
        'otp',
        'is_verified',
        'expires_at',
        'created_at',
        'updated_at'
    ];
}
