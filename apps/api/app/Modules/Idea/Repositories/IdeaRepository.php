<?php

namespace App\Modules\Idea\Repositories;

use App\Modules\Idea\Contracts\IdeaRepositoryInterface;
use App\Modules\Idea\Models\IdeaSection;
use App\Support\Cache\ContentCache;
use Illuminate\Database\Eloquent\Collection;

class IdeaRepository implements IdeaRepositoryInterface
{
    public function __construct(private ContentCache $cache) {}

    public function filter(array $filters): Collection
    {
        $key = 'ideas:filter:'.md5((string) json_encode($filters));

        return $this->cache->remember($key, function () use ($filters): Collection {
            $query = IdeaSection::query()->orderBy('number');
            $search = mb_strtolower(trim((string) ($filters['q'] ?? '')));

            if (! empty($filters['category'])) {
                $query->where('category', $filters['category']);
            }

            if ($search !== '') {
                $query->where('search_text', 'like', '%'.$search.'%');
            }

            return $query->get();
        });
    }

    public function ordered(): Collection
    {
        return $this->cache->remember(
            'ideas:ordered',
            fn (): Collection => IdeaSection::query()->orderBy('number')->get(),
        );
    }

    public function find(string $id): ?IdeaSection
    {
        return $this->cache->remember(
            'ideas:find:'.$id,
            fn (): ?IdeaSection => IdeaSection::query()->find($id),
        );
    }

    public function count(): int
    {
        return $this->cache->remember(
            'ideas:count',
            fn (): int => IdeaSection::query()->count(),
        );
    }
}
