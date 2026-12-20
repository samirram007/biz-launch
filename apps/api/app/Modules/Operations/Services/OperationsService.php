<?php

namespace App\Modules\Operations\Services;

use App\Modules\Operations\Contracts\OperationsRepositoryInterface;
use App\Modules\Operations\Contracts\OperationsServiceInterface;
use App\Modules\Operations\Models\OperationsPlaybook;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class OperationsService implements OperationsServiceInterface
{
    public function __construct(private OperationsRepositoryInterface $operations) {}

    public function detail(): OperationsPlaybook
    {
        $playbook = $this->operations->first();

        if (! $playbook) {
            throw new NotFoundHttpException('Operations playbook not found.');
        }

        return $playbook;
    }
}
