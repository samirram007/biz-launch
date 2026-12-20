<?php

namespace App\Support\Cache;

use Closure;
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Support\Facades\Cache;

class ContentCache
{
    public function remember(string $key, Closure $callback, ?int $ttl = null): mixed
    {
        return $this->store()->remember(
            $this->prefixed($key),
            $ttl ?? $this->defaultTtl(),
            $callback,
        );
    }

    public function forget(string $key): void
    {
        $this->store()->forget($this->prefixed($key));
    }

    public function flush(): void
    {
        $this->store()->flush();
    }

    public function store(): Repository
    {
        return Cache::store((string) config('api.cache.store', 'file'));
    }

    public function defaultTtl(): int
    {
        return max(60, (int) config('api.cache.ttl', 3600));
    }

    public function progressTtl(): int
    {
        return max(30, (int) config('api.cache.progress_ttl', 300));
    }

    private function prefixed(string $key): string
    {
        return ((string) config('api.cache.prefix', 'bizlaunch_api')).':'.$key;
    }
}
