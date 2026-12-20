<?php

namespace Database\Seeders;

use App\Modules\Auth\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@bizlaunch.in'],
            [
                'name' => 'BizLaunch Admin',
                'password' => 'password',
                'is_admin' => true,
            ],
        );
    }
}
