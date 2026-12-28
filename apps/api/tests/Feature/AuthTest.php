<?php

namespace Tests\Feature;

use App\Modules\Auth\Models\User;
use App\Modules\Package\Models\Package;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Laravel\Socialite\Facades\Socialite;
use Mockery;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function freshRequest(): void
    {
        $this->app['auth']->forgetGuards();
        $this->app->forgetInstance('tymon.jwt');
        $this->app->forgetInstance('tymon.jwt.auth');
    }

    protected function withJwt(string $token): static
    {
        $this->freshRequest();

        return $this->withToken($token);
    }

    protected function registerUser(string $name, string $email): string
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => $name,
            'email' => $email,
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertCreated();

        return (string) $response->json('data.accessToken');
    }

    public function test_user_can_register_and_access_profile_with_jwt(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Anita Sharma',
            'email' => 'anita@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.user.email', 'anita@example.com')
            ->assertJsonPath('data.user.isAdmin', false)
            ->assertJsonStructure([
                'data' => [
                    'accessToken',
                    'tokenType',
                    'expiresIn',
                    'user' => ['id', 'name', 'email', 'isAdmin'],
                ],
            ])
            ->assertJsonMissingPath('data.user.password')
            ->assertJsonMissingPath('data.user.remember_token');

        $this->assertStringNotContainsString('password', (string) $response->getContent());
        $this->assertStringNotContainsString('remember_token', (string) $response->getContent());

        $token = $response->json('data.accessToken');

        $this->withJwt($token)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'anita@example.com')
            ->assertJsonMissingPath('data.password')
            ->assertJsonMissingPath('data.remember_token');
    }

    public function test_register_rejects_duplicate_email_and_invalid_input(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Duplicate',
            'email' => 'taken@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['email']])
            ->assertJsonValidationErrors(['email']);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Bad Email',
            'email' => 'not-an-email',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Short Password',
            'email' => 'short@example.com',
            'password' => 'short',
            'password_confirmation' => 'short',
        ])->assertUnprocessable()->assertJsonValidationErrors(['password']);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Mismatch',
            'email' => 'mismatch@example.com',
            'password' => 'password123',
            'password_confirmation' => 'different123',
        ])->assertUnprocessable()->assertJsonValidationErrors(['password']);
    }

    public function test_login_refresh_and_logout_flow(): void
    {
        User::factory()->create([
            'email' => 'owner@example.com',
            'password' => 'password123',
        ]);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'owner@example.com',
            'password' => 'password123',
        ]);

        $login->assertOk()->assertJsonStructure(['data' => ['accessToken', 'tokenType', 'expiresIn', 'user']]);
        $token = $login->json('data.accessToken');

        $refresh = $this->withJwt($token)->postJson('/api/v1/auth/refresh');
        $refresh->assertOk()->assertJsonStructure(['data' => ['accessToken']]);
        $newToken = $refresh->json('data.accessToken');
        $this->assertNotSame($token, $newToken);

        // Blacklisting is enabled: the old token stops working after a refresh.
        $this->withJwt($token)->getJson('/api/v1/auth/me')->assertUnauthorized();

        $this->withJwt($newToken)->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'owner@example.com');

        $this->withJwt($newToken)->postJson('/api/v1/auth/logout')
            ->assertOk()
            ->assertJsonPath('message', 'Logged out successfully.');

        $this->freshRequest();
        $this->withJwt($newToken)->getJson('/api/v1/auth/me')
            ->assertUnauthorized();
    }

    public function test_invalid_credentials_are_rejected(): void
    {
        User::factory()->create([
            'email' => 'owner@example.com',
            'password' => 'password123',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'owner@example.com',
            'password' => 'wrong-password',
        ])->assertUnauthorized()->assertJsonPath('message', 'Invalid email or password.');

        $this->postJson('/api/v1/auth/login', [
            'email' => 'nobody@example.com',
            'password' => 'password123',
        ])->assertUnauthorized()->assertJsonPath('message', 'Invalid email or password.');

        // Exchange the full limiter key so the next call in this test is not throttled.
        $this->freshRequest();
        $this->flushHeaders();

        $this->getJson('/api/v1/auth/me')->assertUnauthorized()->assertJsonPath('message', 'Unauthenticated.');
    }

    public function test_login_is_rate_limited(): void
    {
        User::factory()->create([
            'email' => 'owner@example.com',
            'password' => 'password123',
        ]);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/v1/auth/login', [
                'email' => 'owner@example.com',
                'password' => 'wrong-password',
            ])->assertUnauthorized();
        }

        $this->postJson('/api/v1/auth/login', [
            'email' => 'owner@example.com',
            'password' => 'password123',
        ])->assertStatus(429)->assertJsonStructure(['message']);
    }

    public function test_register_is_rate_limited(): void
    {
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/v1/auth/register', [
                'name' => 'User '.$attempt,
                'email' => 'user'.$attempt.'@example.com',
                'password' => 'password123',
                'password_confirmation' => 'password123',
            ])->assertCreated();
        }

        $this->postJson('/api/v1/auth/register', [
            'name' => 'User 6',
            'email' => 'user6@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertStatus(429)->assertJsonStructure(['message']);
    }

    public function test_me_rejects_missing_bad_and_expired_tokens(): void
    {
        $token = $this->registerUser('Token User', 'token@example.com');

        $this->withJwt($token)->getJson('/api/v1/auth/me')->assertOk();

        $this->freshRequest();
        $this->flushHeaders();
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();

        $this->withJwt('not-a-real-jwt')->getJson('/api/v1/auth/me')->assertUnauthorized();

        $this->travel(61)->minutes();
        $this->withJwt($token)->getJson('/api/v1/auth/me')
            ->assertUnauthorized()
            ->assertJsonStructure(['message']);
    }

    public function test_refresh_works_with_an_expired_token(): void
    {
        $token = $this->registerUser('Expired User', 'expired@example.com');

        $this->travel(61)->minutes();

        $this->withJwt($token)->getJson('/api/v1/auth/me')->assertUnauthorized();

        $refresh = $this->withJwt($token)->postJson('/api/v1/auth/refresh');
        $refresh->assertOk()->assertJsonStructure(['data' => ['accessToken']]);
        $newToken = $refresh->json('data.accessToken');
        $this->assertNotSame($token, $newToken);

        $this->withJwt($newToken)->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'expired@example.com');

        // The refreshed-away token is blacklisted and no longer refreshes.
        $this->withJwt($token)->postJson('/api/v1/auth/refresh')->assertUnauthorized();
    }

    public function test_refresh_requires_a_token(): void
    {
        $this->freshRequest();
        $this->flushHeaders();

        $this->postJson('/api/v1/auth/refresh')->assertUnauthorized();
    }

    public function test_forgot_and_reset_password_flow(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'reset@example.com',
            'password' => 'password123',
        ]);

        $this->postJson('/api/v1/auth/forgot-password', ['email' => 'reset@example.com'])
            ->assertOk()
            ->assertJsonStructure(['message']);

        $token = null;
        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use (&$token) {
            $token = $notification->token;

            return true;
        });
        $this->assertNotNull($token);

        // Unknown emails answer the same way (no account enumeration).
        $this->postJson('/api/v1/auth/forgot-password', ['email' => 'nobody@example.com'])
            ->assertOk()
            ->assertJsonStructure(['message']);

        $this->postJson('/api/v1/auth/forgot-password', ['email' => 'not-an-email'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);

        $this->postJson('/api/v1/auth/reset-password', [
            'token' => 'invalid-token',
            'email' => 'reset@example.com',
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['email'])
            ->assertJsonStructure(['message', 'errors' => ['email']]);

        $this->postJson('/api/v1/auth/reset-password', [
            'token' => $token,
            'email' => 'reset@example.com',
            'password' => 'short',
            'password_confirmation' => 'short',
        ])->assertUnprocessable()->assertJsonValidationErrors(['password']);

        $this->postJson('/api/v1/auth/reset-password', [
            'token' => $token,
            'email' => 'reset@example.com',
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertOk()->assertJsonStructure(['message']);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'reset@example.com',
            'password' => 'password123',
        ])->assertUnauthorized();

        $this->postJson('/api/v1/auth/login', [
            'email' => 'reset@example.com',
            'password' => 'newpassword123',
        ])->assertOk()->assertJsonStructure(['data' => ['accessToken']]);
    }

    public function test_reset_password_rejects_an_expired_token(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'expired-reset@example.com',
            'password' => 'password123',
        ]);

        $this->postJson('/api/v1/auth/forgot-password', ['email' => 'expired-reset@example.com'])
            ->assertOk();

        $token = null;
        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use (&$token) {
            $token = $notification->token;

            return true;
        });

        $this->travel(61)->minutes();

        $this->postJson('/api/v1/auth/reset-password', [
            'token' => $token,
            'email' => 'expired-reset@example.com',
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);
    }

    public function test_update_profile_and_change_password(): void
    {
        $token = $this->registerUser('Profile User', 'profile@example.com');
        User::factory()->create(['email' => 'taken@example.com']);

        $this->withJwt($token)->putJson('/api/v1/auth/me', [
            'name' => 'Updated Name',
            'email' => 'updated@example.com',
        ])->assertOk()
            ->assertJsonPath('data.name', 'Updated Name')
            ->assertJsonPath('data.email', 'updated@example.com')
            ->assertJsonMissingPath('data.password');

        $this->withJwt($token)->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.name', 'Updated Name')
            ->assertJsonPath('data.email', 'updated@example.com');

        $this->withJwt($token)->putJson('/api/v1/auth/me', [
            'name' => 'Profile User',
            'email' => 'taken@example.com',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        $this->withJwt($token)->putJson('/api/v1/auth/me', [
            'name' => 'Profile User',
            'email' => 'not-an-email',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        $this->freshRequest();
        $this->flushHeaders();
        $this->putJson('/api/v1/auth/me', [
            'name' => 'Guest',
            'email' => 'guest@example.com',
        ])->assertUnauthorized();

        $this->withJwt($token)->putJson('/api/v1/auth/password', [
            'current_password' => 'wrong-password',
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertUnprocessable()->assertJsonValidationErrors(['current_password']);

        $this->withJwt($token)->putJson('/api/v1/auth/password', [
            'current_password' => 'password123',
            'password' => 'newpassword123',
            'password_confirmation' => 'mismatch123',
        ])->assertUnprocessable()->assertJsonValidationErrors(['password']);

        $this->withJwt($token)->putJson('/api/v1/auth/password', [
            'current_password' => 'password123',
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertOk()->assertJsonStructure(['message']);

        $this->freshRequest();
        $this->flushHeaders();

        $this->postJson('/api/v1/auth/login', [
            'email' => 'updated@example.com',
            'password' => 'password123',
        ])->assertUnauthorized();

        $this->postJson('/api/v1/auth/login', [
            'email' => 'updated@example.com',
            'password' => 'newpassword123',
        ])->assertOk()->assertJsonStructure(['data' => ['accessToken']]);
    }

    public function test_admin_routes_require_token_admin_role_and_allow_admins(): void
    {
        $this->seed();

        $userToken = $this->registerUser('Regular User', 'regular@example.com');
        $adminToken = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@bizlaunch.in',
            'password' => 'password',
        ])->assertOk()->json('data.accessToken');

        // Create one support request so /admin/support-requests/{id} has a record.
        $ticket = $this->postJson('/api/v1/support/requests', [
            'name' => 'Ticket Owner',
            'email' => 'ticket@example.com',
            'topic' => 'setup',
            'message' => 'Please help me register my company.',
        ])->assertCreated()->json('data.id');

        $adminRoutes = collect(Route::getRoutes()->getRoutes())
            ->filter(fn ($route) => str_starts_with($route->uri(), 'api/v1/admin'))
            ->values();

        $this->assertGreaterThan(20, $adminRoutes->count());

        foreach ($adminRoutes as $route) {
            foreach ($route->methods() as $method) {
                if ($method === 'HEAD') {
                    continue;
                }

                $uri = '/'.preg_replace('/\{[^}]+\}/', '1', $route->uri());

                $this->freshRequest();
                $this->flushHeaders();
                $this->json($method, $uri)->assertUnauthorized();

                $this->withJwt($userToken)->json($method, $uri)->assertForbidden();

                if ($method === 'GET') {
                    $resolvedUri = $uri;
                    if (str_contains($route->uri(), 'content/{resource}/{id}')) {
                        $resolvedUri = '/api/v1/admin/content/products/crm';
                    } elseif (str_contains($route->uri(), 'content/{resource}')) {
                        $resolvedUri = '/api/v1/admin/content/products';
                    } elseif (str_contains($route->uri(), 'support-requests/{id}')) {
                        $resolvedUri = '/api/v1/admin/support-requests/'.$ticket;
                    } elseif (str_contains($route->uri(), 'careers/jobs/{id}')) {
                        $resolvedUri = '/api/v1/admin/careers/jobs';
                    } elseif (str_contains($route->uri(), 'careers/applications/{id}')) {
                        $resolvedUri = '/api/v1/admin/careers/applications';
                    }

                    $this->withJwt($adminToken)->getJson($resolvedUri)->assertOk();
                }
            }
        }
    }

    public function test_user_cannot_access_another_users_bookings_documents_or_progress(): void
    {
        $this->seed();
        Storage::fake('local');

        $tokenA = $this->registerUser('User A', 'a@example.com');
        $tokenB = $this->registerUser('User B', 'b@example.com');

        $package = Package::query()->firstOrFail();

        $bookingId = $this->withJwt($tokenA)->postJson('/api/v1/bookings', [
            'package_id' => $package->id,
            'full_name' => 'User A',
            'email' => 'a@example.com',
            'phone' => '+91 98765 43210',
            'city' => 'Pune',
        ])->assertCreated()->json('data.id');

        $this->withJwt($tokenB)->getJson('/api/v1/bookings')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->withJwt($tokenB)->deleteJson('/api/v1/bookings/'.$bookingId)
            ->assertNotFound();

        $documentId = $this->withJwt($tokenA)->post('/api/v1/documents', [
            'file' => UploadedFile::fake()->create('private-a.txt', 10, 'text/plain'),
            'name' => 'Private notes A',
        ], ['Accept' => 'application/json'])->assertCreated()->json('data.id');

        foreach ([
            ['GET', '/api/v1/documents/'.$documentId],
            ['PUT', '/api/v1/documents/'.$documentId],
            ['GET', '/api/v1/documents/'.$documentId.'/download'],
            ['GET', '/api/v1/documents/'.$documentId.'/preview'],
            ['DELETE', '/api/v1/documents/'.$documentId],
        ] as [$method, $uri]) {
            $status = $this->withJwt($tokenB)->json($method, $uri)->status();
            $this->assertTrue(
                in_array($status, [403, 404], true),
                "User B got status {$status} on {$method} {$uri}.",
            );
        }

        $this->withJwt($tokenB)->getJson('/api/v1/documents')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $copyStatus = $this->withJwt($tokenB)->postJson('/api/v1/documents/'.$documentId.'/copy')->status();
        $this->assertTrue(in_array($copyStatus, [403, 404], true));

        // Progress is stored per user.
        $this->withJwt($tokenA)->putJson('/api/v1/roadmap/progress', [
            'done' => ['validate:m1'],
        ])->assertOk()->assertJsonPath('data.done', ['validate:m1']);

        $this->withJwt($tokenB)->getJson('/api/v1/roadmap/progress')
            ->assertOk()
            ->assertJsonPath('data.done', []);

        $this->withJwt($tokenB)->putJson('/api/v1/demo/progress', [
            'doneCount' => 7,
            'selectedId' => 'crm',
        ])->assertOk();

        $this->withJwt($tokenA)->getJson('/api/v1/demo/progress')
            ->assertOk()
            ->assertJsonPath('data.doneCount', 4);

        // Guests cannot reach any of these routes.
        $this->freshRequest();
        $this->flushHeaders();
        $this->getJson('/api/v1/bookings')->assertUnauthorized();
        $this->getJson('/api/v1/documents')->assertUnauthorized();
        $this->getJson('/api/v1/roadmap/progress')->assertUnauthorized();
        $this->getJson('/api/v1/demo/progress')->assertUnauthorized();
    }

    public function test_social_provider_redirect_and_unsupported_provider(): void
    {
        $this->getJson('/api/v1/auth/social/facebook/redirect')
            ->assertNotFound()
            ->assertJsonPath('message', 'Social provider not supported.');

        $this->getJson('/api/v1/auth/social/facebook/callback')
            ->assertNotFound()
            ->assertJsonPath('message', 'Social provider not supported.');

        config([
            'services.google.client_id' => 'test-client-id',
            'services.google.client_secret' => 'test-secret',
        ]);

        $redirect = Mockery::mock(RedirectResponse::class);
        $redirect->shouldReceive('getTargetUrl')->andReturn('https://accounts.google.com/o/oauth2/auth');

        $driver = Mockery::mock();
        $driver->shouldReceive('stateless')->andReturnSelf();
        $driver->shouldReceive('redirect')->andReturn($redirect);

        Socialite::shouldReceive('driver')->with('google')->andReturn($driver);

        $this->getJson('/api/v1/auth/social/google/redirect')
            ->assertOk()
            ->assertJsonPath('data.url', 'https://accounts.google.com/o/oauth2/auth');
    }

    public function test_error_responses_use_a_consistent_json_shape(): void
    {
        $token = $this->registerUser('Shape User', 'shape@example.com');

        $this->freshRequest();
        $this->flushHeaders();
        $this->getJson('/api/v1/auth/me')
            ->assertUnauthorized()
            ->assertJsonStructure(['message']);

        $this->withJwt($token)->getJson('/api/v1/admin/dashboard')
            ->assertForbidden()
            ->assertJsonStructure(['message']);

        $this->postJson('/api/v1/auth/register', [
            'name' => '',
            'email' => 'bad',
            'password' => 'short',
            'password_confirmation' => 'nope',
        ])->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['name', 'email', 'password']]);
    }
}
