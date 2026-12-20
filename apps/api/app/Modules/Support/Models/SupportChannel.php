<?php

namespace App\Modules\Support\Models;

use Illuminate\Database\Eloquent\Model;

class SupportChannel extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['id', 'emoji', 'name', 'detail', 'availability', 'position'];

    protected function casts(): array
    {
        return ['position' => 'integer'];
    }
}
