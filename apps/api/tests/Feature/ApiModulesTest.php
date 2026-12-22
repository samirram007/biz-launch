<?php

namespace Tests\Feature;

use App\Modules\Auth\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiModulesTest extends TestCase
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

    protected function withJwt(string $token): static
    {
        $this->freshRequest();

        return $this->withToken($token);
    }

    public function test_public_content_matches_frontend_modules(): void
    {
        $this->getJson('/api/v1/ideas')
            ->assertOk()
            ->assertJsonCount(15, 'data')
            ->assertJsonPath('meta.total', 15);

        $this->getJson('/api/v1/ideas/vision')
            ->assertOk()
            ->assertJsonPath('data.id', 'vision')
            ->assertJsonPath('data.next.id', 'business-models')
            ->assertJsonStructure(['data' => ['blocks', 'readingMinutes']]);

        $this->getJson('/api/v1/products')
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.total', 10);

        $this->getJson('/api/v1/products?category=management&q=crm')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', 'crm');

        $this->getJson('/api/v1/products/crm')
            ->assertOk()
            ->assertJsonPath('data.id', 'crm')
            ->assertJsonStructure([
                'data' => [
                    'requirements',
                    'deliverySteps',
                    'relatedBusinesses',
                    'otherProducts',
                ],
            ]);

        $this->getJson('/api/v1/businesses')
            ->assertOk()
            ->assertJsonCount(200, 'data')
            ->assertJsonPath('meta.total', 200)
            ->assertJsonPath('meta.lowRisk', 119)
            ->assertJsonPath('meta.startEarly', 74);

        $this->getJson('/api/v1/businesses?category=food&risk=low&effort=part-time&budget=starter&early=1')
            ->assertOk()
            ->assertJsonStructure(['data', 'meta' => ['total', 'filtered']]);

        $this->getJson('/api/v1/businesses/kirana-upi')
            ->assertOk()
            ->assertJsonPath('data.id', 'kirana-upi')
            ->assertJsonStructure([
                'data' => [
                    'playbook' => ['intro', 'licenses', 'setupSteps'],
                    'relatedProducts',
                    'relatedBusinesses',
                    'money',
                ],
            ]);

        $this->getJson('/api/v1/packages')
            ->assertOk()
            ->assertJsonCount(4, 'data');

        $this->getJson('/api/v1/packages/effort-modes')
            ->assertOk()
            ->assertJsonCount(3, 'data');

        $this->getJson('/api/v1/packages/plan-builder')
            ->assertOk()
            ->assertJsonCount(4, 'data.structures')
            ->assertJsonCount(4, 'data.investments')
            ->assertJsonCount(4, 'data.presets');

        $this->postJson('/api/v1/packages/recommend', [
            'hoursPerWeek' => 1,
            'launchDays' => 15,
            'budget' => 'high',
        ])->assertOk()
            ->assertJsonPath('data.mode.id', 'zero')
            ->assertJsonPath('data.totalFreeHours', 2);

        $this->getJson('/api/v1/how-we-work')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'promise',
                    'transparency',
                    'researchTracks',
                    'businessTypes',
                    'operationSteps',
                    'rhythms',
                    'benchmarks',
                ],
            ]);

        $this->getJson('/api/v1/roadmap')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('data.0.id', 'validate');

        $this->getJson('/api/v1/demo')
            ->assertOk()
            ->assertJsonPath('data.name', 'Little Stars Coaching Institute')
            ->assertJsonCount(8, 'data.steps');

        $this->getJson('/api/v1/answers')
            ->assertOk()
            ->assertJsonCount(13, 'data.faqs')
            ->assertJsonCount(4, 'data.communitySpaces')
            ->assertJsonCount(4, 'data.communityThreads')
            ->assertJsonCount(4, 'data.supportChannels');

        $this->getJson('/api/v1/faqs?category=takeover')
            ->assertOk()
            ->assertJsonCount(3, 'data');

        $this->getJson('/api/v1/support/channels')
            ->assertOk()
            ->assertJsonCount(4, 'data');
    }

    public function test_support_request_is_validated_and_persisted(): void
    {
        $this->postJson('/api/v1/support/requests', [
            'name' => 'Anita Sharma',
            'email' => 'anita@example.com',
            'topic' => 'setup',
            'message' => 'I want to register a private limited company for my coaching institute.',
        ])->assertCreated()
            ->assertJsonPath('data.status', 'new')
            ->assertJsonPath('message', 'Thanks — your question is noted.');

        $this->assertDatabaseHas('support_requests', [
            'email' => 'anita@example.com',
            'topic' => 'setup',
        ]);

        $this->postJson('/api/v1/support/requests', [
            'name' => 'A',
            'email' => 'not-an-email',
            'topic' => 'unknown',
            'message' => 'short',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'topic', 'message']);
    }

    public function test_authenticated_user_can_sync_roadmap_and_demo_progress(): void
    {
        $user = User::factory()->create();
        $token = auth('api')->login($user);
        $this->freshRequest();

        $this->withJwt($token)->getJson('/api/v1/roadmap/progress')
            ->assertOk()
            ->assertJsonPath('data.done', []);

        $this->withJwt($token)->putJson('/api/v1/roadmap/progress', [
            'done' => ['validate:m1', 'validate:m2', 'not-a-real-key'],
        ])->assertOk()
            ->assertJsonPath('data.done', ['validate:m1', 'validate:m2']);

        $this->withJwt($token)->getJson('/api/v1/roadmap/progress')
            ->assertOk()
            ->assertJsonPath('data.done', ['validate:m1', 'validate:m2']);

        $this->withJwt($token)->getJson('/api/v1/demo/progress')
            ->assertOk()
            ->assertJsonPath('data.doneCount', 4)
            ->assertJsonPath('data.selectedId', 'brand-website');

        $this->withJwt($token)->putJson('/api/v1/demo/progress', [
            'doneCount' => 5,
            'selectedId' => 'crm',
            'checked' => ['idea-to-structure:0', 'bogus:1'],
        ])->assertOk()
            ->assertJsonPath('data.doneCount', 5)
            ->assertJsonPath('data.selectedId', 'crm')
            ->assertJsonPath('data.checked', ['idea-to-structure:0']);

        $this->freshRequest();
        $this->flushHeaders();
        $this->getJson('/api/v1/roadmap/progress')->assertUnauthorized();
        $this->getJson('/api/v1/demo/progress')->assertUnauthorized();
    }

    public function test_public_content_validates_filters_and_returns_404_for_unknown_records(): void
    {
        $this->getJson('/api/v1/products?category=unknown')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['category']);

        $this->getJson('/api/v1/ideas?category=unknown')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['category']);

        $this->getJson('/api/v1/businesses?category=unknown&risk=extreme')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['category', 'risk']);

        $this->postJson('/api/v1/packages/recommend', [
            'hoursPerWeek' => 0,
            'launchDays' => 7,
            'budget' => 'unlimited',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['hours_per_week', 'launch_days', 'budget']);

        $this->getJson('/api/v1/ideas/not-a-section')->assertNotFound();
        $this->getJson('/api/v1/products/not-a-product')->assertNotFound();
        $this->getJson('/api/v1/businesses/not-a-business')->assertNotFound();
    }

    public function test_search_returns_grouped_results(): void
    {
        $response = $this->getJson('/api/v1/search?q=registration')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'query',
                    'total',
                    'groups' => [['key', 'label', 'type', 'items']],
                ],
            ]);

        $this->assertGreaterThan(0, (int) $response->json('data.total'));

        $this->getJson('/api/v1/search?q=zzzznotfoundzzzz')
            ->assertOk()
            ->assertJsonPath('data.total', 0);
    }

    public function test_support_requests_are_rate_limited(): void
    {
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/v1/support/requests', [
                'name' => 'Rate User '.$attempt,
                'email' => 'rate'.$attempt.'@example.com',
                'topic' => 'setup',
                'message' => 'Please help me register my company.',
            ])->assertCreated();
        }

        $this->postJson('/api/v1/support/requests', [
            'name' => 'Rate User 6',
            'email' => 'rate6@example.com',
            'topic' => 'setup',
            'message' => 'One request too many.',
        ])->assertStatus(429)->assertJsonStructure(['message']);
    }
}
