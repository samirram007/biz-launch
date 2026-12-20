<?php

namespace App\Modules\Support\Models;

use Illuminate\Database\Eloquent\Model;

class Faq extends Model
{
    protected $table = 'faqs';

    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['id', 'category', 'question', 'answer', 'tags', 'position'];

    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'position' => 'integer',
        ];
    }
}
