<?php

namespace App\Providers;

use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Vite;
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
        Vite::prefetch(concurrency: 3);

        Gate::define('view-reports', fn ($user) => $user->isOwner() || $user->isManager());
        Gate::define('view-pnl', fn ($user) => $user->isOwner());
        Gate::define('edit-price', fn ($user) => $user->isOwner() || $user->isManager());
        Gate::define('perform-sale', fn ($user) => $user->isOwner() || $user->isManager() || $user->isCashier());
        Gate::define('stock-in', fn ($user) => $user->isOwner() || $user->isManager() || $user->isWarehouse());
        Gate::define('void-transaction', fn ($user) => $user->isOwner() || $user->isManager());
    }
}
