<?php

namespace App\Modules\Careers\Models;

use App\Modules\Auth\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JobApplication extends Model
{
    use HasFactory;
    protected $fillable = [
        'reference',
        'job_opening_id',
        'user_id',
        'name',
        'email',
        'phone',
        'city',
        'experience_years',
        'notice_period_days',
        'portfolio_url',
        'cover_note',
        'resume_path',
        'resume_original_name',
        'resume_mime',
        'resume_size',
        'status',
        'consented_at',
    ];

    protected function casts(): array
    {
        return [
            'experience_years' => 'integer',
            'notice_period_days' => 'integer',
            'resume_size' => 'integer',
            'consented_at' => 'datetime',
        ];
    }

    protected static function newFactory(): \Database\Factories\JobApplicationFactory
    {
        return \Database\Factories\JobApplicationFactory::new();
    }

    public function jobOpening(): BelongsTo
    {
        return $this->belongsTo(JobOpening::class, 'job_opening_id');
    }

    public function events(): HasMany
    {
        return $this->hasMany(JobApplicationEvent::class, 'job_application_id');
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_user_id');
    }
}