<?php

namespace App\Modules\Careers\Http\Resources;

use App\Modules\Careers\Models\JobApplication;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class JobApplicationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $source = is_array($this->resource) ? $this->resource : (array) $this->resource;
        $model = $this->resource instanceof JobApplication
            ? $this->resource
            : JobApplication::query()->find($source['id'] ?? null);

        $job = $model?->jobOpening;

        $payload = [
            'id' => $model?->id ?? $source['id'] ?? null,
            'reference' => $model?->reference ?? $source['reference'] ?? null,
            'status' => $model?->status ?? $source['status'] ?? null,
            'consentedAt' => $model?->consented_at?->toISOString() ?? $source['consented_at'] ?? null,
            'createdAt' => $model?->created_at?->toISOString() ?? $source['created_at'] ?? null,
            'job' => [
                'id' => $model?->job_opening_id ?? $source['job_opening_id'] ?? null,
                'slug' => $job?->slug ?? null,
                'title' => $job?->title ?? null,
                'department' => $job?->department ?? null,
                'location' => $job?->location ?? null,
                'status' => $job?->status ?? null,
            ],
            'name' => $model?->name ?? $source['name'] ?? null,
            'email' => $model?->email ?? $source['email'] ?? null,
            'phone' => $model?->phone ?? $source['phone'] ?? null,
            'city' => $model?->city ?? $source['city'] ?? null,
            'experienceYears' => (int) ($model?->experience_years ?? $source['experience_years'] ?? 0),
            'noticePeriodDays' => $model?->notice_period_days ?? $source['notice_period_days'] ?? null,
            'portfolioUrl' => $model?->portfolio_url ?? $source['portfolio_url'] ?? null,
            'coverNote' => $model?->cover_note ?? $source['cover_note'] ?? null,
            'resume' => [
                'originalName' => $model?->resume_original_name ?? $source['resume_original_name'] ?? null,
                'mimeType' => $model?->resume_mime ?? $source['resume_mime'] ?? null,
                'size' => (int) ($model?->resume_size ?? $source['resume_size'] ?? 0),
            ],
            'events' => $model && $model->relationLoaded('events')
                ? $model->events->map(fn ($event) => [
                    'id' => $event->id,
                    'type' => $event->type,
                    'oldStatus' => $event->old_status,
                    'newStatus' => $event->new_status,
                    'fromStatus' => $event->old_status,
                    'toStatus' => $event->new_status,
                    'note' => $event->note,
                    'by' => $event->admin?->name,
                    'admin' => $event->relationLoaded('admin') && $event->admin ? ['id' => $event->admin->id, 'name' => $event->admin->name] : null,
                    'createdAt' => $event->created_at?->toISOString(),
                ])->values()
                : [],
            'user' => null,
        ];




        return $payload;
    }
}
