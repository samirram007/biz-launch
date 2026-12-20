<?php

namespace App\Modules\Package\Repositories;

use App\Modules\Package\Contracts\PackageRepositoryInterface;
use App\Modules\Package\Models\CompanyStructure;
use App\Modules\Package\Models\EffortMode;
use App\Modules\Package\Models\InvestmentOption;
use App\Modules\Package\Models\Package;
use App\Modules\Package\Models\PlanPreset;
use App\Support\Cache\ContentCache;
use Illuminate\Database\Eloquent\Collection;

class PackageRepository implements PackageRepositoryInterface
{
    public function __construct(private ContentCache $cache) {}

    public function packages(): Collection
    {
        return $this->cache->remember(
            'packages:all',
            fn (): Collection => Package::query()->orderBy('position')->get(),
        );
    }

    public function effortModes(): Collection
    {
        return $this->cache->remember(
            'packages:effort-modes',
            fn (): Collection => EffortMode::query()->orderBy('position')->get(),
        );
    }

    public function findEffortMode(string $id): ?EffortMode
    {
        return $this->cache->remember(
            'packages:effort-mode:'.$id,
            fn (): ?EffortMode => EffortMode::query()->find($id),
        );
    }

    public function structures(): Collection
    {
        return $this->cache->remember(
            'packages:structures',
            fn (): Collection => CompanyStructure::query()->orderBy('position')->get(),
        );
    }

    public function investments(): Collection
    {
        return $this->cache->remember(
            'packages:investments',
            fn (): Collection => InvestmentOption::query()->orderBy('position')->get(),
        );
    }

    public function presets(): Collection
    {
        return $this->cache->remember(
            'packages:presets',
            fn (): Collection => PlanPreset::query()->orderBy('position')->get(),
        );
    }
}
