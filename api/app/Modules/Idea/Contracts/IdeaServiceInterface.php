<?php

namespace App\Modules\Idea\Contracts;

use App\Modules\Idea\Models\IdeaSection;

interface IdeaServiceInterface
{
    /** @param array<string, mixed> $filters */
    public function list(array $filters): array;

    public function detail(string $id): IdeaSection;
}
