<?php

namespace App\Modules\Business\Repositories;

use App\Modules\Business\Contracts\BusinessRepositoryInterface;
use App\Modules\Business\Models\Business;
use App\Support\Cache\ContentCache;
use Illuminate\Database\Eloquent\Collection;

class BusinessRepository implements BusinessRepositoryInterface
{
    public function __construct(private ContentCache $cache) {}

    public function filter(array $filters): Collection
    {
        $key = 'businesses:filter:'.md5((string) json_encode($filters));

        return $this->cache->remember($key, function () use ($filters): Collection {
            $query = Business::query()->with('products')->orderBy('position');
            $search = trim((string) ($filters['q'] ?? ''));

            if (! empty($filters['category'])) {
                $query->where('category', $filters['category']);
            }

            if (($filters['early'] ?? null) === '1') {
                $query->where('start_early', true);
            }

            if (! empty($filters['risk'])) {
                $query->where('risk', $filters['risk']);
            }

            if (($filters['effort'] ?? null) === 'full-time') {
                $query->where('owner_effort', 'like', '%full-time%');
            } elseif (($filters['effort'] ?? null) === 'part-time') {
                $query->where(function ($sub) {
                    $sub->where('owner_effort', 'like', '%part-time%')
                        ->orWhere('owner_effort', 'not like', '%full-time%');
                });
            }

            if (! empty($filters['budget'])) {
                $query->where('budget_bucket', $filters['budget']);
            }

            if ($search !== '') {
                $like = '%'.$search.'%';
                $query->where(function ($sub) use ($like) {
                    $sub->where('name', 'like', $like)
                        ->orWhere('tagline', 'like', $like)
                        ->orWhere('why', 'like', $like)
                        ->orWhere('first_step', 'like', $like)
                        ->orWhere('daily_revenue', 'like', $like)
                        ->orWhere('investment', 'like', $like)
                        ->orWhere('category_label', 'like', $like);
                });
            }

            return $query->get();
        });
    }

    public function find(string $id): ?Business
    {
        return $this->cache->remember(
            'businesses:find:'.$id,
            fn (): ?Business => Business::query()
                ->with(['products', 'playbook'])
                ->find($id),
        );
    }

    public function related(Business $business, int $limit = 4): Collection
    {
        return $this->cache->remember(
            'businesses:related:'.$business->id.':'.$limit,
            function () use ($business, $limit): Collection {
                $all = Business::query()
                    ->where('id', '!=', $business->id)
                    ->orderBy('position')
                    ->get();

                $score = fn (Business $item): int => ($item->start_early ? 2 : 0)
                    + ($item->risk === 'low' ? 1 : 0)
                    + ($item->risk === $business->risk ? 1 : 0);

                $sameCategory = $all->where('category', $business->category)
                    ->sortByDesc($score)
                    ->values();

                $fillers = $all->where('category', '!=', $business->category)->values();

                return $sameCategory->concat($fillers)->take($limit)->values();
            },
        );
    }

    public function forProduct(string $productId, int $limit = 4): Collection
    {
        return $this->cache->remember(
            'businesses:for-product:'.$productId.':'.$limit,
            function () use ($productId, $limit): Collection {
                $matches = Business::query()
                    ->whereHas('products', fn ($query) => $query->where('products.id', $productId))
                    ->orderBy('position')
                    ->get();

                if ($matches->isEmpty()) {
                    return new Collection;
                }

                $offset = (strlen($productId) * 11) % $matches->count();
                $rotated = $matches->slice($offset)->values()
                    ->concat($matches->slice(0, $offset)->values())
                    ->values();

                $picks = new Collection;
                $seenCategories = [];

                foreach ($rotated as $business) {
                    if ($picks->count() >= $limit) {
                        break;
                    }

                    if (! in_array($business->category, $seenCategories, true)) {
                        $seenCategories[] = $business->category;
                        $picks->push($business);
                    }
                }

                foreach ($rotated as $business) {
                    if ($picks->count() >= $limit) {
                        break;
                    }

                    if (! $picks->contains('id', $business->id)) {
                        $picks->push($business);
                    }
                }

                return $picks;
            },
        );
    }

    public function stats(): array
    {
        return $this->cache->remember(
            'businesses:stats',
            fn (): array => [
                'total' => Business::query()->count(),
                'lowRisk' => Business::query()->where('risk', 'low')->count(),
                'startEarly' => Business::query()->where('start_early', true)->count(),
            ],
        );
    }
}
