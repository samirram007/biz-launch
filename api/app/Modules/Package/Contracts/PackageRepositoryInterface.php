<?php

namespace App\Modules\Package\Contracts;

use App\Modules\Package\Models\CompanyStructure;
use App\Modules\Package\Models\EffortMode;
use App\Modules\Package\Models\InvestmentOption;
use App\Modules\Package\Models\Package;
use App\Modules\Package\Models\PlanPreset;
use Illuminate\Database\Eloquent\Collection;

interface PackageRepositoryInterface
{
    /** @return Collection<int, Package> */
    public function packages(): Collection;

    /** @return Collection<int, EffortMode> */
    public function effortModes(): Collection;

    public function findEffortMode(string $id): ?EffortMode;

    /** @return Collection<int, CompanyStructure> */
    public function structures(): Collection;

    /** @return Collection<int, InvestmentOption> */
    public function investments(): Collection;

    /** @return Collection<int, PlanPreset> */
    public function presets(): Collection;
}
