<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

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
        RateLimiter::for('login', function (Request $request) {
            $email = strtolower((string) $request->input('email'));

            return [
                Limit::perMinute(5)->by('login:'.$email.'|'.$request->ip()),
                Limit::perMinute(20)->by('login-ip:'.$request->ip()),
            ];
        });

        RateLimiter::for('register', function (Request $request) {
            return Limit::perMinute(5)->by('register:'.$request->ip());
        });

        RateLimiter::for('password-reset', function (Request $request) {
            return Limit::perMinute(6)->by('password-reset:'.$request->ip());
        });

        RateLimiter::for('job-applications', function (Request $request) {
            return [
                Limit::perMinute(10)->by('job-applications:'.$request->ip()),
                Limit::perMinute(60)->by('job-applications-ip:'.$request->ip()),
            ];
        });

        RateLimiter::for('support-requests', function (Request $request) {
            return Limit::perMinute(5)->by('support-requests:'.$request->ip());
        });
    }
}
