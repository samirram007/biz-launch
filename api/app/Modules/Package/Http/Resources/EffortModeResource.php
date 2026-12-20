<?php

namespace App\Modules\Package\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EffortModeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'alias' => $this->alias,
            'ownerHours' => $this->owner_hours,
            'weDo' => $this->we_do,
            'pricing' => $this->pricing,
            'includes' => $this->includes ?? [],
            'recommendedFor' => $this->recommended_for,
        ];
    }
}
