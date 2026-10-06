<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\{AuthController, PasswordController};
use App\Http\Controllers\Admin\{
    DashboardController,
    AppSettingController,
    RoleAndPermissionsController,
    UserController,
};

Route::prefix('admin')->group(function (){

    Route::controller(PasswordController::class)->group(function () {
        Route::post('/forgot-password', 'forgetPassword');
        Route::post('/validate-reset-link', 'validateResetLink');
        Route::post('/confirm-reset', 'confirmReset');
    });
   
    Route::middleware(['auth:sanctum', 'route.permission'])->group(function () {

        Route::controller(AuthController::class)->group(function () {
            Route::get('/user', 'authUser');
            Route::post('update-profile', 'updateProfile');
            Route::post('update-password', 'updatePassword');
            Route::post('logout', 'logout');
        });

        Route::controller(DashboardController::class)->group(function () {
            Route::get('/get-dashboard-data', 'getDashboardData');
        });

        Route::controller(RoleAndPermissionsController::class)->group(function () {
            Route::get('get-role-options', 'getRoleOptions');
            Route::get('/get-permissions', 'getPermissions');
            Route::get('/get-role-and-permissions', 'getRoleAndPermissions');
            Route::post('/save-role', 'saveRole');
            Route::post('/assign-roles', 'assignRoles');
            Route::delete('/delete-role/{id}', 'deleteRole');
        });

        Route::controller(AppSettingController::class)->group(function () {
            Route::get('/get-app-settings', 'getAppSettings');
            Route::get('/get-app-settings-from-cache', 'getAppSettingsFromCache');
            Route::post('/save-app-settings', 'saveAppSettings');
            Route::post('/clear-cache', 'clearCache');
        });

        Route::controller(UserController::class)->group(function () {
            Route::get('/get-users', 'getUsers');
            Route::get('/get-user-details/{user_id}', 'getUserDetails');
            Route::post('/save-user', 'saveUser');
            Route::delete('/delete-user/{id}', 'deleteUser');
        });

    });
    
});

