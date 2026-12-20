<?php

namespace App\Modules\Support\Models;

use Illuminate\Database\Eloquent\Model;

class CommunityThread extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id', 'title', 'body', 'author', 'tag', 'answers', 'votes', 'answered_by', 'position',
    ];

    protected function casts(): array
    {
        return [
            'answers' => 'integer',
            'votes' => 'integer',
            'position' => 'integer',
        ];
    }
}
