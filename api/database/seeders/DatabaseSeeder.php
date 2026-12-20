<?php

namespace Database\Seeders;

use App\Modules\Auth\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call([
            CatalogSeeder::class,
            BusinessSeeder::class,
            IdeaSeeder::class,
            OperationsSeeder::class,
            RoadmapSeeder::class,
            DemoSeeder::class,
            SupportSeeder::class,
            AdminUserSeeder::class,
        ]);

        User::query()->firstOrCreate(
            ['email' => 'demo@bizlaunch.in'],
            [
                'name' => 'Demo Owner',
                'password' => 'password',
            ],
        );

    }
}
