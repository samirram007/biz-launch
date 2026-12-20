<?php

namespace App\Modules\Operations\Models;

use Illuminate\Database\Eloquent\Model;

class OperationsPlaybook extends Model
{
    protected $table = 'operations_playbooks';

    protected $fillable = [
        'promise', 'transparency', 'research_tracks', 'business_types',
        'operation_steps', 'rhythms', 'benchmarks',
    ];

    protected function casts(): array
    {
        return [
            'promise' => 'array',
            'transparency' => 'array',
            'research_tracks' => 'array',
            'business_types' => 'array',
            'operation_steps' => 'array',
            'rhythms' => 'array',
            'benchmarks' => 'array',
        ];
    }
}
