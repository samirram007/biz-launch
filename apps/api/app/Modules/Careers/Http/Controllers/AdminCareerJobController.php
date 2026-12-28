<?php

namespace App\Modules\Careers\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Careers\Contracts\CareersServiceInterface;
use App\Modules\Careers\Http\Requests\StoreJobRequest;
use App\Modules\Careers\Http\Requests\UpdateJobRequest;
use App\Modules\Careers\Http\Resources\JobOpeningResource;
use App\Modules\Careers\Http\Resources\JobSummaryResource;
use App\Modules\Careers\Models\JobOpening;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class AdminCareerJobController extends Controller
{
    public function __construct(private CareersServiceInterface $careers) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = max(1, min(50, (int) $request->query('per_page', 15)));
        $page = max(1, (int) $request->query('page', 1));

        $result = $this->careers->listJobs($this->filters($request), $perPage, $page);

        return JobSummaryResource::collection($result['items'])->additional([
            'meta' => $result['meta'],
        ]);
    }

    public function store(StoreJobRequest $request): JsonResponse
    {
        $data = $this->normalise($request->validated());

        $job = DB::transaction(function () use ($data) {
            $data['slug'] = $this->careers->slugFor($data['title']);

            return $this->careers->createOpening($data);
        });

        return (new JobOpeningResource($job))
            ->additional(['message' => 'Job created.'])
            ->response()
            ->setStatusCode(201);
    }

    public function show(int $id): JobOpeningResource
    {
        return new JobOpeningResource($this->careers->showJob($id));
    }

    public function update(UpdateJobRequest $request, int $id): JsonResponse
    {
        $existing = $this->careers->showJob($id);
        $data = $this->normalise($request->validated(), $existing);

        $updated = $this->careers->updateJob($id, $data);

        return (new JobOpeningResource($updated))->response();
    }

    public function destroy(int $id): JsonResponse
    {
        $this->careers->deleteJob($id);

        return response()->json(['message' => 'Job deleted.']);
    }

    private function normalise(array $data, ?JobOpening $existing = null): array
    {
        $lists = ['responsibilities', 'requirements', 'nice_to_have'];

        foreach ($lists as $list) {
            if (! array_key_exists($list, $data)) {
                continue;
            }

            $data[$list] = array_values(array_filter(
                $data[$list] ?? [],
                fn ($item) => is_string($item) && trim($item) !== '',
            ));
        }

        if ($existing !== null) {
            foreach ($lists as $list) {
                if (! array_key_exists($list, $data)) {
                    $data[$list] = $existing->{$list};
                }
            }
        }

        $data['status'] = $data['status'] ?? $existing?->status ?? 'draft';

        if ($data['status'] === 'published' && empty($data['published_at'])) {
            $data['published_at'] = $existing?->published_at ?? now();
        }

        if (isset($data['openings_count']) && $data['openings_count'] === null) {
            $data['openings_count'] = 1;
        }

        return $data;
    }

    private function filters(Request $request): array
    {
        return $request->only(['q', 'status', 'department', 'work_mode', 'employment_type']);
    }
}