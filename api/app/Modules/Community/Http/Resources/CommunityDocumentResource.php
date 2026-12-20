<?php

namespace App\Modules\Community\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommunityDocumentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $mime = (string) ($this->mime_type ?? 'application/octet-stream');

        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'ownerName' => $this->relationLoaded('owner') && $this->owner ? $this->owner->name : null,
            'mimeType' => $mime,
            'extension' => $this->extension,
            'size' => (int) $this->size,
            'previewable' => str_starts_with($mime, 'image/')
                || str_starts_with($mime, 'text/')
                || $mime === 'application/pdf'
                || $mime === 'application/json',
            'communitySharedAt' => $this->community_shared_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
            'previewUrl' => '/community/documents/'.$this->id.'/preview',
            'downloadUrl' => '/community/documents/'.$this->id.'/download',
        ];
    }
}
