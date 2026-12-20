<?php

namespace App\Modules\Catalog\Http\Resources;

use App\Modules\Business\Http\Resources\BusinessResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'category' => $this->category,
            'emoji' => $this->emoji,
            'price' => $this->price,
            'priceNote' => $this->when($this->price_note !== null, $this->price_note),
            'delivery' => $this->delivery,
            'image' => $this->image,
            'tagline' => $this->tagline,
            'includes' => $this->includes ?? [],
            'rating' => (float) $this->rating,
            'reviews' => (int) $this->reviews,
            'seller' => $this->seller,
            'badge' => $this->when($this->badge !== null, $this->badge),
            'relatedBusinesses' => $this->whenLoaded(
                'relatedBusinesses',
                fn () => BusinessResource::collection($this->relatedBusinesses),
            ),
        ];
    }
}
