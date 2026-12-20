<?php

namespace App\Modules\Support\Models;

use Illuminate\Database\Eloquent\Model;

class CommunitySpace extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['id', 'emoji', 'name', 'meta', 'description', 'position'];

    protected function casts(): array
    {
        return ['position' => 'integer'];
    }
}
