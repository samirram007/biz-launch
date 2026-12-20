<?php

namespace App\Modules\Idea\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IdeaSectionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'number' => (int) $this->number,
            'title' => $this->title,
            'emoji' => $this->emoji,
            'tagline' => $this->tagline,
            'category' => $this->category,
            'readingMinutes' => (int) $this->reading_minutes,
        ];
    }
}
