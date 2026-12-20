<?php

namespace App\Modules\Roadmap\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RoadmapPhase extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id', 'position', 'period', 'title', 'emoji', 'summary', 'focus', 'kpis',
    ];

    protected function casts(): array
    {
        return [
            'position' => 'integer',
            'focus' => 'array',
            'kpis' => 'array',
        ];
    }

    public function milestones(): HasMany
    {
        return $this->hasMany(RoadmapMilestone::class, 'phase_id')->orderBy('position');
    }
}
