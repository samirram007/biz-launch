<?php

namespace App\Modules\Support\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommunityThreadResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'body' => $this->body,
            'author' => $this->author,
            'tag' => $this->tag,
            'answers' => (int) $this->answers,
            'votes' => (int) $this->votes,
            'answeredBy' => $this->when($this->answered_by !== null, $this->answered_by),
        ];
    }
}
