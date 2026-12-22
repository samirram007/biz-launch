<?php

namespace App\Modules\Auth\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Facades\AuthFacade;
use App\Modules\Auth\Http\Requests\ForgotPasswordRequest;
use App\Modules\Auth\Http\Requests\LoginRequest;
use App\Modules\Auth\Http\Requests\RegisterRequest;
use App\Modules\Auth\Http\Requests\ResetPasswordRequest;
use App\Modules\Auth\Http\Requests\UpdatePasswordRequest;
use App\Modules\Auth\Http\Requests\UpdateProfileRequest;
use App\Modules\Auth\Http\Resources\AuthTokenResource;
use App\Modules\Auth\Http\Resources\UserResource;
use App\Modules\Auth\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Laravel\Socialite\Contracts\User as SocialUser;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class AuthController extends Controller
{
    private const SOCIAL_PROVIDERS = ['google', 'github'];

    public function register(RegisterRequest $request): JsonResponse
    {
        $payload = AuthFacade::register($request->validated());

        return (new AuthTokenResource($payload))
            ->response()
            ->setStatusCode(201);
    }

    public function login(LoginRequest $request): AuthTokenResource
    {
        return new AuthTokenResource(AuthFacade::login($request->validated()));
    }

    public function me(Request $request): JsonResponse
    {
        return (new UserResource($request->user('api')))
            ->response()
            ->setStatusCode(200);
    }

    public function updateProfile(UpdateProfileRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user('api');
        $updated = AuthFacade::updateProfile($user, $request->validated());

        return (new UserResource($updated))
            ->response()
            ->setStatusCode(200);
    }

    public function updatePassword(UpdatePasswordRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user('api');
        AuthFacade::updatePassword($user, $request->validated());

        return response()->json(['message' => 'Password updated.']);
    }

    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $message = AuthFacade::sendPasswordResetLink($request->validated());

        return response()->json(['message' => $message]);
    }

    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $message = AuthFacade::resetPassword($request->validated());

        return response()->json(['message' => $message]);
    }

    public function refresh(Request $request): AuthTokenResource
    {
        return new AuthTokenResource(AuthFacade::refresh($request));
    }

    public function logout(): JsonResponse
    {
        AuthFacade::logout();

        return response()->json(['message' => 'Logged out successfully.']);
    }

    public function socialRedirect(string $provider): JsonResponse
    {
        abort_unless(in_array($provider, self::SOCIAL_PROVIDERS, true), 404, 'Social provider not supported.');

        if (! $this->socialConfigured($provider)) {
            return response()->json([
                'message' => ucfirst($provider).' login is not configured yet. Add the provider client ID and secret to the API environment.',
            ], 503);
        }

        $url = Socialite::driver($provider)->stateless()->redirect()->getTargetUrl();

        return response()->json(['data' => ['url' => $url]]);
    }

    public function socialCallback(Request $request, string $provider): RedirectResponse
    {
        abort_unless(in_array($provider, self::SOCIAL_PROVIDERS, true), 404, 'Social provider not supported.');

        $frontend = rtrim((string) env('FRONTEND_URL', 'http://localhost:5173'), '/');

        try {
            /** @var SocialUser $socialUser */
            $socialUser = Socialite::driver($provider)->stateless()->user();
            $payload = AuthFacade::loginWithSocial(
                $provider,
                (string) $socialUser->getId(),
                (string) ($socialUser->getName() ?? $socialUser->getNickname() ?? 'BizLaunch User'),
                $socialUser->getEmail(),
                $socialUser->getAvatar(),
            );
        } catch (Throwable $exception) {
            Log::warning('Social login failed', [
                'provider' => $provider,
                'message' => $exception->getMessage(),
            ]);

            return redirect()->away(
                $frontend.'/login?social_error='.urlencode('Social login could not be completed. Please try again.'),
            );
        }

        return redirect()->away(
            $frontend.'/auth/callback?token='.urlencode($payload['token']),
        );
    }

    private function socialConfigured(string $provider): bool
    {
        return filled(config("services.{$provider}.client_id"))
            && filled(config("services.{$provider}.client_secret"));
    }
}
