<?php

namespace App\Modules\Business\Services;

use App\Modules\Business\Contracts\BusinessRepositoryInterface;
use App\Modules\Business\Contracts\BusinessServiceInterface;
use App\Modules\Business\Models\Business;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class BusinessService implements BusinessServiceInterface
{
    public function __construct(private BusinessRepositoryInterface $businesses) {}

    public function list(array $filters): array
    {
        $items = $this->businesses->filter($filters);
        $stats = $this->businesses->stats();

        return [
            'items' => $items,
            'meta' => [
                'total' => $stats['total'],
                'filtered' => $items->count(),
                'lowRisk' => $stats['lowRisk'],
                'startEarly' => $stats['startEarly'],
            ],
        ];
    }

    public function detail(string $id): Business
    {
        $business = $this->businesses->find($id);

        if (! $business) {
            throw new NotFoundHttpException('Business idea not found.');
        }

        $business->setRelation('relatedBusinesses', $this->businesses->related($business, 4));

        return $business;
    }
}
