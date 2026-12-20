<?php

namespace App\Modules\Roadmap\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRoadmapProgressRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'done' => ['required', 'array'],
            'done.*' => ['string', 'max:150'],
        ];
    }
}
