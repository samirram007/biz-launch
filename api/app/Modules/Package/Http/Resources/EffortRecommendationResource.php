<?php

namespace App\Modules\Package\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EffortRecommendationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'mode' => new EffortModeResource($this->resource['mode']),
            'reasons' => $this->resource['reasons'],
            'totalFreeHours' => $this->resource['totalFreeHours'],
        ];
    }
}
