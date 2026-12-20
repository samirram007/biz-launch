<?php

namespace App\Modules\Support\Repositories;

use App\Modules\Support\Contracts\SupportRepositoryInterface;
use App\Modules\Support\Models\CommunitySpace;
use App\Modules\Support\Models\CommunityThread;
use App\Modules\Support\Models\Faq;
use App\Modules\Support\Models\SupportChannel;
use App\Modules\Support\Models\SupportRequest;
use App\Support\Cache\ContentCache;
use Illuminate\Database\Eloquent\Collection;

class SupportRepository implements SupportRepositoryInterface
{
    public function __construct(private ContentCache $cache) {}

    public function faqs(array $filters): Collection
    {
        $key = 'support:faqs:'.md5((string) json_encode($filters));

        return $this->cache->remember($key, function () use ($filters): Collection {
            $query = Faq::query()->orderBy('position');
            $category = $filters['category'] ?? null;
            $search = trim((string) ($filters['q'] ?? ''));

            if ($category) {
                $query->where('category', $category);
            }

            if ($search !== '') {
                $like = '%'.$search.'%';
                $query->where(function ($sub) use ($like) {
                    $sub->where('question', 'like', $like)
                        ->orWhere('answer', 'like', $like)
                        ->orWhere('tags', 'like', $like);
                });
            }

            return $query->get();
        });
    }

    public function faqCount(): int
    {
        return $this->cache->remember(
            'support:faq-count',
            fn (): int => Faq::query()->count(),
        );
    }

    public function communitySpaces(): Collection
    {
        return $this->cache->remember(
            'support:community-spaces',
            fn (): Collection => CommunitySpace::query()->orderBy('position')->get(),
        );
    }

    public function communityThreads(): Collection
    {
        return $this->cache->remember(
            'support:community-threads',
            fn (): Collection => CommunityThread::query()->orderBy('position')->get(),
        );
    }

    public function supportChannels(): Collection
    {
        return $this->cache->remember(
            'support:channels',
            fn (): Collection => SupportChannel::query()->orderBy('position')->get(),
        );
    }

    public function createRequest(array $data): SupportRequest
    {
        return SupportRequest::query()->create([
            'name' => $data['name'],
            'email' => $data['email'],
            'topic' => $data['topic'],
            'message' => $data['message'],
            'status' => 'new',
        ]);
    }
}
