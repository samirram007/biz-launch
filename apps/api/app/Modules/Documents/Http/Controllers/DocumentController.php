<?php

namespace App\Modules\Documents\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Documents\Http\Resources\DocumentResource;
use App\Modules\Documents\Models\Document;
use App\Modules\Documents\Services\DocumentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DocumentController extends Controller
{
    public function __construct(private DocumentService $documents) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->only(['folder_id', 'q', 'shared']);
        $documents = $this->documents->documents($request->user('api'), $filters);

        return DocumentResource::collection($documents);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'max:51200'],
            'name' => ['nullable', 'string', 'max:255'],
            'folder_id' => ['nullable', 'integer'],
            'description' => ['nullable', 'string', 'max:5000'],
            'community' => ['sometimes', 'boolean'],
        ]);

        $document = $this->documents->upload(
            $request->user('api'),
            $request->file('file'),
            $data,
        );

        return (new DocumentResource($document))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Request $request, int $documentId): DocumentResource
    {
        $document = Document::query()->findOrFail($documentId);

        return new DocumentResource(
            $this->documents->show($request->user('api'), $document),
        );
    }

    public function update(Request $request, int $documentId): DocumentResource
    {
        $document = Document::query()->findOrFail($documentId);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ]);

        return new DocumentResource(
            $this->documents->updateMeta($request->user('api'), $document, $data),
        );
    }

    public function destroy(Request $request, int $documentId): JsonResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $this->documents->delete($request->user('api'), $document);

        return response()->json(['message' => 'Document deleted.']);
    }

    public function move(Request $request, int $documentId): DocumentResource
    {
        $document = Document::query()->findOrFail($documentId);
        $data = $request->validate(['folder_id' => ['nullable', 'integer']]);

        return new DocumentResource(
            $this->documents->move($request->user('api'), $document, $data),
        );
    }

    public function copy(Request $request, int $documentId): JsonResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $data = $request->validate([
            'folder_id' => ['nullable', 'integer'],
            'name' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
        ]);

        $copy = $this->documents->copy($request->user('api'), $document, $data);

        return (new DocumentResource($copy))
            ->response()
            ->setStatusCode(201);
    }

    public function download(Request $request, int $documentId): BinaryFileResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $this->documents->requireView($request->user('api'), $document);

        return $this->fileResponse($document, true);
    }

    public function preview(Request $request, int $documentId): BinaryFileResponse
    {
        $document = Document::query()->findOrFail($documentId);
        $this->documents->requireView($request->user('api'), $document);

        return $this->fileResponse($document, false);
    }

    public function shareToCommunity(Request $request, int $documentId): DocumentResource
    {
        $document = Document::query()->findOrFail($documentId);

        return new DocumentResource(
            $this->documents->setCommunity($request->user('api'), $document, true),
        );
    }

    public function removeFromCommunity(Request $request, int $documentId): DocumentResource
    {
        $document = Document::query()->findOrFail($documentId);

        return new DocumentResource(
            $this->documents->setCommunity($request->user('api'), $document, false),
        );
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
