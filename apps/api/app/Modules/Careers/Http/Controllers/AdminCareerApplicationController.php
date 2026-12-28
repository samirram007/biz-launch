<?php

namespace App\Modules\Careers\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Models\User;
use App\Modules\Careers\Contracts\CareersServiceInterface;
use App\Modules\Careers\Http\Requests\AddNoteRequest;
use App\Modules\Careers\Http\Requests\UpdateApplicationStatusRequest;
use App\Modules\Careers\Http\Resources\JobApplicationResource;
use App\Modules\Careers\Models\JobOpening;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AdminCareerApplicationController extends Controller
{
    public function __construct(private CareersServiceInterface $careers) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = max(1, min(50, (int) $request->query('per_page', 15)));
        $page = max(1, (int) $request->query('page', 1));

        $result = $this->careers->applications($this->filters($request), $perPage, $page);

        return JobApplicationResource::collection($result['items'])->additional([
            'meta' => $result['meta'],
            'options' => [
                'jobs' => JobOpening::query()
                    ->has('applications')
                    ->orderBy('title')
                    ->get(['id', 'title', 'location']),
                'statuses' => ['new', 'reviewing', 'interview', 'offer', 'hired', 'rejected', 'withdrawn'],
            ],
        ]);
    }

    public function show(int $id): JobApplicationResource
    {
        return new JobApplicationResource($this->careers->showApplication($id));
    }

    public function updateStatus(UpdateApplicationStatusRequest $request, int $id): JobApplicationResource
    {
        $application = $this->careers->updateApplicationStatus(
            $id,
            $request->validated('status'),
            $request->user('api')->id,
            $request->validated('note'),
        );

        return new JobApplicationResource($application);
    }

    public function addNote(AddNoteRequest $request, int $id): JsonResponse
    {
        $application = $this->careers->addNote(
            $id,
            $request->validated('note'),
            $request->user('api')->id,
        );

        return (new JobApplicationResource($application))
            ->additional(['message' => 'Note added.'])
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->careers->eraseApplication($id);

        return response()->json(['message' => 'Application and its resume were erased.']);
    }

    public function resume(int $id): BinaryFileResponse
    {
        $application = $this->careers->showApplication($id);

        $path = $application->resume_path;
        abort_unless($path !== null && Storage::disk('local')->exists($path), 404, 'The stored resume was not found.');

        $mime = $application->resume_mime ?: 'application/octet-stream';
        $name = str_replace(['"', "\r", "\n"], '', (string) $application->resume_original_name);

        return response()->download(Storage::disk('local')->path($path), $name, [
            'Content-Type' => $mime,
            'Content-Disposition' => 'attachment; filename="'.$name.'"',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    private function filters(Request $request): array
    {
        return array_filter(
            $request->only(['job_opening_id', 'status', 'q']),
            fn ($value) => $value !== null && $value !== '',
        );
    }
}