<?php

namespace App\Modules\Careers\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateApplicationStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'status' => ['required', 'in:new,reviewing,interview,offer,hired,rejected,withdrawn'],
            'note' => ['nullable', 'string', 'max:2000'],
        ];
    }
}