<?php

namespace App\Modules\Careers\Services;

use Illuminate\Support\Facades\Storage;

use App\Modules\Careers\Contracts\CareersRepositoryInterface;
use App\Modules\Careers\Contracts\CareersServiceInterface;
use App\Modules\Careers\Models\JobApplication;
use App\Modules\Careers\Models\JobOpening;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CareersService implements CareersServiceInterface
{
    private const TERMINAL_STATUSES = ['hired', 'rejected'];

    private const ALLOWED_FORWARD = [
        'new' => ['reviewing', 'rejected'],
        'reviewing' => ['interview', 'rejected'],
        'interview' => ['offer', 'rejected'],
        'offer' => ['hired', 'rejected'],
    ];

    public function __construct(private CareersRepositoryInterface $jobs) {}

    public function jobs(array $filters, int $perPage, int $page): array
    {
        return $this->jobs->publicJobs($filters, $perPage, $page);
    }

    public function jobOptions(): array
    {
        return $this->jobs->jobOptions();
    }

    public function jobBySlug(string $slug): JobOpening
    {
        $job = $this->jobs->findPublishedBySlug($slug);

        if ($job === null) {
            $job = $this->jobs->findBySlug($slug);
        }

        if ($job === null || in_array($job->status, ['draft', 'unpublished'], true)) {
            abort(404, 'That job opening does not exist.');
        }

        return $job;
    }

    public function apply(string $slug, array $data, ?int $userId = null): JobApplication
    {
        $job = $this->jobs->findOpenBySlug($slug);

        if ($job === null) {
            throw ValidationException::withMessages([
                'job' => ['This job is not open for applications.'],
            ]);
        }

        $application = $this->jobs->createApplication([
            'reference' => $data['reference'],
            'job_opening_id' => $job->id,
            'user_id' => $userId,
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'city' => $data['city'],
            'experience_years' => $data['experience_years'],
            'notice_period_days' => $data['notice_period_days'] ?? null,
            'portfolio_url' => $data['portfolio_url'] ?? null,
            'cover_note' => $data['cover_note'] ?? null,
            'resume_path' => $data['resume_path'],
            'resume_original_name' => $data['resume_original_name'],
            'resume_mime' => $data['resume_mime'],
            'resume_size' => $data['resume_size'],
            'status' => 'new',
            'consented_at' => $data['consented_at'],
        ]);

        return $application->load('jobOpening');
    }

    public function listJobs(array $filters, int $perPage, int $page): array
    {
        return $this->jobs->adminJobs($filters, $perPage, $page);
    }

    public function showJob(int $id): JobOpening
    {
        $job = $this->jobs->findAdminById($id);

        if ($job === null) {
            throw ValidationException::withMessages(['job' => ['That job was not found.']]);
        }

        return $job;
    }

    public function updateJob(int $id, array $data): JobOpening
    {
        $job = $this->jobs->findAdminById($id);

        if ($job === null) {
            throw ValidationException::withMessages(['job' => ['That job was not found.']]);
        }

        return $this->jobs->updateOpening($id, $data);
    }

    public function createOpening(array $data): JobOpening
    {
        return $this->jobs->createOpening($data);
    }

    public function slugFor(string $title, int $ignoreId = 0): string
    {
        return $this->jobs->slugFor($title, $ignoreId);
    }

    public function deleteJob(int $id): void
    {
        $job = $this->jobs->findAdminById($id);

        if ($job === null) {
            throw ValidationException::withMessages(['job' => ['That job was not found.']]);
        }

        if ($this->jobs->applicationsCountForJob($id) > 0) {
            throw ValidationException::withMessages([
                'job' => ['This job has applications, so it can only be closed.'],
            ]);
        }

        $this->jobs->deleteOpening($id);
    }

    public function applications(array $filters, int $perPage, int $page): array
    {
        return $this->jobs->applications($filters, $perPage, $page, true);
    }

    public function showApplication(int $id): JobApplication
    {
        $application = $this->jobs->findApplication($id);

        if ($application === null) {
            throw ValidationException::withMessages(['application' => ['That application was not found.']]);
        }

        $application->load(['jobOpening', 'events', 'admin']);

        if ($application->events->isNotEmpty()) {
            $application->setRelation('events', $application->events->sortByDesc('id')->values());
        }

        return $application;
    }

    public function updateApplicationStatus(int $id, string $status, ?int $adminId, ?string $note): JobApplication
    {
        $application = $this->jobs->findApplication($id);

        if ($application === null) {
            throw ValidationException::withMessages(['application' => ['That application was not found.']]);
        }

        $old = $application->status;

        if ($old === $status) {
            $application->load(['jobOpening', 'events']);

            return $application;
        }

        if ($status !== $old && ! in_array($status, self::ALLOWED_FORWARD[$old] ?? [], true)) {
            throw ValidationException::withMessages([
                'status' => ['That status cannot be reached from '.Str::snake($old).'.'],
            ]);
        }

        $event = $this->jobs->addEvent($id, [
            'type' => 'status_changed',
            'admin_user_id' => $adminId,
            'old_status' => $old,
            'new_status' => $status,
            'note' => $note,
        ]);

        $event->setRelation('admin', $this->jobs->findUserById($adminId));

        $updated = $this->jobs->updateApplication($id, ['status' => $status]);
        $updated->setRelation('events', collect([$event]));
        $updated->setRelation('admin', $event->admin);

        return $updated;
    }

    public function applicationByReference(string $reference): ?JobApplication
    {
        return $this->jobs->findApplicationByReference($reference);
    }

    public function addNote(int $id, string $note, int $adminId): JobApplication
    {
        $application = $this->jobs->findApplication($id);

        if ($application === null) {
            throw ValidationException::withMessages(['application' => ['That application was not found.']]);
        }

        $this->jobs->addEvent($application->id, [
            'type' => 'note',
            'admin_user_id' => $adminId,
            'old_status' => null,
            'new_status' => null,
            'note' => $note,
        ]);

        $application->load(['jobOpening', 'events', 'admin']);

        if ($application->events->isNotEmpty()) {
            $application->setRelation('events', $application->events->sortByDesc('id')->values());
        }

        return $application;
    }

    public function deleteApplication(int $id): void
    {
        $application = $this->jobs->findApplication($id);

        if ($application === null) {
            throw ValidationException::withMessages(['application' => ['That application was not found.']]);
        }

        $this->jobs->deleteApplication($id);
    }

    public function eraseApplication(int $id): JobApplication
    {
        $application = $this->jobs->findApplication($id);

        if ($application === null) {
            throw ValidationException::withMessages(['application' => ['That application was not found.']]);
        }

        $this->jobs->deleteApplication($id);

        if ($application->resume_path !== null) {
            Storage::disk('local')->delete($application->resume_path);
        }

        return $application;
    }

    public function withdraw(int $id, int $userId): JobApplication
    {
        $application = $this->jobs->findApplication($id);

        if ($application === null || (int) $application->user_id !== $userId) {
            throw ValidationException::withMessages([
                'application' => ['That application was not found.'],
            ]);
        }

        if (in_array($application->status, self::TERMINAL_STATUSES, true)) {
            throw ValidationException::withMessages([
                'application' => ['You cannot withdraw an application that has already been hired or rejected.'],
            ]);
        }

        return $this->jobs->updateApplication($id, ['status' => 'withdrawn']);
    }

    public function mine(int $userId, int $perPage, int $page): array
    {
        return $this->jobs->applications(
            ['user_id' => $userId],
            $perPage,
            $page,
            true,
        );
    }
}