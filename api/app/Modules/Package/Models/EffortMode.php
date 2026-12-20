<?php

namespace App\Modules\Package\Models;

use Illuminate\Database\Eloquent\Model;

class EffortMode extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id', 'name', 'alias', 'owner_hours', 'we_do', 'pricing', 'includes',
        'recommended_for', 'position',
    ];

    protected function casts(): array
    {
        return [
            'includes' => 'array',
            'position' => 'integer',
        ];
    }
}
