<?php

namespace App\Modules\Careers\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class JobOpeningResource extends JsonResource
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
            'description' => $this->description,
            'responsibilities' => $this->list($this->responsibilities),
            'requirements' => $this->list($this->requirements),
            'niceToHave' => $this->list($this->nice_to_have),
            'openingsCount' => (int) $this->openings_count,
            'status' => $this->status,
            'isOpen' => $this->isPublished(),
            'isClosed' => $this->isClosed(),
            'publishedAt' => $this->published_at?->toISOString(),
            'closesAt' => $this->closes_at?->toISOString(),
            'applicantCount' => $this->whenCounted('applications'),
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }

    /** @return array<int, string> */
    private function list(?array $items): array
    {
        return is_array($items) ? array_values($items) : [];
    }
}