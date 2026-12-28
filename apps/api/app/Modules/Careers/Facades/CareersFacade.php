<?php

namespace App\Modules\Careers\Facades;

use App\Modules\Careers\Contracts\CareersServiceInterface;
use Illuminate\Support\Facades\Facade;

class CareersFacade extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return CareersServiceInterface::class;
    }
}