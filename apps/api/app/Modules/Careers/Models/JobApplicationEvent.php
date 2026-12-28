<?php

namespace App\Modules\Careers\Models;

use Illuminate\Database\Eloquent\Model;
use App\Modules\Auth\Models\User;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JobApplicationEvent extends Model
{
    protected $fillable = [
        'job_application_id',
        'admin_user_id',
        'type',
        'old_status',
        'new_status',
        'note',
    ];

    protected function casts(): array
    {
        return [
            'old_status' => 'string',
            'new_status' => 'string',
        ];
    }

    public function adminUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_user_id');
    }

    public function admin(): BelongsTo
    {
        return $this->adminUser();
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(JobApplication::class, 'job_application_id');
    }
}