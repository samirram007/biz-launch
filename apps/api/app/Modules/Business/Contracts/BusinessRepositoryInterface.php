<?php

namespace App\Modules\Business\Contracts;

use App\Modules\Business\Models\Business;
use Illuminate\Database\Eloquent\Collection;

interface BusinessRepositoryInterface
{
    /** @param array<string, mixed> $filters */
    public function filter(array $filters): Collection;

    public function find(string $id): ?Business;

    public function related(Business $business, int $limit = 4): Collection;

    public function forProduct(string $productId, int $limit = 4): Collection;

    /** @return array{total: int, lowRisk: int, startEarly: int} */
    public function stats(): array;
}
