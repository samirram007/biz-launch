<?php

namespace Database\Factories;

use App\Modules\Auth\Models\User;
use App\Modules\Careers\Models\JobApplication;
use App\Modules\Careers\Models\JobOpening;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Str;

/**
 * @extends Factory<JobApplication>
 */
class JobApplicationFactory extends Factory
{
    use HasFactory;
    protected $model = JobApplication::class;

    public function definition(): array
    {
        return [
            'reference' => 'AP-'.strtoupper(Str::random(8)),
            'job_opening_id' => JobOpening::factory(),
            'user_id' => null,
            'name' => 'Anita Sharma',
            'email' => fake()->unique()->safeEmail(),
            'phone' => '9876543210',
            'city' => 'Bengaluru',
            'experience_years' => 2,
            'notice_period_days' => 30,
            'portfolio_url' => null,
            'cover_note' => null,
            'resume_path' => 'careers/resumes/sample.pdf',
            'resume_original_name' => 'resume.pdf',
            'resume_mime' => 'application/pdf',
            'resume_size' => 1024,
            'status' => 'new',
            'consented_at' => now(),
        ];
    }

    public function forUser(User $user): static
    {
        return $this->for($user, 'user');
    }
}
// no-op
