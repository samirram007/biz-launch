<?php

namespace App\Modules\Community\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Community\Http\Resources\CommentResource;
use App\Modules\Community\Models\Comment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CommentController extends Controller
{
    private const TARGETS = ['package', 'business', 'product', 'community', 'general'];

    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'target_type' => ['nullable', 'string', Rule::in(self::TARGETS)],
            'target_id' => ['nullable', 'string', 'max:100'],
        ]);

        $query = Comment::query()
            ->with('user:id,name')
            ->where('status', 'published');

        if ($request->filled('target_type')) {
            $query->where('target_type', (string) $request->query('target_type'));
        }
        if ($request->filled('target_id')) {
            $query->where('target_id', (string) $request->query('target_id'));
        }

        return CommentResource::collection($query->latest('id')->limit(100)->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'target_type' => ['required', 'string', Rule::in(self::TARGETS)],
            'target_id' => ['nullable', 'string', 'max:100'],
            'body' => ['required', 'string', 'min:2', 'max:2000'],
        ]);

        $targetType = $data['target_type'];
        $targetId = $data['target_id'] ?? null;

        $tables = ['package' => 'packages', 'business' => 'businesses', 'product' => 'products'];
        if (isset($tables[$targetType])) {
            if (! $targetId || ! DB::table($tables[$targetType])->where('id', $targetId)->exists()) {
                throw ValidationException::withMessages([
                    'target_id' => ['Choose a valid item to comment on.'],
                ]);
            }
        } else {
            $targetId = null;
        }

        $comment = Comment::query()->create([
            'user_id' => $request->user('api')->id,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'body' => $data['body'],
            'status' => 'published',
        ]);

        $comment->load('user:id,name');

        return (new CommentResource($comment))
            ->additional(['message' => 'Comment posted.'])
            ->response()
            ->setStatusCode(201);
    }
}
