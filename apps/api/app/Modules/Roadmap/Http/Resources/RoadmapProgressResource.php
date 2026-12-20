<?php

namespace App\Modules\Roadmap\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RoadmapProgressResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'done' => $this->resource['done'] ?? [],
        ];
    }
}
