<?php

namespace App\Modules\Operations\Facades;

use App\Modules\Operations\Contracts\OperationsServiceInterface;
use Illuminate\Support\Facades\Facade;

class OperationsFacade extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return OperationsServiceInterface::class;
    }
}
