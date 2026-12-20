<?php

namespace App\Modules\Catalog\Contracts;

use App\Modules\Catalog\Models\Product;
use Illuminate\Database\Eloquent\Collection;

interface ProductServiceInterface
{
    /** @param array<string, mixed> $filters */
    public function list(array $filters): Collection;

    public function detail(string $id): Product;

    public function count(): int;
}
