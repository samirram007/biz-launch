<?php

namespace App\Modules\Documents\Http\Resources;

use App\Modules\Documents\Models\DocumentShare;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DocumentResource extends JsonResource
{
    public static function shareUrl(DocumentShare $share): string
    {
        $base = rtrim((string) env('FRONTEND_URL', 'http://localhost:5173'), '/');

        return $base.'/share/'.$share->token;
    }

    public static function sharePayload(DocumentShare $share): array
    {
        return [
            'id' => $share->id,
            'documentId' => $share->document_id,
            'token' => $share->token,
            'permission' => $share->permission,
            'expiresAt' => $share->expires_at?->toISOString(),
            'expired' => $share->expires_at?->isPast() ?? false,
            'shareUrl' => self::shareUrl($share),
            'createdAt' => $share->created_at?->toISOString(),
        ];
    }

    public static function permissionPayload($permission): array
    {
        return [
            'id' => $permission->id,
            'documentId' => $permission->document_id,
            'userId' => $permission->user_id,
            'level' => $permission->level,
            'user' => $permission->relationLoaded('user') && $permission->user
                ? [
                    'id' => $permission->user->id,
                    'name' => $permission->user->name,
                    'email' => $permission->user->email,
                ]
                : null,
        ];
    }

    public function toArray(Request $request): array
    {
        $mime = (string) ($this->mime_type ?? 'application/octet-stream');

        return [
            'id' => $this->id,
            'name' => $this->name,
            'originalName' => $this->original_name,
            'folderId' => $this->folder_id,
            'ownerId' => $this->owner_id,
            'owner' => $this->whenLoaded('owner', fn () => [
                'id' => $this->owner->id,
                'name' => $this->owner->name,
                'email' => $this->owner->email,
            ]),
            'mimeType' => $mime,
            'extension' => $this->extension,
            'size' => (int) $this->size,
            'description' => $this->description,
            'isCommunity' => (bool) $this->is_community,
            'communitySharedAt' => $this->community_shared_at?->toISOString(),
            'role' => $this->resource->getAttribute('role'),
            'previewable' => str_starts_with($mime, 'image/')
                || str_starts_with($mime, 'text/')
                || $mime === 'application/pdf'
                || $mime === 'application/json',
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
            'permissions' => $this->whenLoaded('permissions', fn () => $this->permissions
                ->map(fn ($permission) => self::permissionPayload($permission))
                ->values()
                ->all()),
            'shares' => $this->whenLoaded('shares', fn () => $this->shares
                ->map(fn (DocumentShare $share) => self::sharePayload($share))
                ->values()
                ->all()),
        ];
    }
}
