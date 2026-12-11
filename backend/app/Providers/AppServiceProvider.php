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
        // Dibatasi per email, karena semua request datang dari IP server Next.js.
        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(6)
            ->by(strtolower((string) $request->input('email')).'|'.$request->ip()));

    }
}
