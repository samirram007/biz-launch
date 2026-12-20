<?php

namespace App\Modules\Business\Contracts;

use App\Modules\Business\Models\Business;

interface BusinessServiceInterface
{
    /** @param array<string, mixed> $filters */
    public function list(array $filters): array;

    public function detail(string $id): Business;
}
