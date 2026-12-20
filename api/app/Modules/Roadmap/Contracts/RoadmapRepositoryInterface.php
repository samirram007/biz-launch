<?php

namespace App\Modules\Roadmap\Contracts;

use App\Modules\Roadmap\Models\RoadmapPhase;
use Illuminate\Database\Eloquent\Collection;

interface RoadmapRepositoryInterface
{
    /** @return Collection<int, RoadmapPhase> */
    public function phases(): Collection;

    /** @return array<int, string> */
    public function progressFor(int $userId): array;

    /** @return array<int, string> */
    public function validMilestoneKeys(): array;

    /**
     * @param  array<int, string>  $keys
     * @return array<int, string>
     */
    public function replaceProgress(int $userId, array $keys): array;
}
