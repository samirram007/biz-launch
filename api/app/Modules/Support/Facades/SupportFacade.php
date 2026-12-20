<?php

namespace App\Modules\Support\Facades;

use App\Modules\Support\Contracts\SupportServiceInterface;
use Illuminate\Support\Facades\Facade;

class SupportFacade extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return SupportServiceInterface::class;
    }
}
