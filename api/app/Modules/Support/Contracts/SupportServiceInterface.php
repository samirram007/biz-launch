<?php

namespace App\Modules\Support\Contracts;

use App\Modules\Support\Models\SupportChannel;
use App\Modules\Support\Models\SupportRequest;
use Illuminate\Database\Eloquent\Collection;

interface SupportServiceInterface
{
    /** @param array<string, mixed> $filters */
    public function faqs(array $filters): array;

    /** @param array<string, mixed> $filters */
    public function answers(array $filters): array;

    /** @return Collection<int, SupportChannel> */
    public function supportChannels(): Collection;

    /** @param array<string, mixed> $data */
    public function submitRequest(array $data): SupportRequest;
}
