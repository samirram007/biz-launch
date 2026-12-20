<?php

namespace App\Modules\Catalog\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $product = (new ProductResource($this->resource))->resolve($request);

        return array_merge($product, [
            'requirements' => $this->requirements ?? [],
            'deliverySteps' => $this->delivery_steps ?? [],
            'otherProducts' => $this->whenLoaded(
                'otherProducts',
                fn () => ProductResource::collection($this->otherProducts),
            ),
        ]);
    }
}
