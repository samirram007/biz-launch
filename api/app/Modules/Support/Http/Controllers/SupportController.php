<?php

namespace App\Modules\Support\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Support\Facades\SupportFacade;
use App\Modules\Support\Http\Requests\ListFaqsRequest;
use App\Modules\Support\Http\Requests\SubmitSupportRequest;
use App\Modules\Support\Http\Resources\AnswersOverviewResource;
use App\Modules\Support\Http\Resources\FaqResource;
use App\Modules\Support\Http\Resources\SupportChannelResource;
use App\Modules\Support\Http\Resources\SupportRequestResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SupportController extends Controller
{
    public function answers(ListFaqsRequest $request): AnswersOverviewResource
    {
        return new AnswersOverviewResource(
            SupportFacade::answers($request->validated()),
        );
    }

    public function faqs(ListFaqsRequest $request): AnonymousResourceCollection
    {
        $result = SupportFacade::faqs($request->validated());

        return FaqResource::collection($result['items'])->additional([
            'meta' => $result['meta'],
        ]);
    }

    public function channels(): AnonymousResourceCollection
    {
        return SupportChannelResource::collection(SupportFacade::supportChannels());
    }

    public function store(SubmitSupportRequest $request): JsonResponse
    {
        $ticket = SupportFacade::submitRequest($request->validated());

        return (new SupportRequestResource($ticket))
            ->additional(['message' => 'Thanks — your question is noted.'])
            ->response()
            ->setStatusCode(201);
    }
}
