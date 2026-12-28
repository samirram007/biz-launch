<?php

namespace App\Modules\Careers\Http\Controllers;

use App\Modules\Careers\Contracts\CareersServiceInterface;
use App\Modules\Careers\Facades\CareersFacade;
use App\Modules\Careers\Http\Requests\StoreApplicationRequest;
use App\Modules\Careers\Http\Resources\JobApplicationResource;
use App\Modules\Careers\Models\JobApplication;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class JobApplicationController extends Controller
{
    public function __construct(private CareersServiceInterface $careers) {}

    public function mine(Request $request): AnonymousResourceCollection
    {
        $perPage = max(1, min(50, (int) $request->query('per_page', 20)));
        $page = max(1, (int) $request->query('page', 1));

        $result = $this->careers->mine($request->user('api')->id, $perPage, $page);

        return JobApplicationResource::collection($result['items'])->additional([
            'meta' => $result['meta'],
        ]);
    }

    public function withdraw(Request $request, string $reference): JsonResponse
    {
        $application = $this->careers->withdraw($this->referenceId($reference), $request->user('api')->id);

        return (new JobApplicationResource($application))
            ->additional(['message' => 'You have withdrawn your application.'])
            ->response()
            ->setStatusCode(200);
    }

    private function referenceId(string $reference): int
    {
        $application = CareersFacade::applicationByReference($reference);

        if ($application === null) {
            abort(404, 'That application was not found.');
        }

        if ((int) $application->user_id !== (int) request()->user('api')->id) {
            abort(403, 'You can only withdraw your own application.');
        }

        return (int) $application->id;
    }
}