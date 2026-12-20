<?php

namespace App\Modules\Operations\Repositories;

use App\Modules\Operations\Contracts\OperationsRepositoryInterface;
use App\Modules\Operations\Models\OperationsPlaybook;
use App\Support\Cache\ContentCache;

class OperationsRepository implements OperationsRepositoryInterface
{
    public function __construct(private ContentCache $cache) {}

    public function first(): ?OperationsPlaybook
    {
        return $this->cache->remember(
            'operations:playbook',
            fn (): ?OperationsPlaybook => OperationsPlaybook::query()->first(),
        );
    }
}
