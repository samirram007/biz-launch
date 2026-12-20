<?php

namespace App\Modules\Package\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompanyStructureResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'emoji' => $this->emoji,
            'bestFor' => $this->best_for,
            'liability' => $this->liability,
            'compliance' => $this->compliance,
            'funding' => $this->funding,
            'setupTime' => $this->setup_time,
        ];
    }
}
