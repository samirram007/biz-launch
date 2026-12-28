<?php

namespace App\Modules\Careers\Models;

use Database\Factories\JobOpeningFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JobOpening extends Model
{
    use HasFactory;

    protected static function newFactory(): JobOpeningFactory
    {
        return JobOpeningFactory::new();
    }

    protected $fillable = [
        'slug',
        'title',
        'department',
        'location',
        'work_mode',
        'employment_type',
        'experience_min',
        'experience_max',
        'salary_min',
        'salary_max',
        'salary_period',
        'summary',
        'description',
        'responsibilities',
        'requirements',
        'nice_to_have',
        'openings_count',
        'status',
        'published_at',
        'closes_at',
    ];

    protected function casts(): array
    {
        return [
            'experience_min' => 'integer',
            'experience_max' => 'integer',
            'salary_min' => 'integer',
            'salary_max' => 'integer',
            'openings_count' => 'integer',
            'published_at' => 'datetime',
            'closes_at' => 'datetime',
            'responsibilities' => 'array',
            'requirements' => 'array',
            'nice_to_have' => 'array',
        ];
    }

    public function applications(): HasMany
    {
        return $this->hasMany(JobApplication::class);
    }

    /** Jobs people can apply to now. */
    public function scopeOpen(Builder $query): void
    {
        $query->where('status', 'published')
            ->whereNotNull('published_at')
            ->where(fn (Builder $q) => $q->whereNull('closes_at')->orWhere('closes_at', '>', now()));
    }

    /** @return array{min: ?int, max: ?int, period: string}|null */
    public function salaryRange(): ?array
    {
        if ($this->salary_min === null && $this->salary_max === null) {
            return null;
        }

        return [
            'min' => $this->salary_min,
            'max' => $this->salary_max,
            'period' => $this->salary_period ?? 'year',
        ];
    }

    public function isPublished(): bool
    {
        return $this->status === 'published'
            && $this->published_at !== null
            && ($this->closes_at === null || $this->closes_at->isFuture());
    }

    public function isClosed(): bool
    {
        return $this->status !== 'published' || ($this->closes_at !== null && ! $this->closes_at->isFuture());
    }

    public function getIsOpenAttribute(): bool
    {
        return $this->isPublished();
    }

    public function getIsClosedAttribute(): bool
    {
        return $this->isClosed();
    }
}