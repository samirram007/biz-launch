<?php

namespace App\Modules\Idea\Facades;

use App\Modules\Idea\Contracts\IdeaServiceInterface;
use Illuminate\Support\Facades\Facade;

class IdeaFacade extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return IdeaServiceInterface::class;
    }
}
