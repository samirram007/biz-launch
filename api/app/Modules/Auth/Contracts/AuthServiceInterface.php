<?php

namespace App\Modules\Auth\Contracts;

use App\Modules\Auth\Models\User;

interface AuthServiceInterface
{
    /** @param array<string, mixed> $data */
    public function register(array $data): array;

    /** @param array<string, mixed> $credentials */
    public function login(array $credentials): array;

    public function me(): ?User;

    public function refresh(): array;

    public function logout(): void;

    public function loginWithSocial(
        string $provider,
        string $providerId,
        string $name,
        ?string $email,
        ?string $avatarUrl = null,
    ): array;
}
