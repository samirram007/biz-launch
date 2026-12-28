<?php

namespace App\Modules\Careers\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;

class StoreApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'min:6', 'max:40'],
            'city' => ['required', 'string', 'min:2', 'max:120'],
            'experience_years' => ['required', 'integer', 'min:0', 'max:70'],
            'notice_period_days' => ['nullable', 'integer', 'min:0', 'max:3650'],
            'portfolio_url' => ['nullable', 'url:http,https', 'max:255'],
            'cover_note' => ['nullable', 'string', 'max:5000'],
            'resume' => [
                'required',
                'file',
                'max:5120',
                'mimes:pdf,doc,docx',
            ],
            'consent' => ['required', 'accepted'],
            'website' => ['nullable', 'string', 'max:200'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if ($this->filled('website')) {
                $validator->errors()->add('website', 'Invalid submission.');
            }

            $resume = $this->file('resume');

            if ($resume instanceof UploadedFile) {
                $mime = $resume->getMimeType();
                $allowed = [
                    'application/pdf',
                    'application/msword',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                ];

                if (! in_array($mime, $allowed, true)) {
                    $validator->errors()->add(
                        'resume',
                        'The resume must be a PDF, DOC or DOCX file.',
                    );
                }
            }

            if (
                ($this->input('experience_years') ?? null) !== null
                && $this->input('experience_years') > 70
            ) {
                $validator->errors()->add('experience_years', 'That experience is not a valid number.');
            }
        });
    }

    public function messages(): array
    {
        return [
            'resume.required' => 'Please add your resume to apply.',
            'resume.mimes' => 'The resume must be a PDF, DOC or DOCX file.',
            'resume.max' => 'The resume must be 5 MB or smaller.',
            'consent.required' => 'Please accept the privacy notice to apply.',
            'consent.accepted' => 'Please accept the privacy notice to apply.',
        ];
    }
}