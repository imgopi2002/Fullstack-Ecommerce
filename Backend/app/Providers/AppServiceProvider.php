<?php

namespace App\Providers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Surface accidental lazy loading / mass-assignment mistakes during development.
        Model::shouldBeStrict(! $this->app->isProduction());
    }
}
