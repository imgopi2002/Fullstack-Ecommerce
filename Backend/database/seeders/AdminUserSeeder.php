<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Creates (or updates) the admin login from ADMIN_EMAIL / ADMIN_PASSWORD in .env.
 * Run on its own with: php artisan db:seed --class=AdminUserSeeder
 */
class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL', 'admin@example.com');

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => env('ADMIN_NAME', 'Store Admin'),
                'password' => env('ADMIN_PASSWORD', 'password'),
            ],
        );

        $this->command?->info("Admin login: {$email}");
    }
}
