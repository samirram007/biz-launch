<?php

namespace Database\Seeders;

use App\Modules\Demo\Models\DemoProject;
use Illuminate\Database\Seeder;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = json_decode(
            (string) file_get_contents(database_path('data/catalog.json')),
            true,
            512,
            JSON_THROW_ON_ERROR,
        );
        $project = $catalog['demoProject'];

        DemoProject::query()->updateOrCreate(
            ['id' => 'default'],
            [
                'name' => $project['name'],
                'owner' => $project['owner'],
                'consultant' => $project['consultant'],
                'package' => $project['package'],
                'promise' => $project['promise'],
                'launch_by' => $project['launchBy'],
                'initial_done' => $project['initialDone'],
                'steps' => $project['steps'],
                'documents' => $project['documents'],
                'messages' => $project['messages'],
            ],
        );
    }
}
