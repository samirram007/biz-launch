<?php

namespace App\Modules\Auth\Contracts;

use App\Modules\Auth\Models\User;

interface UserRepositoryInterface
{
    /** @param array<string, mixed> $attributes */
    public function create(array $attributes): User;

    public function find(int $id): ?User;

    /** @param array<string, mixed> $attributes */
    public function update(User $user, array $attributes): User;
}
