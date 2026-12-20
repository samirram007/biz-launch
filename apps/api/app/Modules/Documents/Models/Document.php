<?php

namespace App\Modules\Documents\Models;

use App\Modules\Auth\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Document extends Model
{
    protected $fillable = [
        'folder_id', 'owner_id', 'name', 'original_name', 'disk', 'path',
        'mime_type', 'extension', 'size', 'description', 'is_community',
        'community_shared_at',
    ];

    protected function casts(): array
    {
        return [
            'folder_id' => 'integer',
            'owner_id' => 'integer',
            'size' => 'integer',
            'is_community' => 'boolean',
            'community_shared_at' => 'datetime',
        ];
    }

    public function folder(): BelongsTo
    {
        return $this->belongsTo(DocumentFolder::class, 'folder_id');
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function permissions(): HasMany
    {
        return $this->hasMany(DocumentPermission::class);
    }

    public function shares(): HasMany
    {
        return $this->hasMany(DocumentShare::class);
    }
}
