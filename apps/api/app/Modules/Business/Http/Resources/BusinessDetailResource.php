<?php

namespace App\Modules\Business\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BusinessDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $business = (new BusinessResource($this->resource))->resolve($request);

        return array_merge($business, [
            'playbook' => $this->whenLoaded('playbook', fn () => [
                'intro' => $this->playbook->intro,
                'startWindow' => $this->playbook->start_window,
                'licenses' => $this->playbook->licenses,
                'skills' => $this->playbook->skills,
                'dayOneKit' => $this->playbook->day_one_kit,
                'customers' => $this->playbook->customers,
                'setupSteps' => $this->playbook->setup_steps,
                'growth' => $this->playbook->growth,
                'risks' => $this->playbook->risks,
                'weeklyRoutine' => $this->playbook->weekly_routine,
                'successSignals' => $this->playbook->success_signals,
                'workingCapitalNote' => $this->playbook->working_capital_note,
            ]),
            'relatedBusinesses' => $this->whenLoaded(
                'relatedBusinesses',
                fn () => BusinessResource::collection($this->relatedBusinesses),
            ),
        ]);
    }
}
