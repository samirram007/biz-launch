<?php

namespace App\Modules\Idea\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IdeaSectionDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $section = (new IdeaSectionResource($this->resource))->resolve($request);

        return array_merge($section, [
            'blocks' => $this->blocks ?? [],
            'previous' => $this->whenLoaded(
                'previous',
                fn () => new IdeaSectionResource($this->previous),
            ),
            'next' => $this->whenLoaded(
                'next',
                fn () => new IdeaSectionResource($this->next),
            ),
        ]);
    }
}
