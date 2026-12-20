<?php

namespace App\Modules\Catalog\Facades;

use App\Modules\Catalog\Contracts\ProductServiceInterface;
use Illuminate\Support\Facades\Facade;

class ProductFacade extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return ProductServiceInterface::class;
    }
}
