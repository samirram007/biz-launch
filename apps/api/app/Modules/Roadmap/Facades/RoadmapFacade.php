<?php

namespace App\Modules\Roadmap\Facades;

use App\Modules\Roadmap\Contracts\RoadmapServiceInterface;
use Illuminate\Support\Facades\Facade;

class RoadmapFacade extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return RoadmapServiceInterface::class;
    }
}
