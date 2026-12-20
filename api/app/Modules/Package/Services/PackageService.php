<?php

namespace App\Modules\Package\Services;

use App\Modules\Package\Contracts\PackageRepositoryInterface;
use App\Modules\Package\Contracts\PackageServiceInterface;
use Illuminate\Database\Eloquent\Collection;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class PackageService implements PackageServiceInterface
{
    public function __construct(private PackageRepositoryInterface $packages) {}

    public function packages(): Collection
    {
        return $this->packages->packages();
    }

    public function effortModes(): Collection
    {
        return $this->packages->effortModes();
    }

    public function recommend(array $quiz): array
    {
        $hoursPerWeek = (int) $quiz['hours_per_week'];
        $launchDays = (int) $quiz['launch_days'];
        $budget = (string) $quiz['budget'];
        $totalFreeHours = (int) round(($hoursPerWeek * $launchDays) / 7);

        $scores = [
            'zero' => ($totalFreeHours <= 6 ? 3 : ($totalFreeHours <= 12 ? 1 : 0))
                + ($launchDays <= 15 ? 2 : ($launchDays <= 21 ? 1 : 0))
                + ($budget === 'high' ? 2 : ($budget === 'medium' ? 1 : 0)),
            'guided' => 2
                + ($totalFreeHours >= 8 && $totalFreeHours <= 20 ? 1 : 0)
                + ($budget === 'medium' ? 1 : 0),
            'self' => ($totalFreeHours >= 30 ? 3 : ($totalFreeHours >= 20 ? 1 : 0))
                + ($budget === 'low' ? 2 : 0)
                + ($launchDays >= 30 ? 1 : 0),
        ];

        $order = ['guided', 'zero', 'self'];
        $bestId = $order[0];

        foreach ($order as $id) {
            if ($scores[$id] > $scores[$bestId]) {
                $bestId = $id;
            }
        }

        $mode = $this->packages->findEffortMode($bestId);

        if (! $mode) {
            throw new NotFoundHttpException('Effort mode not found.');
        }

        $reasons = [
            "You have about {$totalFreeHours} free hours before launch ({$hoursPerWeek} hrs/week × {$launchDays} days).",
            $launchDays <= 15
                ? 'You want to launch within 15 days, so owner work is kept to the bare minimum.'
                : ($launchDays <= 21
                    ? 'A 21-day launch matches our standard process map.'
                    : 'You have a relaxed timeline — we can go step by step.'),
            $budget === 'high'
                ? 'You prefer done-for-you — the best fit is the Zero Effort package.'
                : ($budget === 'medium'
                    ? 'A medium budget balances guidance with cost.'
                    : 'A tight budget points to Self Effort — templates, checklist and one doubt call.'),
        ];

        return [
            'mode' => $mode,
            'reasons' => $reasons,
            'totalFreeHours' => $totalFreeHours,
        ];
    }

    public function planBuilder(): array
    {
        return [
            'structures' => $this->packages->structures(),
            'investments' => $this->packages->investments(),
            'presets' => $this->packages->presets(),
        ];
    }
}
