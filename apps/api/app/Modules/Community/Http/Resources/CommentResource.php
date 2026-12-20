<?php

namespace App\Modules\Community\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'userId' => $this->user_id,
            'authorName' => $this->relationLoaded('user') && $this->user ? $this->user->name : null,
            'targetType' => $this->target_type,
            'targetId' => $this->target_id,
            'body' => $this->body,
            'status' => $this->status,
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
