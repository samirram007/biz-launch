<?php

namespace App\Modules\Operations\Contracts;

use App\Modules\Operations\Models\OperationsPlaybook;

interface OperationsServiceInterface
{
    public function detail(): OperationsPlaybook;
}
