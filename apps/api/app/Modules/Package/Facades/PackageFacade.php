<?php

namespace App\Modules\Package\Facades;

use App\Modules\Package\Contracts\PackageServiceInterface;
use Illuminate\Support\Facades\Facade;

class PackageFacade extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return PackageServiceInterface::class;
    }
}
