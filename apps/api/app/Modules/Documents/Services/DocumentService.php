<?php

namespace App\Modules\Documents\Services;

use App\Modules\Auth\Models\User;
use App\Modules\Documents\Models\Document;
use App\Modules\Documents\Models\DocumentFolder;
use App\Modules\Documents\Models\DocumentPermission;
use App\Modules\Documents\Models\DocumentShare;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DocumentService
{
    private const RANKS = ['viewer' => 1, 'editor' => 2, 'owner' => 3];

    private const SHARE_RANKS = ['view' => 1, 'download' => 2, 'edit' => 3];

    /** @return Collection<int, DocumentFolder> */
    public function folders(User $user): Collection
    {
        $query = DocumentFolder::query()->orderBy('name');

        if (! $user->is_admin) {
            $query->where('owner_id', $user->id);
        }

        return $query->get();
    }

    /** @param array<string, mixed> $data */
    public function createFolder(User $user, array $data): DocumentFolder
    {
        $parent = $this->resolveFolder($user, $data['parent_id'] ?? null);

        return DocumentFolder::query()->create([
            'name' => trim((string) $data['name']),
            'parent_id' => $parent?->id,
            'owner_id' => $user->id,
        ]);
    }

    /** @param array<string, mixed> $data */
    public function updateFolder(User $user, DocumentFolder $folder, array $data): DocumentFolder
    {
        $this->requireFolderOwner($user, $folder);

        $updates = [];
        if (array_key_exists('name', $data)) {
            $updates['name'] = trim((string) $data['name']);
        }

        if (array_key_exists('parent_id', $data)) {
            $parent = $this->resolveFolder($user, $data['parent_id']);
            if ($parent !== null) {
                $cursor = $parent;
                while ($cursor !== null) {
                    if ($cursor->id === $folder->id) {
                        abort(422, 'A folder cannot be moved inside itself.');
                    }
                    $cursor = $cursor->parent;
                }
            }
            $updates['parent_id'] = $parent?->id;
        }

        $folder->update($updates);

        return $folder->fresh();
    }

    public function deleteFolder(User $user, DocumentFolder $folder): void
    {
        $this->requireFolderOwner($user, $folder);

        $folderIds = [$folder->id];
        $frontier = [$folder->id];

        while ($frontier !== []) {
            $children = DocumentFolder::query()
                ->whereIn('parent_id', $frontier)
                ->pluck('id')
                ->all();
            $frontier = array_values(array_diff($children, $folderIds));
            $folderIds = array_values(array_unique([...$folderIds, ...$frontier]));
        }

        $documents = Document::query()->whereIn('folder_id', $folderIds)->get();
        foreach ($documents as $document) {
            Storage::disk($document->disk)->delete($document->path);
            $document->delete();
        }

        DB::transaction(function () use ($folderIds) {
            DocumentFolder::query()->whereIn('id', $folderIds)->delete();
        });
    }

    /** @param array<string, mixed> $filters
     *  @return Collection<int, Document> */
    public function documents(User $user, array $filters): Collection
    {
        $query = Document::query()->with('owner:id,name,email');

        if (! $user->is_admin) {
            if (! empty($filters['shared'])) {
                $query->where('owner_id', '!=', $user->id)
                    ->whereHas('permissions', fn ($sub) => $sub->where('user_id', $user->id));
            } else {
                $query->where(function ($sub) use ($user) {
                    $sub->where('owner_id', $user->id)
                        ->orWhereHas('permissions', fn ($inner) => $inner->where('user_id', $user->id));
                });
            }
        }

        $folderFilter = $filters['folder_id'] ?? null;
        if ($folderFilter === 'root') {
            $query->whereNull('folder_id');
        } elseif ($folderFilter !== null && $folderFilter !== '') {
            $query->where('folder_id', (int) $folderFilter);
        }

        $search = trim((string) ($filters['q'] ?? ''));
        if ($search !== '') {
            $like = '%'.$search.'%';
            $query->where(function ($sub) use ($like) {
                $sub->where('name', 'like', $like)
                    ->orWhere('original_name', 'like', $like)
                    ->orWhere('description', 'like', $like);
            });
        }

        $documents = $query->orderByDesc('updated_at')->get();
        foreach ($documents as $document) {
            $document->setAttribute('role', $this->levelFor($user, $document));
        }

        return $documents;
    }

    /** @param array<string, mixed> $meta */
    public function upload(User $user, UploadedFile $file, array $meta): Document
    {
        $folder = $this->resolveFolder($user, $meta['folder_id'] ?? null);
        $originalName = $file->getClientOriginalName() ?: 'file';
        $displayName = trim((string) ($meta['name'] ?? '')) ?: $originalName;

        $extension = strtolower($file->getClientOriginalExtension() ?: ($file->extension() ?: 'bin'));
        $extension = preg_replace('/[^a-z0-9]/', '', $extension) ?: 'bin';
        $extension = substr($extension, 0, 20);

        $path = 'documents/'.$user->id.'/'.Str::uuid()->toString().'.'.$extension;
        $stored = Storage::disk('local')->putFileAs(
            dirname($path),
            $file,
            basename($path),
        );

        abort_if($stored === false, 500, 'Could not store the file.');

        $document = Document::query()->create([
            'folder_id' => $folder?->id,
            'owner_id' => $user->id,
            'name' => $displayName,
            'original_name' => $originalName,
            'disk' => 'local',
            'path' => $stored,
            'mime_type' => $file->getMimeType() ?: 'application/octet-stream',
            'extension' => $extension,
            'size' => (int) $file->getSize(),
            'description' => $meta['description'] ?? null,
            'is_community' => ! empty($meta['community']),
            'community_shared_at' => ! empty($meta['community']) ? now() : null,
        ]);

        return $this->loadForOwner($user, $document);
    }

    public function show(User $user, Document $document): Document
    {
        $document->load('owner:id,name,email');
        $role = $this->requireLevel($user, $document, 'viewer');
        $document->setAttribute('role', $role);

        if ($role === 'owner') {
            $document->load(['permissions.user:id,name,email', 'shares']);
        }

        return $document;
    }

    /** @param array<string, mixed> $data */
    public function updateMeta(User $user, Document $document, array $data): Document
    {
        $this->requireLevel($user, $document, 'editor');

        $updates = [];
        if (array_key_exists('name', $data)) {
            $name = trim((string) $data['name']);
            abort_if($name === '', 422, 'The document name is required.');
            $updates['name'] = $name;
        }
        if (array_key_exists('description', $data)) {
            $updates['description'] = $data['description'];
        }

        $document->update($updates);

        return $this->show($user, $document->fresh());
    }

    /** @param array<string, mixed> $data */
    public function move(User $user, Document $document, array $data): Document
    {
        $this->requireLevel($user, $document, 'owner');
        $folder = $this->resolveFolder($user, $data['folder_id'] ?? null);

        if ($folder !== null && ! $user->is_admin && $folder->owner_id !== $document->owner_id) {
            abort(403, 'You can only move this document into its owner’s folders.');
        }

        $document->update(['folder_id' => $folder?->id]);

        return $this->loadForOwner($user, $document->fresh());
    }

    /** @param array<string, mixed> $data */
    public function copy(User $user, Document $document, array $data): Document
    {
        $this->requireLevel($user, $document, 'editor');

        $targetFolder = null;
        if (array_key_exists('folder_id', $data)) {
            $targetFolder = $this->resolveFolder($user, $data['folder_id']);
        } elseif ($document->folder_id !== null) {
            $originalFolder = DocumentFolder::query()->find($document->folder_id);
            if ($originalFolder !== null && ($user->is_admin || $originalFolder->owner_id === $user->id)) {
                $targetFolder = $originalFolder;
            }
        }

        $extension = $document->extension ?: 'bin';
        $newPath = 'documents/'.$user->id.'/'.Str::uuid()->toString().'.'.$extension;
        $copied = Storage::disk($document->disk)->copy($document->path, $newPath);
        abort_if($copied === false, 500, 'Could not copy the file.');

        $name = trim((string) ($data['name'] ?? '')) ?: 'Copy of '.$document->name;

        $copy = Document::query()->create([
            'folder_id' => $targetFolder?->id,
            'owner_id' => $user->id,
            'name' => $name,
            'original_name' => $document->original_name,
            'disk' => $document->disk ?? 'local',
            'path' => $newPath,
            'mime_type' => $document->mime_type,
            'extension' => $document->extension,
            'size' => $document->size,
            'description' => $data['description'] ?? $document->description,
        ]);

        return $this->loadForOwner($user, $copy);
    }

    public function delete(User $user, Document $document): void
    {
        $this->requireLevel($user, $document, 'owner');
        Storage::disk($document->disk)->delete($document->path);
        $document->delete();
    }

    public function requireView(User $user, Document $document): void
    {
        $this->requireLevel($user, $document, 'viewer');
    }

    public function setCommunity(User $user, Document $document, bool $shared): Document
    {
        $this->requireLevel($user, $document, 'owner');
        $document->update([
            'is_community' => $shared,
            'community_shared_at' => $shared ? now() : null,
        ]);

        return $this->show($user, $document->fresh());
    }

    /** @return Collection<int, Document> */
    public function communityDocuments(?string $search = null): Collection
    {
        $query = Document::query()
            ->with('owner:id,name')
            ->where('is_community', true);

        $term = trim((string) $search);
        if ($term !== '') {
            $like = '%'.$term.'%';
            $query->where(function ($sub) use ($like) {
                $sub->where('name', 'like', $like)
                    ->orWhere('description', 'like', $like);
            });
        }

        return $query
            ->orderByDesc('community_shared_at')
            ->orderByDesc('id')
            ->get();
    }

    public function communityDocument(int $documentId): Document
    {
        /** @var Document $document */
        $document = Document::query()
            ->with('owner:id,name')
            ->where('is_community', true)
            ->findOrFail($documentId);

        return $document;
    }

    /** @return Collection<int, DocumentPermission> */
    public function permissions(User $user, Document $document): Collection
    {
        $this->requireLevel($user, $document, 'owner');

        return $document->permissions()->with('user:id,name,email')->orderBy('id')->get();
    }

    public function addPermission(User $user, Document $document, string $email, string $level): DocumentPermission
    {
        $this->requireLevel($user, $document, 'owner');

        /** @var User|null $target */
        $target = User::query()->where('email', $email)->first();
        if (! $target) {
            abort(422, 'No user exists with that email address.');
        }
        if ($target->id === $document->owner_id) {
            abort(422, 'The document owner already has full access.');
        }

        $permission = DocumentPermission::query()->updateOrCreate(
            ['document_id' => $document->id, 'user_id' => $target->id],
            ['level' => $level],
        );

        return $permission->load('user:id,name,email');
    }

    public function updatePermission(User $user, Document $document, DocumentPermission $permission, string $level): DocumentPermission
    {
        $this->requireLevel($user, $document, 'owner');
        abort_if($permission->document_id !== $document->id, 404);
        $permission->update(['level' => $level]);

        return $permission->fresh()->load('user:id,name,email');
    }

    public function removePermission(User $user, Document $document, DocumentPermission $permission): void
    {
        $this->requireLevel($user, $document, 'owner');
        abort_if($permission->document_id !== $document->id, 404);
        $permission->delete();
    }

    /** @return Collection<int, DocumentShare> */
    public function shares(User $user, Document $document): Collection
    {
        $this->requireLevel($user, $document, 'owner');

        return $document->shares()->latest('id')->get();
    }

    public function createShare(User $user, Document $document, string $permission, ?string $expiresAt): DocumentShare
    {
        $this->requireLevel($user, $document, 'owner');

        return DocumentShare::query()->create([
            'document_id' => $document->id,
            'token' => Str::random(64),
            'permission' => $permission,
            'expires_at' => $expiresAt,
            'created_by' => $user->id,
        ]);
    }

    public function revokeShare(User $user, Document $document, DocumentShare $share): void
    {
        $this->requireLevel($user, $document, 'owner');
        abort_if($share->document_id !== $document->id, 404);
        $share->delete();
    }

    public function resolveShare(string $token): DocumentShare
    {
        $share = DocumentShare::query()
            ->with(['document.owner:id,name'])
            ->where('token', $token)
            ->first();

        abort_if($share === null, 404, 'Share link not found.');
        abort_if($share->expires_at !== null && $share->expires_at->isPast(), 410, 'This share link has expired.');

        return $share;
    }

    public function requireSharePermission(DocumentShare $share, string $required): void
    {
        $rank = self::SHARE_RANKS[$share->permission] ?? 0;
        $needed = self::SHARE_RANKS[$required] ?? 0;
        abort_if($rank < $needed, 403, 'This share link does not allow that action.');
    }

    /** @param array<string, mixed> $data */
    public function updateSharedDocument(DocumentShare $share, array $data): Document
    {
        $this->requireSharePermission($share, 'edit');

        $updates = [];
        if (array_key_exists('name', $data)) {
            $name = trim((string) $data['name']);
            abort_if($name === '', 422, 'The document name is required.');
            $updates['name'] = $name;
        }
        if (array_key_exists('description', $data)) {
            $updates['description'] = $data['description'];
        }

        $share->document->update($updates);

        return $share->document->fresh();
    }

    public function levelFor(User $user, Document $document): ?string
    {
        if ($user->is_admin || $document->owner_id === $user->id) {
            return 'owner';
        }

        $level = $document->permissions()
            ->where('user_id', $user->id)
            ->value('level');

        return is_string($level) ? $level : null;
    }

    public function requireLevel(User $user, Document $document, string $required): string
    {
        $level = $this->levelFor($user, $document);
        if ($level === null) {
            abort(403, 'You do not have access to this document.');
        }

        $rank = self::RANKS[$level] ?? 0;
        $needed = self::RANKS[$required] ?? 0;
        if ($rank < $needed) {
            abort(403, 'You do not have permission to do that with this document.');
        }

        return $level;
    }

    public function loadForOwner(User $user, Document $document): Document
    {
        $document->load([
            'owner:id,name,email',
            'permissions.user:id,name,email',
            'shares',
        ]);
        $document->setAttribute('role', $this->levelFor($user, $document));

        return $document;
    }

    private function resolveFolder(User $user, mixed $folderId): ?DocumentFolder
    {
        if ($folderId === null || $folderId === '') {
            return null;
        }

        /** @var DocumentFolder|null $folder */
        $folder = DocumentFolder::query()->find((int) $folderId);
        abort_if($folder === null, 422, 'The selected folder does not exist.');
        $this->requireFolderOwner($user, $folder);

        return $folder;
    }

    private function requireFolderOwner(User $user, DocumentFolder $folder): void
    {
        abort_if(
            ! $user->is_admin && $folder->owner_id !== $user->id,
            403,
            'You do not have access to this folder.',
        );
    }
}
