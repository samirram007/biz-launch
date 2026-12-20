<?php

namespace App\Modules\Demo\Models;

use Illuminate\Database\Eloquent\Model;

class DemoProgress extends Model
{
    protected $fillable = ['user_id', 'done_count', 'selected_id', 'checked'];

    protected function casts(): array
    {
        return [
            'done_count' => 'integer',
            'checked' => 'array',
        ];
    }
}
