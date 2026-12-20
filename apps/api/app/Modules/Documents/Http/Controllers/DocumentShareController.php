<?php

namespace App\Modules\Documents\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Documents\Http\Resources\DocumentResource;
use App\Modules\Documents\Models\Document;
use App\Modules\Documents\Models\DocumentPermission;
use App\Modules\Documents\Models\DocumentShare;
use App\Modules\Documents\Services\DocumentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DocumentShareController extends Controller
{
    public function __construct(private DocumentService $documents) {}

    public function permissions(Request $request, int $documentId): JsonResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $permissions = $this->documents->permissions($request->user('api'), $document);

        return response()->json([
            'data' => $permissions
                ->map(fn (DocumentPermission $permission) => DocumentResource::permissionPayload($permission))
                ->values()
                ->all(),
        ]);
    }

    public function addPermission(Request $request, int $documentId): JsonResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $data = $request->validate([
            'email' => ['required', 'email'],
            'level' => ['required', 'string', 'in:viewer,editor'],
        ]);

        $permission = $this->documents->addPermission(
            $request->user('api'),
            $document,
            $data['email'],
            $data['level'],
        );

        return response()->json([
            'data' => DocumentResource::permissionPayload($permission),
        ], 201);
    }

    public function updatePermission(Request $request, int $documentId, int $permissionId): JsonResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $permission = DocumentPermission::query()
            ->where('document_id', $document->id)
            ->findOrFail($permissionId);
        $data = $request->validate([
            'level' => ['required', 'string', 'in:viewer,editor'],
        ]);

        $updated = $this->documents->updatePermission(
            $request->user('api'),
            $document,
            $permission,
            $data['level'],
        );

        return response()->json([
            'data' => DocumentResource::permissionPayload($updated),
        ]);
    }

    public function removePermission(Request $request, int $documentId, int $permissionId): JsonResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $permission = DocumentPermission::query()
            ->where('document_id', $document->id)
            ->findOrFail($permissionId);
        $this->documents->removePermission($request->user('api'), $document, $permission);

        return response()->json(['message' => 'Permission removed.']);
    }

    public function shares(Request $request, int $documentId): JsonResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $shares = $this->documents->shares($request->user('api'), $document);

        return response()->json([
            'data' => $shares
                ->map(fn (DocumentShare $share) => DocumentResource::sharePayload($share))
                ->values()
                ->all(),
        ]);
    }

    public function createShare(Request $request, int $documentId): JsonResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $data = $request->validate([
            'permission' => ['required', 'string', 'in:view,download,edit'],
            'expires_at' => ['nullable', 'date', 'after:now'],
        ]);

        $share = $this->documents->createShare(
            $request->user('api'),
            $document,
            $data['permission'],
            $data['expires_at'] ?? null,
        );

        return response()->json([
            'data' => DocumentResource::sharePayload($share),
        ], 201);
    }

    public function revokeShare(Request $request, int $documentId, int $shareId): JsonResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $share = DocumentShare::query()
            ->where('document_id', $document->id)
            ->findOrFail($shareId);
        $this->documents->revokeShare($request->user('api'), $document, $share);

        return response()->json(['message' => 'Share link revoked.']);
    }

    public function publicShow(string $token): JsonResponse
    {
        $share = $this->documents->resolveShare($token);
        $document = $share->document;

        return response()->json([
            'data' => [
                'token' => $share->token,
                'permission' => $share->permission,
                'expiresAt' => $share->expires_at?->toISOString(),
                'document' => [
                    'id' => $document->id,
                    'name' => $document->name,
                    'description' => $document->description,
                    'mimeType' => $document->mime_type,
                    'extension' => $document->extension,
                    'size' => (int) $document->size,
                    'updatedAt' => $document->updated_at?->toISOString(),
                    'ownerName' => $document->owner?->name,
                ],
                'canDownload' => in_array($share->permission, ['download', 'edit'], true),
                'canEdit' => $share->permission === 'edit',
                'previewUrl' => '/shares/'.$share->token.'/preview',
                'downloadUrl' => '/shares/'.$share->token.'/download',
            ],
        ]);
    }

    public function publicPreview(string $token): BinaryFileResponse
    {
        $share = $this->documents->resolveShare($token);
        $this->documents->requireSharePermission($share, 'view');

        return $this->sharedFileResponse($share->document, false);
    }

    public function publicDownload(string $token): BinaryFileResponse
    {
        $share = $this->documents->resolveShare($token);
        $this->documents->requireSharePermission($share, 'download');

        return $this->sharedFileResponse($share->document, true);
    }

    public function publicUpdate(Request $request, string $token): JsonResponse
    {
        $share = $this->documents->resolveShare($token);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ]);

        $document = $this->documents->updateSharedDocument($share, $data);

        return response()->json([
            'data' => [
                'id' => $document->id,
                'name' => $document->name,
                'description' => $document->description,
                'updatedAt' => $document->updated_at?->toISOString(),
            ],
        ]);
    }

    private function sharedFileResponse(Document $document, bool $asAttachment): BinaryFileResponse
    {
        $disk = Storage::disk($document->disk);
        abort_unless($disk->exists($document->path), 404, 'The stored file was not found.');

        $path = $disk->path($document->path);
        $mime = $document->mime_type ?: 'application/octet-stream';

        if ($asAttachment) {
            return response()->download($path, $document->name, ['Content-Type' => $mime]);
        }

        $safeName = str_replace(['"', "\r", "\n"], '', $document->name);

        return response()->file($path, [
            'Content-Type' => $mime,
            'Content-Disposition' => 'inline; filename="'.$safeName.'"',
        ]);
    }
}
