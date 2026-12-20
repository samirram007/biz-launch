<?php

namespace App\Modules\Package\Models;

use Illuminate\Database\Eloquent\Model;

class PlanPreset extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['id', 'name', 'emoji', 'description', 'product_ids', 'position'];

    protected function casts(): array
    {
        return [
            'product_ids' => 'array',
            'position' => 'integer',
        ];
    }
}
