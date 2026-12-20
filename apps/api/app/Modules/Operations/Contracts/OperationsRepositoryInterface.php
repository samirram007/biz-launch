<?php

namespace App\Modules\Operations\Contracts;

use App\Modules\Operations\Models\OperationsPlaybook;

interface OperationsRepositoryInterface
{
    public function first(): ?OperationsPlaybook;
}
