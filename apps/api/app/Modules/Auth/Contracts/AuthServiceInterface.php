<?php

namespace App\Modules\Auth\Contracts;

use App\Modules\Auth\Models\User;
use Illuminate\Http\Request;

interface AuthServiceInterface
{
    /** @param array<string, mixed> $data */
    public function register(array $data): array;

    /** @param array<string, mixed> $credentials */
    public function login(array $credentials): array;

    public function me(): ?User;

    public function refresh(Request $request): array;

    public function logout(): void;

    /** @param array<string, mixed> $data */
    public function sendPasswordResetLink(array $data): string;

    /** @param array<string, mixed> $data */
    public function resetPassword(array $data): string;

    /** @param array<string, mixed> $data */
    public function updateProfile(User $user, array $data): User;

    /** @param array<string, mixed> $data */
    public function updatePassword(User $user, array $data): void;

    public function loginWithSocial(
        string $provider,
        string $providerId,
        string $name,
        ?string $email,
        ?string $avatarUrl = null,
    ): array;
}
