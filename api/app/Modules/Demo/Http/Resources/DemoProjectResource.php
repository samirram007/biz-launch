<?php

namespace App\Modules\Demo\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DemoProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'name' => $this->name,
            'owner' => $this->owner,
            'consultant' => $this->consultant,
            'package' => $this->package,
            'promise' => $this->promise,
            'launchBy' => $this->launch_by,
            'initialDone' => (int) $this->initial_done,
            'steps' => $this->steps ?? [],
            'documents' => $this->documents ?? [],
            'messages' => $this->messages ?? [],
        ];
    }
}
