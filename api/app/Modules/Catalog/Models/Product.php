<?php

namespace App\Modules\Catalog\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id', 'name', 'category', 'emoji', 'price', 'price_note', 'delivery',
        'image', 'tagline', 'includes', 'rating', 'reviews', 'seller', 'badge',
        'requirements', 'delivery_steps', 'position',
    ];

    protected function casts(): array
    {
        return [
            'includes' => 'array',
            'requirements' => 'array',
            'delivery_steps' => 'array',
            'rating' => 'float',
            'reviews' => 'integer',
            'position' => 'integer',
        ];
    }
}
