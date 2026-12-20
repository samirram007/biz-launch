<?php

namespace App\Modules\Demo\Contracts;

use App\Modules\Demo\Models\DemoProgress;
use App\Modules\Demo\Models\DemoProject;

interface DemoRepositoryInterface
{
    public function project(): ?DemoProject;

    public function progress(int $userId): ?DemoProgress;

    /** @param array<string, mixed> $data */
    public function saveProgress(int $userId, array $data): DemoProgress;
}
