<?php

namespace App\Modules\Careers\Http\Resources;

use App\Modules\Careers\Models\JobOpening;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin JobOpening */
class JobSummaryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'department' => $this->department,
            'location' => $this->location,
            'workMode' => $this->work_mode,
            'employmentType' => $this->employment_type,
            'experienceMin' => $this->experience_min,
            'experienceMax' => $this->experience_max,
            'salary' => $this->resource->salaryRange(),
            'summary' => $this->summary,
            'openingsCount' => (int) $this->openings_count,
            'status' => $this->status,
            'isOpen' => $this->resource->isPublished(),
            'isClosed' => $this->resource->isClosed(),
            'publishedAt' => $this->published_at?->toISOString(),
            'closesAt' => $this->closes_at?->toISOString(),
            // Only the admin query counts applications, so the public list never shows it.
            'applicantCount' => $this->whenCounted('applications'),
        ];
    }
}
