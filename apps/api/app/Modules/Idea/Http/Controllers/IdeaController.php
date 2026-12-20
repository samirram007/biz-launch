<?php

namespace App\Modules\Idea\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Idea\Facades\IdeaFacade;
use App\Modules\Idea\Http\Requests\ListIdeasRequest;
use App\Modules\Idea\Http\Resources\IdeaSectionDetailResource;
use App\Modules\Idea\Http\Resources\IdeaSectionResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class IdeaController extends Controller
{
    public function index(ListIdeasRequest $request): AnonymousResourceCollection
    {
        $result = IdeaFacade::list($request->validated());

        return IdeaSectionResource::collection($result['items'])->additional([
            'meta' => $result['meta'],
        ]);
    }

    public function show(string $sectionId): IdeaSectionDetailResource
    {
        return new IdeaSectionDetailResource(IdeaFacade::detail($sectionId));
    }
}
