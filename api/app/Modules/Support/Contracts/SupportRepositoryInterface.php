<?php

namespace App\Modules\Support\Contracts;

use App\Modules\Support\Models\CommunitySpace;
use App\Modules\Support\Models\CommunityThread;
use App\Modules\Support\Models\SupportChannel;
use App\Modules\Support\Models\SupportRequest;
use Illuminate\Database\Eloquent\Collection;

interface SupportRepositoryInterface
{
    /** @param array<string, mixed> $filters */
    public function faqs(array $filters): Collection;

    public function faqCount(): int;

    /** @return Collection<int, CommunitySpace> */
    public function communitySpaces(): Collection;

    /** @return Collection<int, CommunityThread> */
    public function communityThreads(): Collection;

    /** @return Collection<int, SupportChannel> */
    public function supportChannels(): Collection;

    /** @param array<string, mixed> $data */
    public function createRequest(array $data): SupportRequest;
}
