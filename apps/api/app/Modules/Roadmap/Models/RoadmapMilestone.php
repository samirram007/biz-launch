<?php

namespace App\Modules\Roadmap\Models;

use Illuminate\Database\Eloquent\Model;

class RoadmapMilestone extends Model
{
    protected $fillable = ['phase_id', 'milestone_key', 'label', 'position'];

    protected function casts(): array
    {
        return ['position' => 'integer'];
    }
}
