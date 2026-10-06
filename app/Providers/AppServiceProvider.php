<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\AppSetting;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        try {
            $settings = cache()->rememberForever('app_settings', function () {
                return AppSetting::pluck('value', 'key')->toArray();
            });
            config(['settings' => $settings]);
        } 
        catch (\Exception $e) {}
    }
}
