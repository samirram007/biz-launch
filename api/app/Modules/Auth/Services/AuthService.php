<?php

namespace App\Modules\Auth\Services;

use App\Modules\Auth\Contracts\AuthServiceInterface;
use App\Modules\Auth\Contracts\UserRepositoryInterface;
use App\Modules\Auth\Models\SocialAccount;
use App\Modules\Auth\Models\User;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthService implements AuthServiceInterface
{
    public function __construct(private UserRepositoryInterface $users) {}

    public function register(array $data): array
    {
        $user = $this->users->create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
        ]);

        $token = Auth::guard('api')->login($user);

        return $this->tokenPayload($user, $token);
    }

    public function login(array $credentials): array
    {
        $token = Auth::guard('api')->attempt($credentials);

        if (! $token) {
            throw new AuthenticationException('Invalid email or password.');
        }

        /** @var User $user */
        $user = Auth::guard('api')->user();

        return $this->tokenPayload($user, $token);
    }

    public function loginWithSocial(
        string $provider,
        string $providerId,
        string $name,
        ?string $email,
        ?string $avatarUrl = null,
    ): array {
        if (! $email) {
            throw ValidationException::withMessages([
                'email' => ['The social account did not share an email address.'],
            ]);
        }

        $account = SocialAccount::query()
            ->where('provider', $provider)
            ->where('provider_id', $providerId)
            ->first();

        if ($account) {
            /** @var User $user */
            $user = $account->user;
            if ($avatarUrl && $account->avatar_url !== $avatarUrl) {
                $account->update(['avatar_url' => $avatarUrl]);
            }
        } else {
            $user = User::query()
                ->whereRaw('LOWER(email) = ?', [strtolower($email)])
                ->first();

            if (! $user) {
                $user = $this->users->create([
                    'name' => $name !== '' ? $name : 'BizLaunch User',
                    'email' => $email,
                    'password' => Str::random(40),
                ]);
            }

            SocialAccount::query()->create([
                'user_id' => $user->id,
                'provider' => $provider,
                'provider_id' => $providerId,
                'avatar_url' => $avatarUrl,
            ]);
        }

        $token = Auth::guard('api')->login($user);

        return $this->tokenPayload($user, $token);
    }

    public function me(): ?User
    {
        /** @var User|null $user */
        $user = Auth::guard('api')->user();

        return $user;
    }

    public function refresh(): array
    {
        /** @var User $user */
        $user = Auth::guard('api')->user();
        $token = Auth::guard('api')->refresh();

        return $this->tokenPayload($user, $token);
    }

    public function logout(): void
    {
        Auth::guard('api')->logout();
    }

    /** @return array{user: User, token: string, expiresIn: int} */
    private function tokenPayload(User $user, string $token): array
    {
        return [
            'user' => $user,
            'token' => $token,
            'expiresIn' => Auth::guard('api')->factory()->getTTL() * 60,
        ];
    }
}
