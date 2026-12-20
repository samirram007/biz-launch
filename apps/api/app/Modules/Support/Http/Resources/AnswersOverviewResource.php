<?php

namespace App\Modules\Support\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AnswersOverviewResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'faqs' => FaqResource::collection($this->resource['faqs']),
            'communitySpaces' => CommunitySpaceResource::collection($this->resource['communitySpaces']),
            'communityThreads' => CommunityThreadResource::collection($this->resource['communityThreads']),
            'supportChannels' => SupportChannelResource::collection($this->resource['supportChannels']),
            'meta' => $this->resource['faqMeta'],
        ];
    }
}
