<?php

namespace Database\Seeders;

use App\Modules\Roadmap\Models\RoadmapMilestone;
use App\Modules\Roadmap\Models\RoadmapPhase;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoadmapSeeder extends Seeder
{
    public function run(): void
    {
        $phases = json_decode(
            (string) file_get_contents(database_path('data/roadmap.json')),
            true,
            512,
            JSON_THROW_ON_ERROR,
        );

        DB::transaction(function () use ($phases) {
            foreach ($phases as $phaseIndex => $phase) {
                RoadmapPhase::query()->updateOrCreate(
                    ['id' => $phase['id']],
                    [
                        'position' => $phaseIndex,
                        'period' => $phase['when'],
                        'title' => $phase['title'],
                        'emoji' => $phase['emoji'],
                        'summary' => $phase['summary'],
                        'focus' => $phase['focus'],
                        'kpis' => $phase['kpis'],
                    ],
                );

                foreach ($phase['milestones'] as $milestoneIndex => $milestone) {
                    RoadmapMilestone::query()->updateOrCreate(
                        [
                            'phase_id' => $phase['id'],
                            'milestone_key' => $milestone['id'],
                        ],
                        [
                            'label' => $milestone['label'],
                            'position' => $milestoneIndex,
                        ],
                    );
                }
            }
        });
    }
}
