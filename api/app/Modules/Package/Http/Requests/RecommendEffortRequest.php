<?php

namespace App\Modules\Package\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RecommendEffortRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $input = $this->all();
        $mapped = [];

        if (array_key_exists('hoursPerWeek', $input) && ! array_key_exists('hours_per_week', $input)) {
            $mapped['hours_per_week'] = $input['hoursPerWeek'];
        }

        if (array_key_exists('launchDays', $input) && ! array_key_exists('launch_days', $input)) {
            $mapped['launch_days'] = $input['launchDays'];
        }

        if ($mapped !== []) {
            $this->merge($mapped);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'hours_per_week' => ['required', 'integer', 'min:1', 'max:60'],
            'launch_days' => ['required', 'integer', 'in:15,21,30'],
            'budget' => ['required', 'string', 'in:low,medium,high'],
        ];
    }
}
