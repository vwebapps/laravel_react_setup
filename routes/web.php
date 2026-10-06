<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;

Route::get('/', function () {
    return redirect('/auth/login');
});

Route::controller(AuthController::class)->group(function () {
    Route::post('/login', 'login')->name('login');
    Route::post('/send-otp', 'sendOtp')->name('sendOtp');
    Route::post('/verify-otp', 'verifyOtp')->name('verifyOtp');
});

Route::get('/auth/{path?}', function($path = null){         
    return view('layouts.auth');     
})->where('path', '.*');