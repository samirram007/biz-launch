<?php

namespace App\Modules\Support\Services;

use App\Modules\Support\Contracts\SupportRepositoryInterface;
use App\Modules\Support\Contracts\SupportServiceInterface;
use App\Modules\Support\Models\SupportRequest;
use Illuminate\Database\Eloquent\Collection;

class SupportService implements SupportServiceInterface
{
    public function __construct(private SupportRepositoryInterface $support) {}

    public function faqs(array $filters): array
    {
        $items = $this->support->faqs($filters);

        return [
            'items' => $items,
            'meta' => [
                'total' => $this->support->faqCount(),
                'filtered' => $items->count(),
            ],
        ];
    }

    public function answers(array $filters): array
    {
        $faqs = $this->faqs($filters);

        return [
            'faqs' => $faqs['items'],
            'faqMeta' => $faqs['meta'],
            'communitySpaces' => $this->support->communitySpaces(),
            'communityThreads' => $this->support->communityThreads(),
            'supportChannels' => $this->support->supportChannels(),
        ];
    }

    public function supportChannels(): Collection
    {
        return $this->support->supportChannels();
    }

    public function submitRequest(array $data): SupportRequest
    {
        return $this->support->createRequest($data);
    }
}
