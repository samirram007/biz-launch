<?php

namespace Database\Seeders;

use App\Modules\Operations\Models\OperationsPlaybook;
use Illuminate\Database\Seeder;

class OperationsSeeder extends Seeder
{
    public function run(): void
    {
        $data = json_decode(
            (string) file_get_contents(database_path('data/operations.json')),
            true,
            512,
            JSON_THROW_ON_ERROR,
        );

        OperationsPlaybook::query()->updateOrCreate(
            ['id' => 1],
            [
                'promise' => $data['promise'],
                'transparency' => $data['transparency'],
                'research_tracks' => $data['researchTracks'],
                'business_types' => $data['businessTypes'],
                'operation_steps' => $data['operationSteps'],
                'rhythms' => $data['rhythms'],
                'benchmarks' => $data['benchmarks'],
            ],
        );
    }
}
