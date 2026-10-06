<?php
use App\Http\Controllers\V1\Auth\AuthController;
use App\Http\Controllers\V1\{
    HomeController,
};

Route::prefix('v1')->group(function () {

    Route::controller(AuthController::class)->group(function () {
        Route::post('/send-otp', 'sendOtp');
        Route::post('/verify-otp', 'verifyOtp');
        Route::post('/register', 'registerUser');
        Route::post('/refresh', 'refresh')->middleware('throttle:20,1');
    });

    Route::middleware(['auth:sanctum','abilities:access-api'])->group(function () {

        Route::controller(HomeController::class)->group(function () {
            Route::get('/get-home-data', 'index');
        });

        Route::controller(AuthController::class)->group(function () {
            Route::get('/user', 'getUser');
            Route::post('/update-profile', 'updateProfile');
            Route::post('/logout', 'logout');
            Route::post('/logout-all', 'logoutAll');
        });
    });
});