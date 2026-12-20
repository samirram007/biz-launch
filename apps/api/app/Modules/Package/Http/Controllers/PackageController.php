<?php

namespace App\Modules\Package\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Package\Facades\PackageFacade;
use App\Modules\Package\Http\Requests\RecommendEffortRequest;
use App\Modules\Package\Http\Resources\EffortModeResource;
use App\Modules\Package\Http\Resources\EffortRecommendationResource;
use App\Modules\Package\Http\Resources\PackageResource;
use App\Modules\Package\Http\Resources\PlanBuilderResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PackageController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return PackageResource::collection(PackageFacade::packages());
    }

    public function effortModes(): AnonymousResourceCollection
    {
        return EffortModeResource::collection(PackageFacade::effortModes());
    }

    public function recommend(RecommendEffortRequest $request): EffortRecommendationResource
    {
        return new EffortRecommendationResource(
            PackageFacade::recommend($request->validated()),
        );
    }

    public function planBuilder(): PlanBuilderResource
    {
        return new PlanBuilderResource(PackageFacade::planBuilder());
    }
}
