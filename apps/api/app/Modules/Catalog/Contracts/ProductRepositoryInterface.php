<?php

namespace App\Modules\Catalog\Contracts;

use App\Modules\Catalog\Models\Product;
use Illuminate\Database\Eloquent\Collection;

interface ProductRepositoryInterface
{
    /** @param array<string, mixed> $filters */
    public function filter(array $filters): Collection;

    public function find(string $id): ?Product;

    public function count(): int;

    public function otherInCategory(Product $product, int $limit = 4): Collection;
}
