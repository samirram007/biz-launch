<?php

namespace App\Modules\Careers\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Careers\Contracts\CareersServiceInterface;
use App\Modules\Careers\Http\Resources\JobOpeningResource;
use App\Modules\Careers\Http\Resources\JobSummaryResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;

class CareerJobController extends Controller
{
    public function __construct(private CareersServiceInterface $careers) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = max(1, min(50, (int) $request->query('per_page', 12)));
        $page = max(1, (int) $request->query('page', 1));

        $result = $this->careers->jobs($this->filters($request), $perPage, $page);

        return JobSummaryResource::collection($result['items'])->additional([
            'meta' => $result['meta'],
            'options' => $this->careers->jobOptions(),
        ]);
    }

    public function show(string $slug): JsonResource
    {
        $job = $this->careers->jobBySlug($slug);

        return new JobOpeningResource($job);
    }

    private function filters(Request $request): array
    {
        return $request->only([
            'q', 'department', 'location', 'work_mode', 'employment_type',
            'experience_min', 'experience_max',
        ]);
    }
}
