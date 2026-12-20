<?php

namespace App\Modules\Roadmap\Contracts;

use App\Modules\Roadmap\Models\RoadmapPhase;
use Illuminate\Database\Eloquent\Collection;

interface RoadmapServiceInterface
{
    /** @return Collection<int, RoadmapPhase> */
    public function phases(): Collection;

    /** @return array{done: array<int, string>} */
    public function progress(int $userId): array;

    /**
     * @param  array<int, string>  $done
     * @return array{done: array<int, string>}
     */
    public function updateProgress(int $userId, array $done): array;
}
