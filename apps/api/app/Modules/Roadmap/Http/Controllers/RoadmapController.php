<?php

namespace App\Modules\Roadmap\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Roadmap\Facades\RoadmapFacade;
use App\Modules\Roadmap\Http\Requests\UpdateRoadmapProgressRequest;
use App\Modules\Roadmap\Http\Resources\RoadmapPhaseResource;
use App\Modules\Roadmap\Http\Resources\RoadmapProgressResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class RoadmapController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return RoadmapPhaseResource::collection(RoadmapFacade::phases());
    }

    public function progress(Request $request): RoadmapProgressResource
    {
        return new RoadmapProgressResource(
            RoadmapFacade::progress($request->user('api')->id),
        );
    }

    public function updateProgress(UpdateRoadmapProgressRequest $request): RoadmapProgressResource
    {
        return new RoadmapProgressResource(
            RoadmapFacade::updateProgress(
                $request->user('api')->id,
                $request->validated('done'),
            ),
        );
    }
}
