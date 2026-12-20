<?php

namespace App\Modules\Demo\Contracts;

use App\Modules\Demo\Models\DemoProject;

interface DemoServiceInterface
{
    public function project(): DemoProject;

    /** @return array{doneCount: int, selectedId: ?string, checked: array<int, string>} */
    public function progress(int $userId): array;

    /**
     * @param  array<string, mixed>  $data
     * @return array{doneCount: int, selectedId: ?string, checked: array<int, string>}
     */
    public function updateProgress(int $userId, array $data): array;
}
