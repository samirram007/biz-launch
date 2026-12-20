<?php

namespace App\Modules\Business\Models;

use App\Modules\Catalog\Models\Product;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Business extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id', 'name', 'category', 'category_label', 'emoji', 'tagline',
        'investment', 'daily_revenue', 'owner_effort', 'risk', 'why',
        'first_step', 'start_early', 'image', 'budget_bucket', 'money', 'position',
    ];

    protected function casts(): array
    {
        return [
            'start_early' => 'boolean',
            'money' => 'array',
            'position' => 'integer',
        ];
    }

    public function playbook(): BelongsTo
    {
        return $this->belongsTo(BusinessPlaybook::class, 'category', 'category');
    }

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'business_product', 'business_id', 'product_id')
            ->orderBy('products.position');
    }
}
