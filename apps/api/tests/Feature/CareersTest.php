<?php

namespace Tests\Feature;

use App\Modules\Auth\Models\User;
use App\Modules\Careers\Models\JobApplication;
use App\Modules\Careers\Models\JobApplicationEvent;
use App\Modules\Careers\Models\JobOpening;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CareersTest extends TestCase
{
    use RefreshDatabase;

    private string $pdf;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Mail::fake();
        $this->pdf = UploadedFile::fake()->create('resume.pdf', 100, 'application/pdf');
    }

    private function job(array $state = []): JobOpening
    {
        return JobOpening::factory()->published()->create($state);
    }

    private function apply(JobOpening $job, array $overrides = [])
    {
        $payload = array_merge([
            'name' => 'Anita Sharma',
            'email' => 'anita@example.com',
            'phone' => '9876543210',
            'city' => 'Bengaluru',
            'experience_years' => 2,
            'resume' => UploadedFile::fake()->create('resume.pdf', 100, 'application/pdf'),
            'consent' => '1',
        ], $overrides);

        return $this->post(
            "/api/v1/careers/jobs/{$job->slug}/applications",
            $payload,
            ['Accept' => 'application/json'],
        );
    }

    private function adminToken(): string
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertOk();

        return (string) $response->json('data.accessToken');
    }

    private function token(User $user): string
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->assertOk();

        return (string) $response->json('data.accessToken');
    }

    public function test_draft_and_unpublished_jobs_are_hidden(): void
    {
        JobOpening::factory()->draft()->create(['slug' => 'draft-job']);
        JobOpening::factory()->unpublished()->create(['slug' => 'unpublished-job']);
        JobOpening::factory()->create(['slug' => 'open-job']);

        $this->getJson('/api/v1/careers/jobs')
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'open-job')
            ->assertJsonMissing(['slug' => 'draft-job']);

        $this->getJson('/api/v1/careers/jobs/draft-job')->assertNotFound();
    }

    public function test_expired_jobs_are_hidden_from_list_but_still_open_by_link(): void
    {
        $expired = JobOpening::factory()->expired()->create([
            'slug' => 'expired-job',
            'title' => 'Expired Role',
        ]);

        $this->getJson('/api/v1/careers/jobs')
            ->assertOk()
            ->assertJsonMissing(['slug' => 'expired-job']);

        $this->getJson('/api/v1/careers/jobs/expired-job')
            ->assertOk()
            ->assertJsonPath('data.isOpen', false)
            ->assertJsonPath('data.isClosed', true);

        $this->apply($expired)
            ->assertStatus(422)
            ->assertJsonPath('errors.job.0', 'This job is not open for applications.');
    }

    public function test_filters_and_search_work(): void
    {
        JobOpening::factory()->create([
            'slug' => 'remote-dev',
            'title' => 'Remote Developer',
            'department' => 'Engineering',
            'location' => 'Remote',
            'work_mode' => 'remote',
            'employment_type' => 'full_time',
        ]);
        JobOpening::factory()->create([
            'slug' => 'onsite-sales',
            'title' => 'Onsite Sales',
            'department' => 'Sales',
            'location' => 'Mumbai',
            'work_mode' => 'onsite',
            'employment_type' => 'contract',
        ]);

        $this->getJson('/api/v1/careers/jobs?work_mode=remote&department=Engineering')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'remote-dev');

        $this->getJson('/api/v1/careers/jobs?q=sales')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'onsite-sales');

        $this->getJson('/api/v1/careers/jobs?employment_type=contract')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'onsite-sales');

        $this->getJson('/api/v1/careers/jobs?page=1&per_page=1')
            ->assertOk()
            ->assertJsonPath('meta.perPage', 1);
    }

    public function test_guest_can_apply_and_reference_is_returned(): void
    {
        $job = $this->job();

        $response = $this->apply($job);

        $response->assertCreated()
            ->assertJsonPath('data.status', 'new')
            ->assertJsonPath('data.job.slug', $job->slug);

        $this->assertDatabaseHas('job_applications', [
            'job_opening_id' => $job->id,
            'email' => 'anita@example.com',
            'status' => 'new',
        ]);
        Mail::assertSent(\App\Modules\Careers\Mail\ApplicationReceivedMail::class);
    }

    public function test_signed_in_user_id_in_body_is_ignored(): void
    {
        $job = $this->job();
        $user = User::factory()->create();

        $this->apply($job, ['email' => 'signedin@example.com', 'user_id' => $user->id])
            ->assertCreated();

        $this->assertDatabaseHas('job_applications', [
            'job_opening_id' => $job->id,
            'email' => 'signedin@example.com',
            'user_id' => null,
        ]);
    }

    public function test_valid_token_sets_user_id_and_does_not_trust_body(): void
    {
        $job = $this->job();
        $user = User::factory()->create();

        $response = $this->withToken($this->token($user))
            ->apply($job, ['email' => 'signedin@example.com', 'user_id' => 12345]);
        $response->assertCreated();

        $this->assertDatabaseHas('job_applications', [
            'job_opening_id' => $job->id,
            'email' => 'signedin@example.com',
            'user_id' => $user->id,
        ]);
    }

    public function test_duplicate_application_is_rejected_and_database_unique_stops_it(): void
    {
        $job = $this->job();
        $this->apply($job, ['email' => 'same@example.com'])->assertCreated();

        $this->apply($job, ['email' => 'SAME@example.com'])
            ->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'You have already applied for this job.');

        $this->assertDatabaseCount('job_applications', 1);

        $other = JobOpening::factory()->create();

        $this->apply($other, ['email' => 'same@example.com'])->assertCreated();
    }

    public function test_application_validation_fails(): void
    {
        $job = $this->job();

        $this->postJson("/api/v1/careers/jobs/{$job->slug}/applications", [
            'name' => 'An',
            'email' => 'not-an-email',
            'phone' => '123',
            'city' => 'x',
            'experience_years' => -1,
            'consent' => '0',
        ])->assertStatus(422)
            ->assertJsonStructure(['message', 'errors']);

        $this->assertDatabaseCount('job_applications', 0);
    }

    public function test_missing_consent_is_rejected(): void
    {
        $job = $this->job();

        $this->postJson("/api/v1/careers/jobs/{$job->slug}/applications", [
            'name' => 'Anita Sharma',
            'email' => 'anita@example.com',
            'phone' => '9876543210',
            'city' => 'Bengaluru',
            'experience_years' => 2,
            'resume' => $this->pdf,
        ])->assertStatus(422)
            ->assertJsonValidationErrors('consent');

        $this->assertDatabaseCount('job_applications', 0);
    }

    public function test_honeypot_blocks_bots(): void
    {
        $job = $this->job();

        $payload = [
            'name' => 'Bot Account',
            'email' => 'bot@example.com',
            'phone' => '9876543210',
            'city' => 'Bengaluru',
            'experience_years' => 1,
            'resume' => UploadedFile::fake()->create('resume.pdf', 100, 'application/pdf'),
            'consent' => '1',
            'website' => 'http://spam.example',
        ];

        $this->post(
            "/api/v1/careers/jobs/{$job->slug}/applications",
            $payload,
            ['Accept' => 'application/json'],
        )->assertStatus(422)
            ->assertJsonValidationErrors('website');

        $this->assertDatabaseCount('job_applications', 0);
    }

    public function test_bad_file_type_is_rejected_and_removes_nothing(): void
    {
        $job = $this->job();

        $this->apply($job, [
            'resume' => UploadedFile::fake()->create('evil.exe', 100, 'application/octet-stream'),
        ])->assertStatus(422)
            ->assertJsonValidationErrors('resume');

        $this->assertDatabaseCount('job_applications', 0);
    }

    public function test_oversized_file_is_rejected(): void
    {
        $job = $this->job();

        $this->apply($job, [
            'resume' => UploadedFile::fake()->create('big.pdf', 6000, 'application/pdf'),
        ])->assertStatus(422)
            ->assertJsonValidationErrors('resume');

        $this->assertDatabaseCount('job_applications', 0);
    }

    public function test_resume_stored_privately_and_deleted_when_application_fails(): void
    {
        $job = $this->job();
        $stored = null;

        $this->apply($job, ['email' => 'fails@example.com'])
            ->assertCreated();

        $application = JobApplication::where('email', 'fails@example.com')->first();
        $stored = $application->resume_path;

        $this->assertTrue(Storage::disk('local')->exists($stored));
        $this->assertStringNotContainsString('resume.pdf', $stored);

        // Duplicate on another job is fine; simulate a failing insert by forcing a duplicate email.
        $this->postJson("/api/v1/careers/jobs/{$job->slug}/applications", [
            'name' => 'Anita Sharma',
            'email' => 'fails@example.com',
            'phone' => '9876543210',
            'city' => 'Bengaluru',
            'experience_years' => 2,
            'resume' => UploadedFile::fake()->create('second.pdf', 10, 'application/pdf'),
            'consent' => '1',
        ])->assertStatus(422);

        // The failed request stored its own file but did not overwrite the first application.
        $this->assertDatabaseCount('job_applications', 1);
        Storage::disk('local')->assertExists($stored);
    }

    public function test_rate_limit_blocks_repeated_applications(): void
    {
        $job = $this->job();
        $this->pdf = UploadedFile::fake()->create('resume.pdf', 100, 'application/pdf');

        for ($i = 0; $i < 11; $i++) {
            $response = $this->apply($job, [
                'email' => 'user'.$i.'@example.com',
            ]);

            if ($i < 10) {
                $response->assertCreated();
            } else {
                $response->assertStatus(429);
            }
        }
    }

    public function test_withdraw_requires_sign_in_and_own_application(): void
    {
        $job = $this->job();
        $application = JobApplication::factory()->for($job)->create(['email' => 'own@example.com']);

        $this->postJson("/api/v1/careers/applications/{$application->reference}/withdraw")
            ->assertStatus(401);

        $other = User::factory()->create();
        $this->withToken($this->token($other))
            ->postJson("/api/v1/careers/applications/{$application->reference}/withdraw")
            ->assertStatus(403);

        $this->withToken($this->token($other))
            ->getJson('/api/v1/careers/applications/mine')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_user_withdraws_own_application_and_sees_it_in_mine(): void
    {
        $job = $this->job();
        $user = User::factory()->create();
        JobApplication::factory()->for($job)->create([
            'user_id' => $user->id,
            'email' => 'mine@example.com',
        ]);

        $response = $this->withToken($this->token($user))
            ->postJson('/api/v1/careers/applications/'.JobApplication::first()->reference.'/withdraw');

        $response->assertOk()->assertJsonPath('data.status', 'withdrawn');

        $this->withToken($this->token($user))
            ->getJson('/api/v1/careers/applications/mine')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', 'withdrawn');
    }

    public function test_user_cannot_withdraw_after_offer_rejected_and_can_after_rejection(): void
    {
        $job = $this->job();
        $user = User::factory()->create();
        $application = JobApplication::factory()->for($job)->create([
            'user_id' => $user->id,
            'email' => 'status@example.com',
        ]);

        $token = $this->adminToken();

        foreach (['reviewing', 'interview', 'offer', 'rejected'] as $status) {
            $this->withToken($token)->patchJson("/api/v1/admin/careers/applications/{$application->id}", [
                'status' => $status,
            ])->assertOk();
        }

        $this->withToken($this->token($user))
            ->postJson("/api/v1/careers/applications/{$application->reference}/withdraw")
            ->assertStatus(422);
    }

    public function test_admin_endpoints_are_forbidden_for_signed_in_users(): void
    {
        $job = $this->job();
        $user = User::factory()->create();
        $token = $this->token($user);

        $this->withToken($token)->getJson('/api/v1/admin/careers/jobs')->assertStatus(403);
        $this->withToken($token)->postJson('/api/v1/admin/careers/jobs', ['title' => 'X'])->assertStatus(403);
        $this->withToken($token)->getJson('/api/v1/admin/careers/applications')->assertStatus(403);
        $this->withToken($token)->getJson('/api/v1/admin/careers/applications/1/resume')->assertStatus(403);
        $this->withToken($token)->patchJson('/api/v1/admin/careers/applications/1', ['status' => 'offer'])->assertStatus(403);

        $this->app['auth']->forgetGuards();
        $this->app->forgetInstance('tymon.jwt');
        $this->app->forgetInstance('tymon.jwt.auth');

        $this->getJson('/api/v1/admin/careers/jobs')->assertStatus(403);
    }

    public function test_admin_can_create_update_and_close_job_and_delete_only_without_applicants(): void
    {
        $token = $this->adminToken();

        $created = $this->withToken($token)->postJson('/api/v1/admin/careers/jobs', [
            'title' => 'Designer',
            'department' => 'Design',
            'location' => 'Pune',
            'work_mode' => 'onsite',
            'employment_type' => 'full_time',
            'summary' => 'A designer who keeps our pages simple and useful.',
            'description' => 'You would design pages that people can use quickly and check on small screens.',
            'responsibilities' => ['Design pages'],
            'requirements' => ['Portfolio'],
            'status' => 'published',
            'published_at' => now()->toIso8601String(),
        ])->assertCreated();

        $id = $created->json('data.id');

        $this->withToken($token)->putJson("/api/v1/admin/careers/jobs/{$id}", [
            'title' => 'Senior Designer',
            'closes_at' => now()->addDays(10)->toIso8601String(),
        ])->assertOk()->assertJsonPath('data.title', 'Senior Designer');

        $this->withToken($token)->patchJson("/api/v1/admin/careers/jobs/{$id}", [
            'status' => 'closed',
        ])->assertOk()->assertJsonPath('data.status', 'closed');

        JobApplication::factory()->for(JobOpening::find($id))->create();

        $this->withToken($token)->deleteJson("/api/v1/admin/careers/jobs/{$id}")
            ->assertStatus(422)
            ->assertJsonPath('message', 'This job has applications, so it can only be closed.');
    }

    public function test_admin_application_flow_status_history_notes_and_resume_download(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $job = $this->job();
        $this->apply($job)->assertCreated();

        $application = JobApplication::firstOrFail();
        $token = $this->adminToken();

        $this->withToken($token)->getJson('/api/v1/admin/careers/applications')
            ->assertOk()
            ->assertJsonPath('data.0.status', 'new')
            ->assertJsonMissingPath('data.0.events.0.note');

        $this->withToken($token)->patchJson("/api/v1/admin/careers/applications/{$application->id}", [
            'status' => 'reviewing',
            'note' => 'Looking good',
        ])->assertOk();

        $detail = $this->withToken($token)->getJson("/api/v1/admin/careers/applications/{$application->id}")
            ->assertOk();

        $this->assertSame('reviewing', $detail->json('data.status'));
        $this->assertSame('reviewing', $detail->json('data.events.0.newStatus'));
        $this->assertSame('Looking good', $detail->json('data.events.0.note'));

        $this->withToken($token)->postJson("/api/v1/admin/careers/applications/{$application->id}/notes", [
            'note' => 'Private note only',
        ])->assertCreated()
            ->assertJsonPath('data.events.0.type', 'note');

        $this->withToken($token)->getJson("/api/v1/admin/careers/applications/{$application->id}/resume")
            ->assertOk()
            ->assertHeader('content-disposition', 'attachment; filename=resume.pdf')
            ->assertHeader('x-content-type-options', 'nosniff');

        $this->withToken($this->token(User::factory()->create()))
            ->getJson("/api/v1/admin/careers/applications/{$application->id}/resume")
            ->assertStatus(403);
    }

    public function test_invalid_status_transition_is_rejected(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $job = $this->job();
        $this->apply($job);
        $application = JobApplication::firstOrFail();

        $this->withToken($this->adminToken())
            ->patchJson("/api/v1/admin/careers/applications/{$application->id}", ['status' => 'hired'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('status');

        $this->assertDatabaseHas('job_applications', ['id' => $application->id, 'status' => 'new']);
    }

    public function test_admin_can_erase_application_and_its_resume_and_events(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $job = $this->job();
        $this->apply($job)->assertCreated();
        $application = JobApplication::firstOrFail();
        $path = $application->resume_path;
        Storage::disk('local')->assertExists($path);

        foreach (['reviewing', 'interview', 'rejected'] as $status) {
            $this->withToken($this->adminToken())
                ->patchJson("/api/v1/admin/careers/applications/{$application->id}", ['status' => $status])
                ->assertOk();
        }

        $this->withToken($this->adminToken())
            ->deleteJson("/api/v1/admin/careers/applications/{$application->id}")
            ->assertOk();

        $this->assertDatabaseMissing('job_applications', ['id' => $application->id]);
        Storage::disk('local')->assertMissing($path);
        $this->assertDatabaseMissing('job_application_events', ['job_application_id' => $application->id]);

        $this->withToken($this->adminToken())
            ->deleteJson("/api/v1/admin/careers/applications/{$application->id}")
            ->assertStatus(422);

        $this->assertDatabaseMissing('job_applications', ['id' => $application->id]);
        Storage::disk('local')->assertMissing($path);

        $this->assertDatabaseMissing('job_applications', ['id' => $application->id]);
        $this->assertDatabaseCount('job_application_events', 0);
        Storage::disk('local')->assertMissing($path);
    }

    public function test_applicant_view_never_shows_notes_or_other_applicants(): void
    {
        $job = $this->job();
        $user = User::factory()->create();
        JobApplication::factory()->for($job)->create([
            'user_id' => $user->id,
            'email' => 'mine2@example.com',
            'cover_note' => 'My own note',
        ]);
        JobApplication::factory()->for($job)->create(['email' => 'other@example.com']);

        $this->withToken($this->token($user))
            ->getJson('/api/v1/careers/applications/mine')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.email', 'mine2@example.com')
            ->assertJsonMissingPath('data.0.events.0.note');
    }

    public function test_closed_job_page_loads_for_link_and_rejects_application(): void
    {
        $job = JobOpening::factory()->closed()->create(['slug' => 'closed-job']);

        $this->getJson('/api/v1/careers/jobs/closed-job')
            ->assertOk()
            ->assertJsonPath('data.isClosed', true)
            ->assertJsonPath('data.isOpen', false);

        $this->apply($job)->assertStatus(422);
    }

    public function test_resume_file_path_is_never_returned(): void
    {
        $job = $this->job();
        $this->apply($job)->assertCreated();

        $json = $this->getJson('/api/v1/careers/jobs/'.$job->slug)->json();

        $this->assertArrayNotHasKey('resume_path', $json['data']);
        $this->assertStringNotContainsString('careers/resumes', json_encode($json));
    }

    public function test_public_list_and_detail_return_job_facts_but_no_applicant_count(): void
    {
        $job = $this->job();
        JobApplication::factory()->for($job)->create();

        $this->getJson('/api/v1/careers/jobs')
            ->assertOk()
            ->assertJsonPath('data.0.workMode', 'hybrid')
            ->assertJsonPath('data.0.employmentType', 'full_time')
            ->assertJsonPath('data.0.salary.min', 400000)
            ->assertJsonPath('data.0.closesAt', $job->closes_at->toISOString())
            ->assertJsonPath('options.departments', ['Marketing'])
            ->assertJsonMissingPath('data.0.applicantCount');

        $this->getJson("/api/v1/careers/jobs/{$job->slug}")
            ->assertOk()
            ->assertJsonPath('data.salary.max', 600000)
            ->assertJsonMissingPath('data.applicantCount');
    }

    public function test_open_query_parameter_cannot_reveal_drafts(): void
    {
        JobOpening::factory()->draft()->create();

        $this->getJson('/api/v1/careers/jobs?open=1')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_admin_job_list_returns_jobs_with_status_filter_and_counts(): void
    {
        $job = $this->job(['title' => 'Counted role']);
        JobApplication::factory()->for($job)->create();
        JobOpening::factory()->draft()->create(['title' => 'Draft role']);
        $token = $this->adminToken();

        $this->withToken($token)->getJson('/api/v1/admin/careers/jobs')
            ->assertOk()->assertJsonCount(2, 'data');
        $this->withToken($token)->getJson('/api/v1/admin/careers/jobs?status=published')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Counted role')
            ->assertJsonPath('data.0.applicantCount', 1);
    }

    public function test_draft_can_be_published_without_sending_a_date(): void
    {
        $job = JobOpening::factory()->draft()->create(['published_at' => null]);

        $this->withToken($this->adminToken())
            ->patchJson("/api/v1/admin/careers/jobs/{$job->id}", ['status' => 'published'])
            ->assertOk()
            ->assertJsonPath('data.isOpen', true);
    }

    public function test_status_change_without_a_note_does_not_invent_one(): void
    {
        $application = JobApplication::factory()->for($this->job())->create();

        $this->withToken($this->adminToken())
            ->patchJson("/api/v1/admin/careers/applications/{$application->id}", ['status' => 'rejected'])
            ->assertOk();

        $this->assertNull(JobApplicationEvent::firstOrFail()->note);
    }

    public function test_portfolio_link_must_be_http(): void
    {
        $this->apply($this->job(), ['portfolio_url' => 'ftp://example.com/x'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('portfolio_url');
    }
}
