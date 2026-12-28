<?php

namespace Database\Factories;

use App\Modules\Careers\Models\JobOpening;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<JobOpening>
 */
class JobOpeningFactory extends Factory
{
    protected $model = JobOpening::class;

    public function definition(): array
    {
        return [
            'slug' => strtolower(fake()->unique()->words(3, true)),
            'title' => 'Marketing Executive',
            'department' => 'Marketing',
            'location' => 'Bengaluru',
            'work_mode' => 'hybrid',
            'employment_type' => 'full_time',
            'experience_min' => 1,
            'experience_max' => 4,
            'salary_min' => 400000,
            'salary_max' => 600000,
            'salary_period' => 'year',
            'summary' => 'Help the team plan campaigns and keep our customers informed.',
            'description' => 'This is a full description of the role. You would work with a small team to run campaigns, write updates and measure what works. We hire for people who enjoy planning and are curious about what customers need.',
            'responsibilities' => ['Run campaigns', 'Write customer updates'],
            'requirements' => ['Two years experience', 'Good writing'],
            'nice_to_have' => ['Experience with CRM tools'],
            'openings_count' => 1,
            'status' => 'published',
            'published_at' => now()->subDays(3),
            'closes_at' => now()->addDays(30),
        ];
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => ['status' => 'published']);
    }

    public function draft(): static
    {
        return $this->state(fn (array $attributes) => ['status' => 'draft']);
    }

    public function closed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'closed',
            'closes_at' => now()->subDays(2),
        ]);
    }

    public function expired(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'published',
            'closes_at' => now()->subDays(2),
        ]);
    }

    public function unpublished(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'published',
            'published_at' => null,
        ]);
    }
}
