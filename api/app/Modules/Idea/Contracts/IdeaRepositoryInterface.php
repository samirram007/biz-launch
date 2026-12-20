<?php

namespace App\Modules\Idea\Contracts;

use App\Modules\Idea\Models\IdeaSection;
use Illuminate\Database\Eloquent\Collection;

interface IdeaRepositoryInterface
{
    /** @param array<string, mixed> $filters */
    public function filter(array $filters): Collection;

    public function ordered(): Collection;

    public function find(string $id): ?IdeaSection;

    public function count(): int;
}
