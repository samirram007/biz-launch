<?php

namespace App\Modules\Business\Http\Resources;

use App\Modules\Catalog\Http\Resources\ProductResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BusinessResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'category' => $this->category,
            'categoryLabel' => $this->category_label,
            'emoji' => $this->emoji,
            'tagline' => $this->tagline,
            'investment' => $this->investment,
            'dailyRevenue' => $this->daily_revenue,
            'ownerEffort' => $this->owner_effort,
            'risk' => $this->risk,
            'why' => $this->why,
            'firstStep' => $this->first_step,
            'startEarly' => (bool) $this->start_early,
            'image' => $this->image,
            'budgetBucket' => $this->budget_bucket,
            'money' => $this->money,
            'relatedProducts' => $this->whenLoaded(
                'products',
                fn () => ProductResource::collection($this->products),
            ),
        ];
    }
}
