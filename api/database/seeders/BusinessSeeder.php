<?php

namespace Database\Seeders;

use App\Modules\Business\Models\Business;
use App\Modules\Business\Models\BusinessPlaybook;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class BusinessSeeder extends Seeder
{
    public function run(): void
    {
        $data = json_decode(
            (string) file_get_contents(database_path('data/businesses.json')),
            true,
            512,
            JSON_THROW_ON_ERROR,
        );

        DB::transaction(function () use ($data) {
            foreach ($data['playbooks'] as $category => $playbook) {
                BusinessPlaybook::query()->updateOrCreate(
                    ['category' => $category],
                    [
                        'intro' => $playbook['intro'],
                        'start_window' => $playbook['startWindow'],
                        'licenses' => $playbook['licenses'],
                        'skills' => $playbook['skills'],
                        'day_one_kit' => $playbook['dayOneKit'],
                        'customers' => $playbook['customers'],
                        'setup_steps' => $playbook['setupSteps'],
                        'growth' => $playbook['growth'],
                        'risks' => $playbook['risks'],
                        'weekly_routine' => $playbook['weeklyRoutine'],
                        'success_signals' => $playbook['successSignals'],
                        'working_capital_note' => $playbook['workingCapitalNote'],
                    ],
                );
            }

            foreach ($data['items'] as $index => $item) {
                $business = Business::query()->updateOrCreate(
                    ['id' => $item['id']],
                    [
                        'name' => $item['name'],
                        'category' => $item['category'],
                        'category_label' => $data['categories'][$item['category']] ?? $item['category'],
                        'emoji' => $item['emoji'],
                        'tagline' => $item['tagline'],
                        'investment' => $item['investment'],
                        'daily_revenue' => $item['dailyRevenue'],
                        'owner_effort' => $item['ownerEffort'],
                        'risk' => $item['risk'],
                        'why' => $item['why'],
                        'first_step' => $item['firstStep'],
                        'start_early' => (bool) ($item['startEarly'] ?? false),
                        'image' => $item['image'],
                        'budget_bucket' => $item['budgetBucket'],
                        'money' => $item['money'],
                        'position' => $index,
                    ],
                );

                $business->products()->sync($item['productIds'] ?? []);
            }
        });
    }
}
