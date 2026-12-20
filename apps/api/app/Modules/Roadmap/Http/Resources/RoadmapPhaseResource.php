<?php

namespace App\Modules\Roadmap\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RoadmapPhaseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'when' => $this->period,
            'title' => $this->title,
            'emoji' => $this->emoji,
            'summary' => $this->summary,
            'focus' => $this->focus ?? [],
            'milestones' => $this->whenLoaded(
                'milestones',
                fn () => $this->milestones->map(fn ($milestone) => [
                    'id' => $milestone->milestone_key,
                    'label' => $milestone->label,
                ])->values()->all(),
            ),
            'kpis' => $this->kpis ?? [],
        ];
    }
}
