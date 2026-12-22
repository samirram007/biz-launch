<?php

namespace App\Modules\Auth\Services;

use App\Modules\Auth\Contracts\AuthServiceInterface;
use App\Modules\Auth\Contracts\UserRepositoryInterface;
use App\Modules\Auth\Models\SocialAccount;
use App\Modules\Auth\Models\User;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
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

    public function refresh(Request $request): array
    {
        $guard = Auth::guard('api');
        $guard->setRequest($request);

        // Refresh works with an expired token: the old token's claims are reused.
        $token = $guard->refresh();

        /** @var User $user */
        $user = $guard->setToken($token)->user();

        return $this->tokenPayload($user, $token);
    }

    public function logout(): void
    {
        Auth::guard('api')->logout();
    }

    public function sendPasswordResetLink(array $data): string
    {
        $status = Password::sendResetLink(['email' => $data['email']]);

        if ($status === Password::RESET_THROTTLED) {
            throw ValidationException::withMessages([
                'email' => ['Please wait before requesting another password reset link.'],
            ]);
        }

        // Always answer the same way so the endpoint does not reveal registered emails.
        return 'If that email is registered, a password reset link has been sent.';
    }

    public function resetPassword(array $data): string
    {
        $status = Password::reset($data, function (User $user, string $password): void {
            $this->users->update($user, ['password' => $password]);
        });

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => ['This password reset token is invalid or has expired.'],
            ]);
        }

        return 'Your password has been reset. You can now sign in.';
    }

    public function updateProfile(User $user, array $data): User
    {
        return $this->users->update($user, [
            'name' => $data['name'],
            'email' => $data['email'],
        ]);
    }

    public function updatePassword(User $user, array $data): void
    {
        if (! Hash::check($data['current_password'], $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['The current password is incorrect.'],
            ]);
        }

        $this->users->update($user, ['password' => $data['password']]);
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
