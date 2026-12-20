<?php

namespace App\Modules\Package\Models;

use Illuminate\Database\Eloquent\Model;

class InvestmentOption extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['id', 'label', 'range', 'note', 'position'];

    protected function casts(): array
    {
        return ['position' => 'integer'];
    }
}
