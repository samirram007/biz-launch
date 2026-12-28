<?php

namespace App\Modules\Careers\Contracts;

use App\Modules\Careers\Models\JobApplication;
use App\Modules\Careers\Models\JobOpening;

interface CareersServiceInterface
{
    /** @param array<string, mixed> $filters */
    public function jobs(array $filters, int $perPage, int $page): array;

    public function jobBySlug(string $slug): JobOpening;

    public function apply(string $slug, array $data, ?int $userId = null): JobApplication;

    /** @param array<string, mixed> $data */
    public function listJobs(array $filters, int $perPage, int $page): array;

    public function showJob(int $id): JobOpening;

    public function updateJob(int $id, array $data): JobOpening;

    public function deleteJob(int $id): void;

    public function createOpening(array $data): JobOpening;

    public function slugFor(string $title, int $ignoreId = 0): string;

    /** @param array<string, mixed> $filters */
    public function applications(array $filters, int $perPage, int $page): array;

    public function showApplication(int $id): JobApplication;

    public function updateApplicationStatus(int $id, string $status, ?int $adminId, ?string $note): JobApplication;

    public function addNote(int $id, string $note, int $adminId): JobApplication;

    public function applicationByReference(string $reference): ?JobApplication;

    public function deleteApplication(int $id): void;

    public function withdraw(int $id, int $userId): JobApplication;

    public function mine(int $userId, int $perPage, int $page): array;

    public function jobOptions(): array;
}
