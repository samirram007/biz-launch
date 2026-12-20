<?php

namespace App\Modules\Package\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PackageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'emoji' => $this->emoji,
            'billing' => $this->billing,
            'price' => $this->price,
            'priceNote' => $this->when($this->price_note !== null, $this->price_note),
            'summary' => $this->summary,
            'includes' => $this->includes ?? [],
            'bestFor' => $this->best_for,
            'featured' => (bool) $this->featured,
        ];
    }
}
