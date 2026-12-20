<?php

namespace Tests\Feature;

use App\Modules\Auth\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
            ->assertJsonStructure([
                'data' => [
                    'accessToken',
                    'tokenType',
                    'expiresIn',
                    'user' => ['id', 'name', 'email'],
                ],
            ]);

        $token = $response->json('data.accessToken');

        $this->withJwt($token)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'anita@example.com');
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

        $login->assertOk()->assertJsonStructure(['data' => ['accessToken']]);
        $token = $login->json('data.accessToken');

        $refresh = $this->withJwt($token)->postJson('/api/v1/auth/refresh');
        $refresh->assertOk()->assertJsonStructure(['data' => ['accessToken']]);
        $newToken = $refresh->json('data.accessToken');
        $this->assertNotSame($token, $newToken);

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
        ])->assertUnauthorized();

        $this->freshRequest();
        $this->flushHeaders();

        $this->getJson('/api/v1/auth/me')->assertUnauthorized();
    }
}
