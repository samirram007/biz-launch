<?php

namespace App\Modules\Support\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SubmitSupportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'topic' => [
                'required',
                'string',
                'in:setup,compliance,website-crm,pricing,existing-order,other',
            ],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
        ];
    }
}
