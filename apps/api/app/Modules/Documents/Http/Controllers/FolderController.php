<?php

namespace App\Modules\Documents\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Documents\Http\Resources\DocumentFolderResource;
use App\Modules\Documents\Models\DocumentFolder;
use App\Modules\Documents\Services\DocumentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class FolderController extends Controller
{
    public function __construct(private DocumentService $documents) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $folders = $this->documents->folders($request->user('api'));

        return DocumentFolderResource::collection($folders);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'parent_id' => ['nullable', 'integer'],
        ]);

        $folder = $this->documents->createFolder($request->user('api'), $data);

        return (new DocumentFolderResource($folder))
            ->response()
            ->setStatusCode(201);
    }

    public function update(Request $request, int $folderId): DocumentFolderResource
    {
        $folder = DocumentFolder::query()->findOrFail($folderId);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'parent_id' => ['sometimes', 'nullable', 'integer'],
        ]);

        return new DocumentFolderResource(
            $this->documents->updateFolder($request->user('api'), $folder, $data),
        );
    }

    public function destroy(Request $request, int $folderId): JsonResponse
    {
        $folder = DocumentFolder::query()->findOrFail($folderId);
        $this->documents->deleteFolder($request->user('api'), $folder);

        return response()->json(['message' => 'Folder deleted.']);
    }
}
