<?php

namespace App\Modules\Business\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Business\Facades\BusinessFacade;
use App\Modules\Business\Http\Requests\ListBusinessesRequest;
use App\Modules\Business\Http\Resources\BusinessDetailResource;
use App\Modules\Business\Http\Resources\BusinessResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BusinessController extends Controller
{
    public function index(ListBusinessesRequest $request): AnonymousResourceCollection
    {
        $result = BusinessFacade::list($request->validated());

        return BusinessResource::collection($result['items'])->additional([
            'meta' => $result['meta'],
        ]);
    }

    public function show(string $businessId): BusinessDetailResource
    {
        return new BusinessDetailResource(BusinessFacade::detail($businessId));
    }
}
