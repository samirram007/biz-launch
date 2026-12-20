<?php

namespace App\Modules\Package\Models;

use Illuminate\Database\Eloquent\Model;

class Package extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id', 'name', 'emoji', 'billing', 'price', 'price_note', 'summary',
        'includes', 'best_for', 'featured', 'position',
    ];

    protected function casts(): array
    {
        return [
            'includes' => 'array',
            'featured' => 'boolean',
            'position' => 'integer',
        ];
    }
}
