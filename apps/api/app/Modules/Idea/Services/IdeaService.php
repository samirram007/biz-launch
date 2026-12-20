<?php

namespace App\Modules\Idea\Services;

use App\Modules\Idea\Contracts\IdeaRepositoryInterface;
use App\Modules\Idea\Contracts\IdeaServiceInterface;
use App\Modules\Idea\Models\IdeaSection;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class IdeaService implements IdeaServiceInterface
{
    public function __construct(private IdeaRepositoryInterface $ideas) {}

    public function list(array $filters): array
    {
        $items = $this->ideas->filter($filters);

        return [
            'items' => $items,
            'meta' => [
                'total' => $this->ideas->count(),
                'filtered' => $items->count(),
            ],
        ];
    }

    public function detail(string $id): IdeaSection
    {
        $section = $this->ideas->find($id);

        if (! $section) {
            throw new NotFoundHttpException('Idea section not found.');
        }

        $ordered = $this->ideas->ordered();
        $index = $ordered->search(fn (IdeaSection $item) => $item->id === $section->id);
        $previous = $index !== false && $index > 0 ? $ordered->get($index - 1) : null;
        $next = $index !== false && $index < $ordered->count() - 1 ? $ordered->get($index + 1) : null;

        $section->setRelation('previous', $previous);
        $section->setRelation('next', $next);

        return $section;
    }
}
