<?php

namespace App\Modules\Idea\Models;

use Illuminate\Database\Eloquent\Model;

class IdeaSection extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id', 'number', 'title', 'emoji', 'tagline', 'category', 'blocks',
        'search_text', 'reading_minutes',
    ];

    protected function casts(): array
    {
        return [
            'number' => 'integer',
            'blocks' => 'array',
            'reading_minutes' => 'integer',
        ];
    }
}
