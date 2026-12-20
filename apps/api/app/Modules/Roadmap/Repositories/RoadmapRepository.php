<?php

namespace App\Modules\Roadmap\Repositories;

use App\Modules\Roadmap\Contracts\RoadmapRepositoryInterface;
use App\Modules\Roadmap\Models\RoadmapMilestone;
use App\Modules\Roadmap\Models\RoadmapPhase;
use App\Modules\Roadmap\Models\RoadmapProgress;
use App\Support\Cache\ContentCache;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class RoadmapRepository implements RoadmapRepositoryInterface
{
    public function __construct(private ContentCache $cache) {}

    public function phases(): Collection
    {
        return $this->cache->remember(
            'roadmap:phases',
            fn (): Collection => RoadmapPhase::query()
                ->with('milestones')
                ->orderBy('position')
                ->get(),
        );
    }

    public function progressFor(int $userId): array
    {
        return $this->cache->remember(
            'roadmap:progress:'.$userId,
            fn (): array => RoadmapProgress::query()
                ->where('user_id', $userId)
                ->pluck('milestone_key')
                ->all(),
            $this->cache->progressTtl(),
        );
    }

    public function validMilestoneKeys(): array
    {
        return $this->cache->remember(
            'roadmap:valid-keys',
            fn (): array => RoadmapMilestone::query()
                ->get(['phase_id', 'milestone_key'])
                ->map(fn (RoadmapMilestone $milestone) => $milestone->phase_id.':'.$milestone->milestone_key)
                ->all(),
        );
    }

    public function replaceProgress(int $userId, array $keys): array
    {
        $valid = array_values(array_intersect(
            array_unique($keys),
            $this->validMilestoneKeys(),
        ));

        DB::transaction(function () use ($userId, $valid) {
            RoadmapProgress::query()->where('user_id', $userId)->delete();

            foreach ($valid as $key) {
                RoadmapProgress::query()->create([
                    'user_id' => $userId,
                    'milestone_key' => $key,
                ]);
            }
        });

        $this->cache->forget('roadmap:progress:'.$userId);

        return $valid;
    }
}
