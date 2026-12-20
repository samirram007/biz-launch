<?php

namespace App\Modules\Idea\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ListIdeasRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'in:strategy,product,operations,growth'],
        ];
    }
}
