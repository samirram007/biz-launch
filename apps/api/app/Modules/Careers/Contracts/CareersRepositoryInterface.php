<?php

namespace App\Modules\Careers\Contracts;

use App\Modules\Careers\Models\JobApplication;
use App\Modules\Careers\Models\JobApplicationEvent;
use App\Modules\Careers\Models\JobOpening;
use Illuminate\Database\Eloquent\Collection;

interface CareersRepositoryInterface
{
    /** @param array<string, mixed> $filters */
    public function publicJobs(array $filters, int $perPage, int $page): array;

    /** @return array<string, mixed> filter options */
    public function jobOptions(): array;

    public function findPublishedBySlug(string $slug): ?JobOpening;

    public function findOpenBySlug(string $slug): ?JobOpening;

    public function findAdminById(int $id): ?JobOpening;

    public function createOpening(array $data): JobOpening;

    public function updateOpening(int $id, array $data): JobOpening;

    public function deleteOpening(int $id): void;

    public function applications(
        array $filters,
        int $perPage,
        int $page,
        bool $withRelations = true,
    ): array;

    public function findApplication(int $id): ?JobApplication;

    public function findApplicationByReference(string $reference): ?JobApplication;

    public function createApplication(array $data): JobApplication;

    public function updateApplication(int $id, array $data): JobApplication;

    public function deleteApplication(int $id): void;

    public function addEvent(int $applicationId, array $data): JobApplicationEvent;

    public function eventsFor(int $applicationId): Collection;

    public function existsForOpeningEmail(int $openingId, string $email): bool;

    public function adminJobs(array $filters, int $perPage, int $page): array;
}
