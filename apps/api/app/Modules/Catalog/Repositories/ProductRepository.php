<?php

namespace App\Modules\Catalog\Repositories;

use App\Modules\Catalog\Contracts\ProductRepositoryInterface;
use App\Modules\Catalog\Models\Product;
use App\Support\Cache\ContentCache;
use Illuminate\Database\Eloquent\Collection;

class ProductRepository implements ProductRepositoryInterface
{
    public function __construct(private ContentCache $cache) {}

    public function filter(array $filters): Collection
    {
        $key = 'products:filter:'.md5((string) json_encode($filters));

        return $this->cache->remember($key, function () use ($filters): Collection {
            $query = Product::query()->orderBy('position');
            $category = $filters['category'] ?? null;
            $search = trim((string) ($filters['q'] ?? ''));

            if ($category) {
                $query->where('category', $category);
            }

            if ($search !== '') {
                $like = '%'.$search.'%';
                $query->where(function ($sub) use ($like) {
                    $sub->where('name', 'like', $like)
                        ->orWhere('tagline', 'like', $like)
                        ->orWhere('seller', 'like', $like)
                        ->orWhere('includes', 'like', $like);
                });
            }

            return $query->get();
        });
    }

    public function find(string $id): ?Product
    {
        return $this->cache->remember(
            'products:find:'.$id,
            fn (): ?Product => Product::query()->find($id),
        );
    }

    public function count(): int
    {
        return $this->cache->remember(
            'products:count',
            fn (): int => Product::query()->count(),
        );
    }

    public function otherInCategory(Product $product, int $limit = 4): Collection
    {
        return $this->cache->remember(
            'products:other:'.$product->category.':'.$product->id.':'.$limit,
            fn (): Collection => Product::query()
                ->where('category', $product->category)
                ->where('id', '!=', $product->id)
                ->orderBy('position')
                ->limit($limit)
                ->get(),
        );
    }
}
