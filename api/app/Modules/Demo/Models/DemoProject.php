<?php

namespace App\Modules\Demo\Models;

use Illuminate\Database\Eloquent\Model;

class DemoProject extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id', 'name', 'owner', 'consultant', 'package', 'promise', 'launch_by',
        'initial_done', 'steps', 'documents', 'messages',
    ];

    protected function casts(): array
    {
        return [
            'initial_done' => 'integer',
            'steps' => 'array',
            'documents' => 'array',
            'messages' => 'array',
        ];
    }
}
