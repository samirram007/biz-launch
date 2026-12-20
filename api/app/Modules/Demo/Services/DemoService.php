<?php

namespace App\Modules\Demo\Services;

use App\Modules\Demo\Contracts\DemoRepositoryInterface;
use App\Modules\Demo\Contracts\DemoServiceInterface;
use App\Modules\Demo\Models\DemoProgress;
use App\Modules\Demo\Models\DemoProject;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class DemoService implements DemoServiceInterface
{
    public function __construct(private DemoRepositoryInterface $demo) {}

    public function project(): DemoProject
    {
        $project = $this->demo->project();

        if (! $project) {
            throw new NotFoundHttpException('Demo project not found.');
        }

        return $project;
    }

    public function progress(int $userId): array
    {
        $project = $this->project();
        $record = $this->demo->progress($userId);

        return $this->normalize($project, $record);
    }

    public function updateProgress(int $userId, array $data): array
    {
        $project = $this->project();
        $normalized = $this->normalize($project, null, $data);

        $this->demo->saveProgress($userId, [
            'done_count' => $normalized['doneCount'],
            'selected_id' => $normalized['selectedId'],
            'checked' => $normalized['checked'],
        ]);

        return $normalized;
    }

    /** @return array{doneCount: int, selectedId: ?string, checked: array<int, string>} */
    private function normalize(DemoProject $project, ?DemoProgress $progress, ?array $input = null): array
    {
        $steps = $project->steps ?? [];
        $stepIds = array_column($steps, 'id');

        if ($input !== null) {
            $rawDone = $input['done_count'] ?? 0;
            $rawSelected = $input['selected_id'] ?? null;
            $rawChecked = $input['checked'] ?? [];
        } elseif ($progress !== null) {
            $rawDone = $progress->done_count;
            $rawSelected = $progress->selected_id;
            $rawChecked = $progress->checked ?? [];
        } else {
            $rawDone = $project->initial_done;
            $rawSelected = $steps[$rawDone]['id'] ?? null;
            $rawChecked = [];
        }

        $doneCount = min(max((int) $rawDone, 0), count($steps));
        $selectedId = is_string($rawSelected) && in_array($rawSelected, $stepIds, true)
            ? $rawSelected
            : ($steps[$doneCount]['id'] ?? ($stepIds[count($stepIds) - 1] ?? null));

        $validChecks = [];
        foreach ($steps as $step) {
            foreach (array_keys($step['checklist'] ?? []) as $index) {
                $validChecks[] = $step['id'].':'.$index;
            }
        }

        $checked = array_values(array_intersect(
            array_unique(array_filter((array) $rawChecked, 'is_string')),
            $validChecks,
        ));

        return [
            'doneCount' => $doneCount,
            'selectedId' => $selectedId,
            'checked' => $checked,
        ];
    }
}
