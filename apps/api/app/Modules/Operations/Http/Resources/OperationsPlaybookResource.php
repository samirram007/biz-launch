<?php

namespace App\Modules\Operations\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OperationsPlaybookResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'promise' => $this->promise ?? [],
            'transparency' => $this->transparency ?? [],
            'researchTracks' => $this->research_tracks ?? [],
            'businessTypes' => $this->business_types ?? [],
            'operationSteps' => $this->operation_steps ?? [],
            'rhythms' => $this->rhythms ?? [],
            'benchmarks' => $this->benchmarks ?? [],
        ];
    }
}
