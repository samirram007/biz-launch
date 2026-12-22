<?php

namespace Tests\Feature;

use App\Modules\Auth\Models\User;
use App\Modules\Business\Models\Business;
use App\Modules\Catalog\Models\Product;
use App\Modules\Documents\Models\Document;
use App\Modules\Package\Models\Package;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Socialite\Contracts\User as SocialUser;
use Laravel\Socialite\Facades\Socialite;
use Mockery;
use Tests\TestCase;

class CommunityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        Storage::fake('local');
    }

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

    protected function adminToken(): string
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@bizlaunch.in',
            'password' => 'password',
        ])->assertOk();

        return (string) $response->json('data.accessToken');
    }

    public function test_social_login_creates_user_and_returns_working_token(): void
    {
        config([
            'services.google.client_id' => 'test-client-id',
            'services.google.client_secret' => 'test-secret',
        ]);

        $socialUser = Mockery::mock(SocialUser::class);
        $socialUser->shouldReceive('getId')->andReturn('google-123');
        $socialUser->shouldReceive('getName')->andReturn('Social User');
        $socialUser->shouldReceive('getEmail')->andReturn('social@example.com');
        $socialUser->shouldReceive('getAvatar')->andReturn('https://example.com/avatar.png');

        $driver = Mockery::mock();
        $driver->shouldReceive('stateless')->andReturnSelf();
        $driver->shouldReceive('user')->andReturn($socialUser);

        Socialite::shouldReceive('driver')->with('google')->andReturn($driver);

        $response = $this->get('/api/v1/auth/social/google/callback');
        $response->assertRedirect();

        $location = (string) $response->headers->get('Location');
        $this->assertStringContainsString('/auth/callback?token=', $location);
        parse_str((string) parse_url($location, PHP_URL_QUERY), $query);
        $token = (string) ($query['token'] ?? '');
        $this->assertNotSame('', $token);

        $this->assertDatabaseHas('users', ['email' => 'social@example.com']);
        $this->assertDatabaseHas('social_accounts', [
            'provider' => 'google',
            'provider_id' => 'google-123',
        ]);

        $this->withJwt($token)->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'social@example.com');

        // A second login reuses the same user.
        $this->freshRequest();
        $this->get('/api/v1/auth/social/google/callback')->assertRedirect();
        $this->assertSame(1, User::query()->where('email', 'social@example.com')->count());

        config(['services.github.client_id' => null, 'services.github.client_secret' => null]);
        $this->freshRequest();
        $this->getJson('/api/v1/auth/social/github/redirect')->assertStatus(503);
    }

    public function test_user_can_book_a_package_and_admin_can_manage_it(): void
    {
        $userToken = $this->registerUser('Buyer One', 'buyer@example.com');
        $package = Package::query()->firstOrFail();

        $booking = $this->withJwt($userToken)->postJson('/api/v1/bookings', [
            'package_id' => $package->id,
            'full_name' => 'Buyer One',
            'email' => 'buyer@example.com',
            'phone' => '+91 98765 43210',
            'business_name' => 'One Foods',
            'city' => 'Pune',
            'notes' => 'Need help with registration.',
        ])->assertCreated();

        $booking->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.packageId', $package->id);

        $bookingId = $booking->json('data.id');

        $this->withJwt($userToken)->getJson('/api/v1/bookings')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $otherToken = $this->registerUser('Other User', 'other@example.com');
        $this->withJwt($otherToken)->deleteJson('/api/v1/bookings/'.$bookingId)
            ->assertNotFound();

        $this->withJwt($userToken)->postJson('/api/v1/bookings', [
            'package_id' => 'missing-package',
            'full_name' => 'Buyer One',
            'email' => 'buyer@example.com',
            'phone' => '123',
            'city' => 'Pune',
        ])->assertUnprocessable();

        $admin = $this->adminToken();
        $this->withJwt($admin)->getJson('/api/v1/admin/bookings')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->withJwt($admin)->patchJson('/api/v1/admin/bookings/'.$bookingId, [
            'status' => 'confirmed',
        ])->assertOk()->assertJsonPath('data.status', 'confirmed');

        $this->withJwt($userToken)->deleteJson('/api/v1/bookings/'.$bookingId)
            ->assertUnprocessable();

        $this->withJwt($admin)->deleteJson('/api/v1/admin/bookings/'.$bookingId)
            ->assertOk();
        $this->assertDatabaseMissing('package_bookings', ['id' => $bookingId]);
    }

    public function test_testimonials_comments_and_moderation(): void
    {
        $userToken = $this->registerUser('Reviewer', 'reviewer@example.com');
        $admin = $this->adminToken();

        $this->withJwt($userToken)->postJson('/api/v1/testimonials', [
            'rating' => 5,
            'title' => 'Great support',
            'body' => 'The team handled our registration and GST smoothly.',
        ])->assertCreated()->assertJsonPath('data.status', 'pending');

        $this->freshRequest();
        $this->getJson('/api/v1/testimonials')->assertOk()->assertJsonCount(0, 'data');

        $this->withJwt($admin)->getJson('/api/v1/admin/testimonials')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $testimonialId = (int) $this->withJwt($admin)->getJson('/api/v1/admin/testimonials')->json('data.0.id');
        $this->withJwt($admin)->patchJson('/api/v1/admin/testimonials/'.$testimonialId, [
            'status' => 'approved',
        ])->assertOk()->assertJsonPath('data.status', 'approved');

        $this->freshRequest();
        $this->getJson('/api/v1/testimonials')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.authorName', 'Reviewer');

        $this->withJwt($userToken)->postJson('/api/v1/testimonials', [
            'rating' => 7,
            'body' => 'Too high rating value.',
        ])->assertUnprocessable();

        // Comments on a business.
        $business = Business::query()->firstOrFail();
        $comment = $this->withJwt($userToken)->postJson('/api/v1/comments', [
            'target_type' => 'business',
            'target_id' => $business->id,
            'body' => 'This looks practical for a small town.',
        ])->assertCreated();
        $commentId = $comment->json('data.id');

        $this->freshRequest();
        $this->getJson('/api/v1/comments?target_type=business&target_id='.$business->id)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.authorName', 'Reviewer');

        $this->withJwt($userToken)->postJson('/api/v1/comments', [
            'target_type' => 'business',
            'target_id' => 'missing-business',
            'body' => 'Should fail validation.',
        ])->assertUnprocessable();

        $this->withJwt($admin)->getJson('/api/v1/admin/comments')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->withJwt($admin)->deleteJson('/api/v1/admin/comments/'.$commentId)
            ->assertOk();
        $this->assertDatabaseMissing('comments', ['id' => $commentId]);
    }

    public function test_community_writes_require_login_and_mine_returns_own_testimonials(): void
    {
        $userToken = $this->registerUser('Mine User', 'mine@example.com');
        $otherToken = $this->registerUser('Other Mine User', 'other-mine@example.com');
        $business = Business::query()->firstOrFail();

        // Guests cannot post anything in the community.
        $this->freshRequest();
        $this->flushHeaders();
        $this->postJson('/api/v1/testimonials', [
            'rating' => 5,
            'body' => 'A guest testimonial body that must be rejected.',
        ])->assertUnauthorized();
        $this->postJson('/api/v1/comments', [
            'target_type' => 'business',
            'target_id' => $business->id,
            'body' => 'A guest comment that must be rejected.',
        ])->assertUnauthorized();
        $this->post('/api/v1/community/documents', [
            'file' => UploadedFile::fake()->create('guest-guide.pdf', 10, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertUnauthorized();
        $this->getJson('/api/v1/testimonials/mine')->assertUnauthorized();

        $this->withJwt($userToken)->postJson('/api/v1/testimonials', [
            'rating' => 4,
            'title' => 'Mine',
            'body' => 'My own testimonial body for the account page.',
        ])->assertCreated();
        $this->withJwt($otherToken)->postJson('/api/v1/testimonials', [
            'rating' => 3,
            'title' => 'Other',
            'body' => 'Another testimonial body for the account page.',
        ])->assertCreated();

        $this->withJwt($userToken)->getJson('/api/v1/testimonials/mine')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Mine');

        $this->withJwt($otherToken)->getJson('/api/v1/testimonials/mine')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Other');
    }

    public function test_community_documents_and_search(): void
    {
        $userToken = $this->registerUser('Sharer', 'sharer@example.com');
        $otherToken = $this->registerUser('Other Sharer', 'other-sharer@example.com');

        $this->withJwt($userToken)->post('/api/v1/community/documents', [
            'file' => UploadedFile::fake()->create('zxqguide.pdf', 80, 'application/pdf'),
            'name' => 'zxqguide community handbook',
            'description' => 'Useful supplier checklist for new owners.',
        ], ['Accept' => 'application/json'])->assertCreated()
            ->assertJsonPath('data.name', 'zxqguide community handbook');

        $communityDocument = Document::query()->where('name', 'zxqguide community handbook')->firstOrFail();
        Storage::disk('local')->assertExists($communityDocument->path);
        $this->assertTrue($communityDocument->is_community);

        $this->freshRequest();
        $this->getJson('/api/v1/community/documents')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.ownerName', 'Sharer');

        $this->get('/api/v1/community/documents/'.$communityDocument->id.'/preview')->assertOk();
        $this->get('/api/v1/community/documents/'.$communityDocument->id.'/download')->assertOk();

        // Upload a private document, then share it to the community.
        $private = $this->withJwt($userToken)->post('/api/v1/documents', [
            'file' => UploadedFile::fake()->create('private-notes.txt', 10, 'text/plain'),
            'name' => 'Private notes',
        ], ['Accept' => 'application/json'])->assertCreated();
        $privateId = $private->json('data.id');
        $private->assertJsonPath('data.isCommunity', false);

        $this->withJwt($otherToken)->postJson('/api/v1/documents/'.$privateId.'/community')
            ->assertForbidden();

        $this->withJwt($userToken)->postJson('/api/v1/documents/'.$privateId.'/community')
            ->assertOk()
            ->assertJsonPath('data.isCommunity', true);

        $this->freshRequest();
        $this->getJson('/api/v1/community/documents')->assertOk()->assertJsonCount(2, 'data');

        $this->withJwt($userToken)->deleteJson('/api/v1/documents/'.$privateId.'/community')
            ->assertOk()
            ->assertJsonPath('data.isCommunity', false);

        $this->freshRequest();
        $this->getJson('/api/v1/community/documents')->assertOk()->assertJsonCount(1, 'data');

        // Comprehensive search across content and community documents.
        $this->getJson('/api/v1/search?q=zxqguide')
            ->assertOk()
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.groups.0.type', 'document');

        $product = Product::query()->firstOrFail();
        $search = $this->getJson('/api/v1/search?q='.urlencode((string) $product->name))->assertOk();
        $this->assertGreaterThan(0, (int) $search->json('data.total'));
        $types = collect($search->json('data.groups'))->pluck('type')->all();
        $this->assertContains('product', $types);

        $this->getJson('/api/v1/search?q=')->assertOk()->assertJsonPath('data.total', 0);
    }
}
