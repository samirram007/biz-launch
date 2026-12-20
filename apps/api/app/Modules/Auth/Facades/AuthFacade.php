<?php

namespace App\Modules\Auth\Facades;

use App\Modules\Auth\Contracts\AuthServiceInterface;
use Illuminate\Support\Facades\Facade;

class AuthFacade extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return AuthServiceInterface::class;
    }
}
