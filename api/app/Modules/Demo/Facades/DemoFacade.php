<?php

namespace App\Modules\Demo\Facades;

use App\Modules\Demo\Contracts\DemoServiceInterface;
use Illuminate\Support\Facades\Facade;

class DemoFacade extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return DemoServiceInterface::class;
    }
}
