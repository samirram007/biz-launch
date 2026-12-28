<?php

namespace App\Modules\Careers\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateJobRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'min:3', 'max:160'],
            'department' => ['sometimes', 'required', 'string', 'max:120'],
            'location' => ['sometimes', 'required', 'string', 'max:120'],
            'work_mode' => ['sometimes', 'required', 'in:onsite,hybrid,remote'],
            'employment_type' => ['sometimes', 'required', 'in:full_time,part_time,contract,internship'],
            'experience_min' => ['nullable', 'integer', 'min:0', 'max:70'],
            'experience_max' => ['nullable', 'integer', 'min:0', 'max:70'],
            'salary_min' => ['nullable', 'integer', 'min:0'],
            'salary_max' => ['nullable', 'integer', 'min:0'],
            'salary_period' => ['sometimes', 'in:month,year'],
            'summary' => ['sometimes', 'required', 'string', 'min:20', 'max:2000'],
            'description' => ['sometimes', 'required', 'string', 'min:50'],
            'responsibilities' => ['nullable', 'array'],
            'responsibilities.*' => ['string', 'max:1000'],
            'requirements' => ['nullable', 'array'],
            'requirements.*' => ['string', 'max:1000'],
            'nice_to_have' => ['nullable', 'array'],
            'nice_to_have.*' => ['string', 'max:1000'],
            'openings_count' => ['nullable', 'integer', 'min:1', 'max:100'],
            'status' => ['sometimes', 'required', 'in:draft,published,closed'],
            'published_at' => ['nullable', 'date'],
            'closes_at' => ['nullable', 'date'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $data = $this->validated();

            if (
                isset($data['experience_min'], $data['experience_max'])
                && (int) $data['experience_min'] > (int) $data['experience_max']
            ) {
                $validator->errors()->add('experience_max', 'The maximum experience cannot be lower than the minimum.');
            }

            if (
                isset($data['salary_min'], $data['salary_max'])
                && (int) $data['salary_min'] > (int) $data['salary_max']
            ) {
                $validator->errors()->add('salary_max', 'The maximum salary cannot be lower than the minimum.');
            }

        });
    }
}