<?php

namespace App\Modules\Package\Contracts;

use App\Modules\Package\Models\Package;
use Illuminate\Database\Eloquent\Collection;

interface PackageServiceInterface
{
    /** @return Collection<int, Package> */
    public function packages(): Collection;

    public function effortModes(): Collection;

    /** @param array{hours_per_week: int, launch_days: int, budget: string} $quiz */
    public function recommend(array $quiz): array;

    /** @return array{structures: Collection, investments: Collection, presets: Collection} */
    public function planBuilder(): array;
}
