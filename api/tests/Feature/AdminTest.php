<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    protected function freshRequest(): void
    {
        $this->app['auth']->forgetGuards();
        $this->app->forgetInstance('tymon.jwt');
        $this->app->forgetInstance('tymon.jwt.auth');
    }

    protected function tokenFor(string $email): string
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'password',
        ])->assertOk();

        return (string) $response->json('data.accessToken');
    }

    protected function withJwt(string $token): static
    {
        $this->freshRequest();

        return $this->withToken($token);
    }

    public function test_admin_routes_require_admin_role(): void
    {
        $userToken = $this->tokenFor('demo@bizlaunch.in');
        $this->withJwt($userToken)
            ->getJson('/api/v1/admin/dashboard')
            ->assertForbidden();

        $adminToken = $this->tokenFor('admin@bizlaunch.in');
        $this->withJwt($adminToken)
            ->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.products', 10)
            ->assertJsonPath('data.businesses', 200);
    }

    public function test_admin_can_manage_products_and_cache_flushes(): void
    {
        $token = $this->tokenFor('admin@bizlaunch.in');

        $this->withJwt($token)->postJson('/api/v1/admin/content/products', [
            'id' => 'test-service',
            'name' => 'Test Service',
            'category' => 'setup',
            'emoji' => '🧪',
            'price' => '₹999',
            'delivery' => '2 days',
            'image' => '/images/products/product-setup.jpg',
            'tagline' => 'A test service.',
            'includes' => ['Item one'],
            'rating' => 4.5,
            'reviews' => 2,
            'seller' => 'BizLaunch Core Team',
        ])->assertCreated()->assertJsonPath('data.id', 'test-service');

        $this->freshRequest();
        $this->getJson('/api/v1/products/test-service')
            ->assertOk()
            ->assertJsonPath('data.name', 'Test Service');

        $this->withJwt($token)->putJson('/api/v1/admin/content/products/test-service', [
            'name' => 'Updated Service',
        ])->assertOk()->assertJsonPath('data.name', 'Updated Service');

        $this->freshRequest();
        $this->getJson('/api/v1/products/test-service')
            ->assertOk()
            ->assertJsonPath('data.name', 'Updated Service');

        $this->withJwt($token)->deleteJson('/api/v1/admin/content/products/test-service')
            ->assertOk();

        $this->freshRequest();
        $this->getJson('/api/v1/products/test-service')->assertNotFound();

        $this->withJwt($token)->postJson('/api/v1/admin/cache/flush')
            ->assertOk()
            ->assertJsonPath('message', 'File cache cleared.');
    }

    public function test_admin_can_manage_business_ideas_roadmap_and_support(): void
    {
        $token = $this->tokenFor('admin@bizlaunch.in');

        $this->withJwt($token)->putJson('/api/v1/admin/content/businesses/kirana-upi', [
            'name' => 'Kirana + UPI Store Updated',
            'product_ids' => ['proprietorship', 'gst'],
        ])->assertOk()
            ->assertJsonPath('data.name', 'Kirana + UPI Store Updated')
            ->assertJsonPath('data.category_label', 'Local retail & services');

        $this->withJwt($token)->putJson('/api/v1/admin/content/ideas/vision', [
            'title' => 'Vision Updated',
        ])->assertOk()->assertJsonPath('data.title', 'Vision Updated');

        $this->withJwt($token)->postJson('/api/v1/admin/roadmap/phases', [
            'id' => 'test-phase',
            'period' => '2028',
            'title' => 'Test Phase',
            'emoji' => '🧪',
            'summary' => 'Test summary.',
            'focus' => ['Focus one'],
            'kpis' => ['KPI one'],
            'milestones' => [
                ['milestone_key' => 'm1', 'label' => 'Milestone one'],
            ],
        ])->assertCreated()->assertJsonCount(1, 'data.milestones');

        $this->freshRequest();
        $this->getJson('/api/v1/roadmap')
            ->assertOk()
            ->assertJsonFragment(['id' => 'test-phase']);

        $this->withJwt($token)->postJson('/api/v1/support/requests', [
            'name' => 'Test Owner',
            'email' => 'owner@example.com',
            'topic' => 'setup',
            'message' => 'Please help me with registration.',
        ])->assertCreated();

        $requests = $this->withJwt($token)->getJson('/api/v1/admin/support-requests')->assertOk();
        $ticketId = $requests->json('data.0.id');

        $this->withJwt($token)->patchJson('/api/v1/admin/support-requests/'.$ticketId, [
            'status' => 'resolved',
        ])->assertOk()->assertJsonPath('data.status', 'resolved');

        $this->withJwt($token)->putJson('/api/v1/admin/demo', [
            'name' => 'Demo Updated',
            'owner' => 'Owner',
            'consultant' => 'Consultant',
            'package' => 'Package',
            'promise' => 'Promise',
            'launch_by' => 'Day 21',
            'initial_done' => 4,
            'steps' => [],
            'documents' => [],
            'messages' => [],
        ])->assertOk()->assertJsonPath('data.name', 'Demo Updated');
    }
}
