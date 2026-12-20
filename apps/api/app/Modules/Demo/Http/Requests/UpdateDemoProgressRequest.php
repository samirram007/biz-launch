<?php

namespace App\Modules\Demo\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDemoProgressRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $input = $this->all();
        $mapped = [];

        if (array_key_exists('doneCount', $input) && ! array_key_exists('done_count', $input)) {
            $mapped['done_count'] = $input['doneCount'];
        }

        if (array_key_exists('selectedId', $input) && ! array_key_exists('selected_id', $input)) {
            $mapped['selected_id'] = $input['selectedId'];
        }

        if ($mapped !== []) {
            $this->merge($mapped);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'done_count' => ['required', 'integer', 'min:0'],
            'selected_id' => ['nullable', 'string', 'max:100'],
            'checked' => ['nullable', 'array'],
            'checked.*' => ['string', 'max:150'],
        ];
    }
}
