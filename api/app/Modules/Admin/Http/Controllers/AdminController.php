<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Models\User;
use App\Modules\Business\Models\Business;
use App\Modules\Catalog\Models\Product;
use App\Modules\Community\Http\Resources\CommentResource;
use App\Modules\Community\Http\Resources\TestimonialResource;
use App\Modules\Community\Models\Comment;
use App\Modules\Community\Models\Testimonial;
use App\Modules\Demo\Models\DemoProject;
use App\Modules\Idea\Models\IdeaSection;
use App\Modules\Operations\Models\OperationsPlaybook;
use App\Modules\Package\Http\Resources\PackageBookingResource;
use App\Modules\Package\Models\Package;
use App\Modules\Package\Models\PackageBooking;
use App\Modules\Roadmap\Models\RoadmapMilestone;
use App\Modules\Roadmap\Models\RoadmapPhase;
use App\Modules\Support\Models\Faq;
use App\Modules\Support\Models\SupportRequest;
use App\Support\Cache\ContentCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function __construct(private ContentCache $cache) {}

    public function dashboard(): JsonResponse
    {
        return response()->json([
            'data' => [
                'products' => Product::query()->count(),
                'businesses' => Business::query()->count(),
                'ideas' => IdeaSection::query()->count(),
                'faqs' => Faq::query()->count(),
                'packages' => Package::query()->count(),
                'supportRequests' => SupportRequest::query()->count(),
                'newSupportRequests' => SupportRequest::query()->where('status', 'new')->count(),
                'users' => User::query()->count(),
                'admins' => User::query()->where('is_admin', true)->count(),
                'recentSupportRequests' => SupportRequest::query()->latest()->limit(5)->get(),
            ],
        ]);
    }

    public function flushCache(): JsonResponse
    {
        $this->cache->flush();

        return response()->json(['message' => 'File cache cleared.']);
    }

    public function operations(): JsonResponse
    {
        $playbook = OperationsPlaybook::query()->first();
        if (! $playbook) {
            $playbook = OperationsPlaybook::query()->create([
                'promise' => [],
                'transparency' => [],
                'research_tracks' => [],
                'business_types' => [],
                'operation_steps' => [],
                'rhythms' => [],
                'benchmarks' => [],
            ]);
        }

        return response()->json(['data' => $playbook]);
    }

    public function updateOperations(Request $request): JsonResponse
    {
        $fields = ['promise', 'transparency', 'research_tracks', 'business_types', 'operation_steps', 'rhythms', 'benchmarks'];
        $rules = [];
        foreach ($fields as $field) {
            $rules[$field] = ['present', 'array'];
        }
        $data = Validator::make($request->all(), $rules)->validate();

        $playbook = OperationsPlaybook::query()->first();
        if (! $playbook) {
            $playbook = OperationsPlaybook::query()->create($data);
        } else {
            $playbook->update($data);
        }

        $this->cache->flush();

        return response()->json(['data' => $playbook->fresh()]);
    }

    public function demo(): JsonResponse
    {
        $project = DemoProject::query()->first();
        if (! $project) {
            return response()->json(['message' => 'Demo project not found.'], 404);
        }

        return response()->json(['data' => $project]);
    }

    public function updateDemo(Request $request): JsonResponse
    {
        $data = Validator::make($request->all(), [
            'id' => ['sometimes', 'string', 'max:50'],
            'name' => ['required', 'string', 'max:255'],
            'owner' => ['required', 'string', 'max:255'],
            'consultant' => ['required', 'string', 'max:255'],
            'package' => ['required', 'string', 'max:255'],
            'promise' => ['required', 'string', 'max:1000'],
            'launch_by' => ['required', 'string', 'max:255'],
            'initial_done' => ['required', 'integer', 'min:0'],
            'steps' => ['present', 'array'],
            'documents' => ['present', 'array'],
            'messages' => ['present', 'array'],
        ])->validate();

        $project = DemoProject::query()->first();
        if (! $project) {
            $data['id'] = $data['id'] ?? 'demo-project';
            $project = DemoProject::query()->create($data);
        } else {
            unset($data['id']);
            $project->update($data);
        }

        $this->cache->flush();

        return response()->json(['data' => $project->fresh()]);
    }

    public function roadmap(): JsonResponse
    {
        $phases = RoadmapPhase::query()
            ->with('milestones')
            ->orderBy('position')
            ->get();

        return response()->json(['data' => $phases]);
    }

    public function storePhase(Request $request): JsonResponse
    {
        $data = Validator::make($request->all(), [
            'id' => ['required', 'string', 'max:100'],
            'position' => ['nullable', 'integer', 'min:0'],
            'period' => ['required', 'string', 'max:255'],
            'title' => ['required', 'string', 'max:255'],
            'emoji' => ['required', 'string', 'max:20'],
            'summary' => ['required', 'string'],
            'focus' => ['required', 'array'],
            'kpis' => ['required', 'array'],
            'milestones' => ['nullable', 'array'],
            'milestones.*.milestone_key' => ['required', 'string', 'max:100'],
            'milestones.*.label' => ['required', 'string', 'max:255'],
        ])->validate();

        abort_if(RoadmapPhase::query()->where('id', $data['id'])->exists(), 422, 'A phase with this ID already exists.');

        $milestones = $data['milestones'] ?? [];
        unset($data['milestones']);
        if (! isset($data['position']) || $data['position'] === null) {
            $data['position'] = (int) RoadmapPhase::query()->max('position') + 1;
        }

        $phase = DB::transaction(function () use ($data, $milestones) {
            $phase = RoadmapPhase::query()->create($data);
            $this->syncMilestones($phase, $milestones);

            return $phase;
        });

        $this->cache->flush();

        return response()->json(['data' => $phase->load('milestones')], 201);
    }

    public function updatePhase(Request $request, string $phaseId): JsonResponse
    {
        $phase = RoadmapPhase::query()->where('id', $phaseId)->firstOrFail();

        $data = Validator::make($request->all(), [
            'position' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'period' => ['sometimes', 'required', 'string', 'max:255'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'emoji' => ['sometimes', 'required', 'string', 'max:20'],
            'summary' => ['sometimes', 'required', 'string'],
            'focus' => ['sometimes', 'required', 'array'],
            'kpis' => ['sometimes', 'required', 'array'],
            'milestones' => ['sometimes', 'array'],
            'milestones.*.milestone_key' => ['required', 'string', 'max:100'],
            'milestones.*.label' => ['required', 'string', 'max:255'],
        ])->validate();

        $hasMilestones = array_key_exists('milestones', $data);
        $milestones = $data['milestones'] ?? [];
        unset($data['milestones']);
        if (array_key_exists('position', $data) && $data['position'] === null) {
            unset($data['position']);
        }

        DB::transaction(function () use ($phase, $data, $hasMilestones, $milestones) {
            $phase->update($data);
            if ($hasMilestones) {
                $this->syncMilestones($phase, $milestones);
            }
        });

        $this->cache->flush();

        return response()->json(['data' => $phase->fresh()->load('milestones')]);
    }

    public function destroyPhase(string $phaseId): JsonResponse
    {
        $phase = RoadmapPhase::query()->where('id', $phaseId)->firstOrFail();
        $phase->delete();
        $this->cache->flush();

        return response()->json(['message' => 'Phase deleted successfully.']);
    }

    /** @param array<int, array<string, mixed>> $milestones */
    private function syncMilestones(RoadmapPhase $phase, array $milestones): void
    {
        $incomingKeys = array_map(fn ($item) => (string) $item['milestone_key'], $milestones);

        RoadmapMilestone::query()
            ->where('phase_id', $phase->id)
            ->whereNotIn('milestone_key', $incomingKeys)
            ->delete();

        foreach ($milestones as $index => $item) {
            RoadmapMilestone::query()->updateOrCreate(
                [
                    'phase_id' => $phase->id,
                    'milestone_key' => (string) $item['milestone_key'],
                ],
                [
                    'label' => (string) $item['label'],
                    'position' => (int) ($item['position'] ?? $index + 1),
                ],
            );
        }
    }

    public function supportRequests(Request $request): JsonResponse
    {
        $query = SupportRequest::query()->latest('id');
        if ($request->filled('status')) {
            $query->where('status', (string) $request->query('status'));
        }
        if ($request->filled('q')) {
            $like = '%'.(string) $request->query('q').'%';
            $query->where(function ($sub) use ($like) {
                $sub->where('name', 'like', $like)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('message', 'like', $like);
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function showSupportRequest(int $id): JsonResponse
    {
        return response()->json(['data' => SupportRequest::query()->findOrFail($id)]);
    }

    public function updateSupportRequest(Request $request, int $id): JsonResponse
    {
        $ticket = SupportRequest::query()->findOrFail($id);
        $data = Validator::make($request->all(), [
            'status' => ['required', Rule::in(['new', 'in_progress', 'resolved', 'closed'])],
        ])->validate();

        $ticket->update($data);

        return response()->json(['data' => $ticket->fresh()]);
    }

    public function destroySupportRequest(int $id): JsonResponse
    {
        $ticket = SupportRequest::query()->findOrFail($id);
        $ticket->delete();

        return response()->json(['message' => 'Support request deleted successfully.']);
    }

    public function users(): JsonResponse
    {
        $users = User::query()
            ->orderBy('id')
            ->get()
            ->map(fn (User $user) => $this->userPayload($user))
            ->values();

        return response()->json(['data' => $users]);
    }

    public function updateUser(Request $request, int $id): JsonResponse
    {
        $user = User::query()->findOrFail($id);
        $data = Validator::make($request->all(), [
            'is_admin' => ['required', 'boolean'],
        ])->validate();

        if ($user->id === $request->user('api')->id && ! $data['is_admin']) {
            return response()->json(['message' => 'You cannot remove your own admin access.'], 422);
        }

        $user->update(['is_admin' => (bool) $data['is_admin']]);

        return response()->json(['data' => $this->userPayload($user->fresh())]);
    }

    /** @return array<string, mixed> */
    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'isAdmin' => (bool) $user->is_admin,
            'createdAt' => $user->created_at?->toISOString(),
        ];
    }

    public function destroyUser(Request $request, int $id): JsonResponse
    {
        $user = User::query()->findOrFail($id);
        if ($user->id === $request->user('api')->id) {
            return response()->json(['message' => 'You cannot delete your own account.'], 422);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted successfully.']);
    }

    public function bookings(Request $request): AnonymousResourceCollection
    {
        $query = PackageBooking::query()
            ->with(['user:id,name,email', 'package'])
            ->latest('id');

        if ($request->filled('status')) {
            $query->where('status', (string) $request->query('status'));
        }
        if ($request->filled('q')) {
            $like = '%'.(string) $request->query('q').'%';
            $query->where(function ($sub) use ($like) {
                $sub->where('full_name', 'like', $like)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('phone', 'like', $like)
                    ->orWhere('package_name', 'like', $like)
                    ->orWhere('city', 'like', $like)
                    ->orWhere('business_name', 'like', $like);
            });
        }

        return PackageBookingResource::collection($query->get());
    }

    public function updateBooking(Request $request, int $id): PackageBookingResource
    {
        $booking = PackageBooking::query()->findOrFail($id);
        $data = Validator::make($request->all(), [
            'status' => ['required', Rule::in(['pending', 'confirmed', 'completed', 'cancelled'])],
        ])->validate();

        $booking->update($data);

        return new PackageBookingResource($booking->fresh()->load(['user:id,name,email', 'package']));
    }

    public function destroyBooking(int $id): JsonResponse
    {
        PackageBooking::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Booking deleted successfully.']);
    }

    public function testimonials(Request $request): AnonymousResourceCollection
    {
        $query = Testimonial::query()->with('user:id,name')->latest('id');
        if ($request->filled('status')) {
            $query->where('status', (string) $request->query('status'));
        }
        if ($request->filled('q')) {
            $like = '%'.(string) $request->query('q').'%';
            $query->where(function ($sub) use ($like) {
                $sub->where('title', 'like', $like)->orWhere('body', 'like', $like);
            });
        }

        return TestimonialResource::collection($query->get());
    }

    public function updateTestimonial(Request $request, int $id): TestimonialResource
    {
        $testimonial = Testimonial::query()->findOrFail($id);
        $data = Validator::make($request->all(), [
            'status' => ['required', Rule::in(['pending', 'approved', 'rejected'])],
        ])->validate();

        $testimonial->update($data);

        return new TestimonialResource($testimonial->fresh()->load('user:id,name'));
    }

    public function destroyTestimonial(int $id): JsonResponse
    {
        Testimonial::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Testimonial deleted successfully.']);
    }

    public function comments(Request $request): AnonymousResourceCollection
    {
        $query = Comment::query()->with('user:id,name')->latest('id');
        if ($request->filled('target_type')) {
            $query->where('target_type', (string) $request->query('target_type'));
        }
        if ($request->filled('q')) {
            $query->where('body', 'like', '%'.(string) $request->query('q').'%');
        }

        return CommentResource::collection($query->get());
    }

    public function destroyComment(int $id): JsonResponse
    {
        Comment::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Comment deleted successfully.']);
    }
}
