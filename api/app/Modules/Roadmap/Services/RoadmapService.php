<?php

namespace App\Modules\Roadmap\Services;

use App\Modules\Roadmap\Contracts\RoadmapRepositoryInterface;
use App\Modules\Roadmap\Contracts\RoadmapServiceInterface;
use Illuminate\Database\Eloquent\Collection;

class RoadmapService implements RoadmapServiceInterface
{
    public function __construct(private RoadmapRepositoryInterface $roadmap) {}

    public function phases(): Collection
    {
        return $this->roadmap->phases();
    }

    public function progress(int $userId): array
    {
        return ['done' => $this->roadmap->progressFor($userId)];
    }

    public function updateProgress(int $userId, array $done): array
    {
        $saved = $this->roadmap->replaceProgress($userId, $done);

        return ['done' => $saved];
    }
}
