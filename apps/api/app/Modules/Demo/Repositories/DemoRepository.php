<?php

namespace App\Modules\Demo\Repositories;

use App\Modules\Demo\Contracts\DemoRepositoryInterface;
use App\Modules\Demo\Models\DemoProgress;
use App\Modules\Demo\Models\DemoProject;
use App\Support\Cache\ContentCache;

class DemoRepository implements DemoRepositoryInterface
{
    public function __construct(private ContentCache $cache) {}

    public function project(): ?DemoProject
    {
        return $this->cache->remember(
            'demo:project',
            fn (): ?DemoProject => DemoProject::query()->first(),
        );
    }

    public function progress(int $userId): ?DemoProgress
    {
        return $this->cache->remember(
            'demo:progress:'.$userId,
            fn (): ?DemoProgress => DemoProgress::query()->where('user_id', $userId)->first(),
            $this->cache->progressTtl(),
        );
    }

    public function saveProgress(int $userId, array $data): DemoProgress
    {
        $progress = DemoProgress::query()->updateOrCreate(
            ['user_id' => $userId],
            [
                'done_count' => $data['done_count'],
                'selected_id' => $data['selected_id'],
                'checked' => $data['checked'],
            ],
        );

        $this->cache->forget('demo:progress:'.$userId);

        return $progress;
    }
}
