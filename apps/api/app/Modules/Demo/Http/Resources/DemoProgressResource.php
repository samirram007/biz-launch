<?php

namespace App\Modules\Demo\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DemoProgressResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'doneCount' => $this->resource['doneCount'],
            'selectedId' => $this->resource['selectedId'],
            'checked' => $this->resource['checked'] ?? [],
        ];
    }
}
