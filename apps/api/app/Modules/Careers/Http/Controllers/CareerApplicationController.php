<?php

namespace App\Modules\Careers\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Careers\Contracts\CareersServiceInterface;
use App\Modules\Careers\Http\Requests\StoreApplicationRequest;
use App\Modules\Careers\Http\Resources\JobApplicationResource;
use App\Modules\Careers\Models\JobApplication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CareerApplicationController extends Controller
{
    public function __construct(private CareersServiceInterface $careers) {}

    public function store(string $slug, StoreApplicationRequest $request): JsonResponse
    {
        $file = $request->file('resume');
        $resumePath = null;

        try {
            $application = DB::transaction(function () use ($request, $file, $slug, &$resumePath) {
                $resumePath = $file instanceof UploadedFile
                    ? $file->store('careers/resumes', 'local')
                    : null;

                $data = $request->validated();

                $userId = $request->user('api')?->id;

                $application = $this->careers->apply($slug, [
                    'reference' => $this->newReference(),
                    'name' => $data['name'],
                    'email' => strtolower($data['email']),
                    'phone' => $data['phone'],
                    'city' => $data['city'],
                    'experience_years' => (int) $data['experience_years'],
                    'notice_period_days' => isset($data['notice_period_days']) ? (int) $data['notice_period_days'] : null,
                    'portfolio_url' => $data['portfolio_url'] ?? null,
                    'cover_note' => $data['cover_note'] ?? null,
                    'resume_path' => $resumePath,
                    'resume_original_name' => $file?->getClientOriginalName(),
                    'resume_mime' => $file?->getMimeType() ?? $file?->getClientMimeType() ?? 'application/octet-stream',
                    'resume_size' => (int) ($file?->getSize() ?? 0),
                    'consented_at' => now(),
            ]);
                $application->forceFill(['user_id' => $userId])->save();

                return $application;
            });
        } catch (\Throwable $exception) {
            if ($resumePath !== null) {
                Storage::disk('local')->delete($resumePath);
            }

            throw $exception;
        }

        try {
            Mail::to($application->email)->send(new \App\Modules\Careers\Mail\ApplicationReceivedMail($application));
        } catch (\Throwable $exception) {
            report($exception);
        }

        return (new JobApplicationResource($application))
            ->additional([
                'message' => 'Your application was sent. Keep your reference number.',
            ])
            ->response()
            ->setStatusCode(201);
    }

    private function newReference(): string
    {
        $reference = 'AP-'.strtoupper(Str::random(10));

        return JobApplication::query()->where('reference', $reference)->exists()
            ? $this->newReference()
            : $reference;
    }
}