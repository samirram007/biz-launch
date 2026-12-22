<?php

namespace Tests\Feature;

use App\Modules\Auth\Models\User;
use App\Modules\Documents\Models\Document;
use App\Modules\Documents\Models\DocumentShare;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DocumentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        Storage::fake('local');
    }

    protected function freshRequest(): void
    {
        $this->app['auth']->forgetGuards();
        $this->app->forgetInstance('tymon.jwt');
        $this->app->forgetInstance('tymon.jwt.auth');
    }

    protected function tokenFor(string $email): string
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'password',
        ])->assertOk();

        return (string) $response->json('data.accessToken');
    }

    protected function withJwt(string $token): static
    {
        $this->freshRequest();

        return $this->withToken($token);
    }

    public function test_document_lifecycle_folders_permissions_and_sharing(): void
    {
        User::query()->create([
            'name' => 'Viewer User',
            'email' => 'viewer@example.com',
            'password' => 'password',
        ]);
        User::query()->create([
            'name' => 'Outsider',
            'email' => 'outsider@example.com',
            'password' => 'password',
        ]);

        $owner = $this->tokenFor('demo@bizlaunch.in');
        $viewer = $this->tokenFor('viewer@example.com');
        $outsider = $this->tokenFor('outsider@example.com');

        // Folder create, rename.
        $folderResponse = $this->withJwt($owner)->postJson('/api/v1/documents/folders', [
            'name' => 'Client Documents',
        ])->assertCreated();
        $folderId = $folderResponse->json('data.id');

        $this->withJwt($owner)->putJson('/api/v1/documents/folders/'.$folderId, [
            'name' => 'Client Files',
        ])->assertOk()->assertJsonPath('data.name', 'Client Files');

        // Upload PDF inside the folder.
        $pdf = UploadedFile::fake()->create('proposal.pdf', 120, 'application/pdf');
        $upload = $this->withJwt($owner)->post('/api/v1/documents', [
            'file' => $pdf,
            'folder_id' => $folderId,
            'description' => 'Signed proposal',
        ], ['Accept' => 'application/json'])->assertCreated();

        $documentId = $upload->json('data.id');
        $upload->assertJsonPath('data.role', 'owner')
            ->assertJsonPath('data.folderId', $folderId)
            ->assertJsonPath('data.mimeType', 'application/pdf');

        $document = Document::query()->findOrFail($documentId);
        Storage::disk('local')->assertExists($document->path);

        // List, download and preview.
        $this->withJwt($owner)->getJson('/api/v1/documents?folder_id='.$folderId)
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->withJwt($owner)->get('/api/v1/documents/'.$documentId.'/download')
            ->assertOk()
            ->assertDownload('proposal.pdf');

        $this->withJwt($owner)->get('/api/v1/documents/'.$documentId.'/preview')
            ->assertOk();

        // Rename, copy, move.
        $this->withJwt($owner)->putJson('/api/v1/documents/'.$documentId, [
            'name' => 'Client Proposal.pdf',
        ])->assertOk()->assertJsonPath('data.name', 'Client Proposal.pdf');

        $copy = $this->withJwt($owner)->postJson('/api/v1/documents/'.$documentId.'/copy', [
            'name' => 'Client Proposal Copy.pdf',
        ])->assertCreated();
        $copyId = $copy->json('data.id');

        $this->withJwt($owner)->postJson('/api/v1/documents/'.$copyId.'/move', [
            'folder_id' => null,
        ])->assertOk()->assertJsonPath('data.folderId', null);

        // Outsider cannot access, list, preview, download, move or delete.
        $this->withJwt($outsider)->getJson('/api/v1/documents/'.$documentId)
            ->assertForbidden();
        $this->withJwt($outsider)->getJson('/api/v1/documents')
            ->assertOk()
            ->assertJsonCount(0, 'data');
        $this->withJwt($outsider)->get('/api/v1/documents/'.$documentId.'/download')
            ->assertForbidden();
        $this->withJwt($outsider)->get('/api/v1/documents/'.$documentId.'/preview')
            ->assertForbidden();
        $this->withJwt($outsider)->postJson('/api/v1/documents/'.$documentId.'/move', [
            'folder_id' => null,
        ])->assertForbidden();
        $this->withJwt($outsider)->deleteJson('/api/v1/documents/'.$documentId)
            ->assertForbidden();

        // Viewer permission: can read, cannot rename or delete.
        $permission = $this->withJwt($owner)->postJson('/api/v1/documents/'.$documentId.'/permissions', [
            'email' => 'viewer@example.com',
            'level' => 'viewer',
        ])->assertCreated();

        $permissionId = $permission->json('data.id');
        $this->withJwt($viewer)->getJson('/api/v1/documents/'.$documentId)
            ->assertOk()
            ->assertJsonPath('data.role', 'viewer');
        $this->withJwt($viewer)->putJson('/api/v1/documents/'.$documentId, [
            'name' => 'Viewer Rename.pdf',
        ])->assertForbidden();
        $this->withJwt($viewer)->postJson('/api/v1/documents/'.$documentId.'/permissions', [
            'email' => 'outsider@example.com',
            'level' => 'viewer',
        ])->assertForbidden();
        $this->withJwt($viewer)->getJson('/api/v1/documents/'.$documentId.'/shares')
            ->assertForbidden();
        $this->withJwt($viewer)->postJson('/api/v1/documents/'.$documentId.'/shares', [
            'permission' => 'view',
        ])->assertForbidden();

        // Editor permission: can rename and copy, cannot move or delete.
        $this->withJwt($owner)->putJson('/api/v1/documents/'.$documentId.'/permissions/'.$permissionId, [
            'level' => 'editor',
        ])->assertOk()->assertJsonPath('data.level', 'editor');

        $this->withJwt($viewer)->putJson('/api/v1/documents/'.$documentId, [
            'name' => 'Edited Proposal.pdf',
        ])->assertOk()->assertJsonPath('data.name', 'Edited Proposal.pdf');

        $this->withJwt($viewer)->postJson('/api/v1/documents/'.$documentId.'/copy')
            ->assertCreated();

        $this->withJwt($viewer)->postJson('/api/v1/documents/'.$documentId.'/move', [
            'folder_id' => null,
        ])->assertForbidden();

        $this->withJwt($viewer)->deleteJson('/api/v1/documents/'.$documentId)
            ->assertForbidden();

        // Remove permission.
        $this->withJwt($owner)->deleteJson('/api/v1/documents/'.$documentId.'/permissions/'.$permissionId)
            ->assertOk();
        $this->withJwt($viewer)->getJson('/api/v1/documents/'.$documentId)
            ->assertForbidden();

        // Share links: view, download, edit.
        $viewShare = $this->withJwt($owner)->postJson('/api/v1/documents/'.$documentId.'/shares', [
            'permission' => 'view',
        ])->assertCreated();
        $viewToken = $viewShare->json('data.token');

        $this->freshRequest();
        $this->getJson('/api/v1/shares/'.$viewToken)->assertOk()
            ->assertJsonPath('data.permission', 'view')
            ->assertJsonPath('data.canDownload', false);
        $this->get('/api/v1/shares/'.$viewToken.'/preview')->assertOk();
        $this->get('/api/v1/shares/'.$viewToken.'/download')->assertForbidden();
        $this->patchJson('/api/v1/shares/'.$viewToken, [
            'name' => 'View link cannot edit.pdf',
        ])->assertForbidden();

        $downloadShare = $this->withJwt($owner)->postJson('/api/v1/documents/'.$documentId.'/shares', [
            'permission' => 'download',
        ])->assertCreated();
        $downloadToken = $downloadShare->json('data.token');

        $this->freshRequest();
        $this->get('/api/v1/shares/'.$downloadToken.'/download')->assertOk();

        $editShare = $this->withJwt($owner)->postJson('/api/v1/documents/'.$documentId.'/shares', [
            'permission' => 'edit',
        ])->assertCreated();
        $editToken = $editShare->json('data.token');
        $editShareId = $editShare->json('data.id');

        $this->freshRequest();
        $this->patchJson('/api/v1/shares/'.$editToken, [
            'name' => 'Shared Rename.pdf',
            'description' => 'Updated through share link',
        ])->assertOk()->assertJsonPath('data.name', 'Shared Rename.pdf');

        // Expired share.
        $expired = DocumentShare::query()->create([
            'document_id' => $documentId,
            'token' => 'expired-token',
            'permission' => 'view',
            'expires_at' => now()->subMinute(),
            'created_by' => $document->owner_id,
        ]);
        $this->freshRequest();
        $this->getJson('/api/v1/shares/'.$expired->token)->assertStatus(410);

        // Revoke share.
        $this->withJwt($owner)->deleteJson('/api/v1/documents/'.$documentId.'/shares/'.$editShareId)
            ->assertOk();
        $this->freshRequest();
        $this->getJson('/api/v1/shares/'.$editToken)->assertNotFound();

        // Delete folder removes its documents and files.
        $storedPath = $document->fresh()->path;
        $this->withJwt($owner)->deleteJson('/api/v1/documents/folders/'.$folderId)
            ->assertOk();
        $this->assertDatabaseMissing('documents', ['id' => $documentId]);
        Storage::disk('local')->assertMissing($storedPath);

        // Admin can access any remaining document.
        $admin = $this->tokenFor('admin@bizlaunch.in');
        $this->withJwt($admin)->getJson('/api/v1/documents/'.$copyId)->assertOk();
    }

    public function test_document_list_supports_search_and_shared_filter(): void
    {
        User::query()->create([
            'name' => 'Shared User',
            'email' => 'shared@example.com',
            'password' => 'password',
        ]);

        $owner = $this->tokenFor('demo@bizlaunch.in');
        $shared = $this->tokenFor('shared@example.com');

        $upload = $this->withJwt($owner)->post('/api/v1/documents', [
            'file' => UploadedFile::fake()->image('photo.jpg'),
            'name' => 'Launch Photo.jpg',
        ], ['Accept' => 'application/json'])->assertCreated();
        $documentId = $upload->json('data.id');

        $this->withJwt($owner)->postJson('/api/v1/documents/'.$documentId.'/permissions', [
            'email' => 'shared@example.com',
            'level' => 'viewer',
        ])->assertCreated();

        $this->withJwt($shared)->getJson('/api/v1/documents?shared=1&q=Launch')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $documentId);
    }
}
