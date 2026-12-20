<?php

namespace App\Modules\Package\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PlanBuilderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'structures' => CompanyStructureResource::collection($this->resource['structures']),
            'investments' => InvestmentOptionResource::collection($this->resource['investments']),
            'presets' => PlanPresetResource::collection($this->resource['presets']),
        ];
    }
}
