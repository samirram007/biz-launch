<?php

namespace App\Modules\Package\Models;

use Illuminate\Database\Eloquent\Model;

class CompanyStructure extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id', 'name', 'emoji', 'best_for', 'liability', 'compliance', 'funding',
        'setup_time', 'position',
    ];

    protected function casts(): array
    {
        return ['position' => 'integer'];
    }
}
