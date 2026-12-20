<?php

namespace App\Modules\Community\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Community\Http\Resources\CommunityDocumentResource;
use App\Modules\Documents\Models\Document;
use App\Modules\Documents\Services\DocumentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class CommunityDocumentController extends Controller
{
    public function __construct(private DocumentService $documents) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $documents = $this->documents->communityDocuments(
            $request->query('q') ? (string) $request->query('q') : null,
        );

        return CommunityDocumentResource::collection($documents);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'max:51200'],
            'name' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
        ]);

        $document = $this->documents->upload($request->user('api'), $request->file('file'), [
            'name' => $data['name'] ?? null,
            'description' => $data['description'] ?? null,
            'community' => true,
        ]);

        return (new CommunityDocumentResource($document))
            ->additional(['message' => 'Document shared with the community.'])
            ->response()
            ->setStatusCode(201);
    }

    public function preview(int $documentId): BinaryFileResponse
    {
        $document = $this->documents->communityDocument($documentId);

        return $this->fileResponse($document, false);
    }

    public function download(int $documentId): BinaryFileResponse
    {
        $document = $this->documents->communityDocument($documentId);

        return $this->fileResponse($document, true);
    }

    private function fileResponse(Document $document, bool $asAttachment): BinaryFileResponse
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
