<?php

namespace App\Modules\Roadmap\Models;

use Illuminate\Database\Eloquent\Model;

class RoadmapProgress extends Model
{
    protected $fillable = ['user_id', 'milestone_key'];
}
