<?php

namespace App\Modules\Business\Models;

use Illuminate\Database\Eloquent\Model;

class BusinessPlaybook extends Model
{
    protected $table = 'business_playbooks';

    protected $primaryKey = 'category';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'category', 'intro', 'start_window', 'licenses', 'skills', 'day_one_kit',
        'customers', 'setup_steps', 'growth', 'risks', 'weekly_routine',
        'success_signals', 'working_capital_note',
    ];

    protected function casts(): array
    {
        return [
            'licenses' => 'array',
            'skills' => 'array',
            'day_one_kit' => 'array',
            'customers' => 'array',
            'setup_steps' => 'array',
            'growth' => 'array',
            'risks' => 'array',
            'weekly_routine' => 'array',
            'success_signals' => 'array',
        ];
    }
}
