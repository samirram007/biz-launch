<?php

namespace App\Modules\Careers\Repositories;

use App\Modules\Careers\Contracts\CareersRepositoryInterface;
use App\Modules\Careers\Models\JobApplication;
use App\Modules\Auth\Models\User;
use App\Modules\Careers\Models\JobApplicationEvent;
use App\Modules\Careers\Models\JobOpening;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CareersRepository implements CareersRepositoryInterface
{
    public function publicJobs(array $filters, int $perPage, int $page): array
    {
        $query = JobOpening::query()->open();

        $this->applySearch($query, (string) ($filters['q'] ?? ''));
        $this->applyFilters($query, $filters);

        return $this->paginateJobs($query->orderByDesc('published_at'), $perPage, $page);
    }

    public function adminJobs(array $filters, int $perPage, int $page): array
    {
        $query = JobOpening::query()->withCount('applications');

        $this->applySearch($query, (string) ($filters['q'] ?? ''));
        $this->applyFilters($query, $filters);

        if (in_array($filters['status'] ?? null, ['draft', 'published', 'closed'], true)) {
            $query->where('status', $filters['status']);
        }

        return $this->paginateJobs($query, $perPage, $page);
    }

    private function paginateJobs(Builder $query, int $perPage, int $page): array
    {
        $total = (clone $query)->count();
        $items = $query->orderByDesc('id')->forPage($page, $perPage)->get();

        return [
            'items' => $items,
            'meta' => [
                'total' => $total,
                'page' => $page,
                'perPage' => $perPage,
                'lastPage' => max(1, (int) ceil($total / max(1, $perPage))),
                'count' => $items->count(),
            ],
        ];
    }

    public function jobOptions(): array
    {
        $values = fn (string $column) => JobOpening::query()
            ->open()
            ->distinct()
            ->orderBy($column)
            ->pluck($column)
            ->all();

        return [
            'departments' => $values('department'),
            'locations' => $values('location'),
            'workModes' => ['onsite', 'hybrid', 'remote'],
            'employmentTypes' => ['full_time', 'part_time', 'contract', 'internship'],
        ];
    }

    public function findBySlug(string $slug): ?JobOpening
    {
        return JobOpening::query()->where('slug', $slug)->first();
    }

    public function findPublishedBySlug(string $slug): ?JobOpening
    {
        return JobOpening::query()
            ->where('slug', $slug)
            ->first();
    }

    public function findOpenBySlug(string $slug): ?JobOpening
    {
        $job = $this->findPublishedBySlug($slug);

        if ($job === null || ! $job->isPublished()) {
            return null;
        }

        return $job;
    }

    public function findAdminById(int $id): ?JobOpening
    {
        return JobOpening::query()->withCount('applications')->find($id);
    }

    public function createOpening(array $data): JobOpening
    {
        return JobOpening::query()->create($data);
    }

    public function updateOpening(int $id, array $data): JobOpening
    {
        $job = JobOpening::query()->findOrFail($id);
        $job->update($data);

        return $job->refresh();
    }

    public function applicationsCountForJob(int $jobOpeningId): int
    {
        return JobApplication::query()->where('job_opening_id', $jobOpeningId)->count();
    }

    public function deleteOpening(int $id): void
    {
        JobOpening::query()->whereKey($id)->delete();
    }

    public function applications(
        array $filters,
        int $perPage,
        int $page,
        bool $withRelations = true,
    ): array {
        $query = JobApplication::query();
        $query->with(['jobOpening:id,title,slug,department,location,status']);
        $query->with(['jobOpening:id,title,department,location,status']);

        if (! $withRelations) {
            $query->with([
                'jobOpening:id,title,department,slug,status',
            ]);
        } else {
            $query->with([
                'jobOpening',
                'events' => fn ($q) => $q->orderByDesc('id')->with('admin:id,name'),
            ]);
        }

        if (isset($filters['user_id'])) {
            $query->where('user_id', (int) $filters['user_id']);
        }

        if (isset($filters['job_opening_id'])) {
            $query->where('job_opening_id', (int) $filters['job_opening_id']);
        }

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['reference'])) {
            $query->where('reference', $filters['reference']);
        }

        $search = trim((string) ($filters['q'] ?? ''));

        if ($search !== '') {
            $like = '%'.$search.'%';
            $query->where(function (Builder $q) use ($like) {
                $q->where('reference', 'like', $like)
                    ->orWhere('name', 'like', $like)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('phone', 'like', $like)
                    ->orWhere('city', 'like', $like);
            });
        }

        $total = (clone $query)->count();

        $applications = $query
            ->orderByDesc('id')
            ->skip(($page - 1) * $perPage)
            ->take($perPage)
            ->get();

        $items = $applications->map(
            fn (JobApplication $application) => $this->applicationPayload($application, $withRelations)
        )->values();

        return [
            'items' => $items,
            'meta' => [
                'total' => $total,
                'page' => $page,
                'perPage' => $perPage,
                'lastPage' => max(1, (int) ceil($total / max(1, $perPage))),
                'count' => $items->count(),
            ],
        ];
    }

    public function findApplication(int $id): ?JobApplication
    {
        return JobApplication::query()->find($id);
    }

    public function findApplicationByReference(string $reference): ?JobApplication
    {
        return JobApplication::query()->where('reference', $reference)->first();
    }

    public function applicationByReference(string $reference): ?JobApplication
    {
        return JobApplication::query()->where('reference', $reference)->first();
    }

    public function createApplication(array $data): JobApplication
    {
        if ($this->existsForOpeningEmail((int) $data['job_opening_id'], (string) $data['email'])) {
            throw ValidationException::withMessages([
                'email' => ['You have already applied for this job.'],
            ]);
        }

        try {
            return JobApplication::query()->create($data);
        } catch (UniqueConstraintViolationException $exception) {
            // Two requests can pass the check above at the same moment.
            if (! $this->existsForOpeningEmail((int) $data['job_opening_id'], (string) $data['email'])) {
                throw $exception;
            }

            throw ValidationException::withMessages([
                'email' => ['You have already applied for this job.'],
            ]);
        }
    }

    public function updateApplication(int $id, array $data): JobApplication
    {
        $application = JobApplication::query()->findOrFail($id);
        $application->update($data);

        return $application->refresh();
    }

    public function deleteApplication(int $id): void
    {
        JobApplication::query()->whereKey($id)->delete();
    }

    public function addEvent(int $applicationId, array $data): JobApplicationEvent
    {
        return JobApplicationEvent::query()->create($data + ['job_application_id' => $applicationId]);
    }

    public function findUserById(int $id): ?User
    {
        return User::query()->find($id);
    }

    public function eventsFor(int $applicationId): Collection
    {
        return JobApplicationEvent::query()
            ->where('job_application_id', $applicationId)
            ->orderByDesc('id')
            ->get();
    }

    public function existsForOpeningEmail(int $openingId, string $email): bool
    {
        return JobApplication::query()
            ->where('job_opening_id', $openingId)
            ->whereRaw('LOWER(email) = ?', [strtolower(trim($email))])
            ->exists();
    }

    private function applySearch(Builder $query, string $search): void
    {
        $search = trim($search);

        if ($search === '') {
            return;
        }

        $like = '%'.$search.'%';
        $query->where(function (Builder $q) use ($like) {
            $q->where('title', 'like', $like)
                ->orWhere('department', 'like', $like)
                ->orWhere('location', 'like', $like)
                ->orWhere('summary', 'like', $like);
        });
    }

    private function applyFilters(Builder $query, array $filters): void
    {
        $workMode = $filters['work_mode'] ?? null;
        if (is_string($workMode) && in_array($workMode, ['onsite', 'hybrid', 'remote'], true)) {
            $query->where('work_mode', $workMode);
        }

        $employmentType = $filters['employment_type'] ?? null;
        if (is_string($employmentType) && in_array($employmentType, ['full_time', 'part_time', 'contract', 'internship'], true)) {
            $query->where('employment_type', $employmentType);
        }

        if (isset($filters['department']) && $filters['department'] !== '') {
            $query->where('department', $filters['department']);
        }

        if (isset($filters['location']) && $filters['location'] !== '') {
            $query->where('location', $filters['location']);
        }

        if (isset($filters['experience_min']) && $filters['experience_min'] !== '') {
            $query->where('experience_min', '<=', (int) $filters['experience_min']);
        }

        if (isset($filters['experience_max']) && $filters['experience_max'] !== '') {
            $query->where('experience_max', '>=', (int) $filters['experience_max']);
        }
    }

    private function publicJob(JobOpening $job): array
    {
        return [
            'id' => $job->id,
            'slug' => $job->slug,
            'title' => $job->title,
            'department' => $job->department,
            'location' => $job->location,
            'workMode' => $job->work_mode,
            'employmentType' => $job->employment_type,
            'experienceMin' => $job->experience_min,
            'experienceMax' => $job->experience_max,
            'salary' => $job->salaryRange(),
            'summary' => $job->summary,
            'responsibilities' => $this->list($job->responsibilities),
            'requirements' => $this->list($job->requirements),
            'niceToHave' => $this->list($job->nice_to_have),
            'openingsCount' => (int) $job->openings_count,
            'status' => $job->status,
            'isOpen' => $job->isPublished(),
            'publishedAt' => $job->published_at?->toISOString(),
            'closesAt' => $job->closes_at?->toISOString(),
            'createdAt' => $job->created_at?->toISOString(),
        ];
    }

    /** @return array<string, mixed> */
    public function jobFilterOptions(): array
    {
        return $this->jobOptions();
    }

    private function list(?array $items): array
    {
        return is_array($items) ? array_values($items) : [];
    }

    private function applicationPayload(JobApplication $application, bool $withRelations): array
    {
        $payload = [
            'id' => $application->id,
            'reference' => $application->reference,
            'status' => $application->status,
            'consentedAt' => $application->consented_at?->toISOString(),
            'createdAt' => $application->created_at?->toISOString(),
            'user' => $application->relationLoaded('user') ? [
                'id' => $application->user?->id,
                'name' => $application->user?->name,
                'email' => $application->user?->email,
            ] : null,
            'job' => [
                'id' => $application->job_opening_id,
                'slug' => $application->jobOpening?->slug,
                'title' => $application->jobOpening?->title,
                'department' => $application->jobOpening?->department,
                'location' => $application->jobOpening?->location,
                'status' => $application->jobOpening?->status,
            ],
        ];

        if ($withRelations) {
            $payload = array_merge($payload, [
                'name' => $application->name,
                'email' => $application->email,
                'phone' => $application->phone,
                'city' => $application->city,
                'experienceYears' => (int) $application->experience_years,
                'noticePeriodDays' => $application->notice_period_days,
                'portfolioUrl' => $application->portfolio_url,
                'coverNote' => $application->cover_note,
                'resume' => [
                    'originalName' => $application->resume_original_name,
                    'mimeType' => $application->resume_mime,
                    'size' => (int) $application->resume_size,
                ],
                'events' => $application->relationLoaded('events')
                    ? $application->events->map(fn ($event) => [
                        'id' => $event->id,
                        'type' => $event->type,
                        'oldStatus' => $event->old_status,
                        'newStatus' => $event->new_status,
                        'note' => $event->note,
                        'by' => $event->admin?->name,
                        'createdAt' => $event->created_at?->toISOString(),
                    ])->values()
                    : [],
            ]);
        }

        return $payload;
    }

    /** Public job detail with the full description and key facts. */
    public function publicJobDetail(JobOpening $job): array
    {
        return $this->publicJob($job);
    }

    /** Public job list detail stays smaller than the page view. */
    public function publicJobById(int $id): ?array
    {
        $job = JobOpening::query()->find($id);

        return $job === null ? null : $this->publicJob($job);
    }

    public function slugFor(string $title, int $ignoreId = 0): string
    {
        $base = Str::slug($title) ?: 'job';
        $slug = $base;
        $i = 2;

        while (JobOpening::query()->where('slug', $slug)->where('id', '!=', $ignoreId)->exists()) {
            $slug = $base.'-'.$i;
            $i++;
        }

        return $slug;
    }
}