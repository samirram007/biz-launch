<?php

namespace App\Modules\Business\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ListBusinessesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('early') && in_array($this->input('early'), [true, 1, 'true'], true)) {
            $this->merge(['early' => '1']);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'in:local,food,agriculture,supply-chain,import-export,digital'],
            'early' => ['nullable', 'in:1'],
            'risk' => ['nullable', 'string', 'in:low,medium'],
            'effort' => ['nullable', 'string', 'in:part-time,full-time'],
            'budget' => ['nullable', 'string', 'in:starter,mid,high'],
        ];
    }
}
