<?php

namespace App\Modules\Business\Facades;

use App\Modules\Business\Contracts\BusinessServiceInterface;
use Illuminate\Support\Facades\Facade;

class BusinessFacade extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return BusinessServiceInterface::class;
    }
}
