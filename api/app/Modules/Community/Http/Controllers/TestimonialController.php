<?php

namespace App\Modules\Community\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Community\Http\Resources\TestimonialResource;
use App\Modules\Community\Models\Testimonial;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TestimonialController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $testimonials = Testimonial::query()
            ->with('user:id,name')
            ->where('status', 'approved')
            ->latest('id')
            ->get();

        return TestimonialResource::collection($testimonials);
    }

    public function mine(Request $request): AnonymousResourceCollection
    {
        $testimonials = Testimonial::query()
            ->with('user:id,name')
            ->where('user_id', $request->user('api')->id)
            ->latest('id')
            ->get();

        return TestimonialResource::collection($testimonials);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'title' => ['nullable', 'string', 'max:160'],
            'body' => ['required', 'string', 'min:10', 'max:3000'],
        ]);

        $testimonial = Testimonial::query()->create([
            'user_id' => $request->user('api')->id,
            'rating' => $data['rating'],
            'title' => $data['title'] ?? null,
            'body' => $data['body'],
            'status' => 'pending',
        ]);

        $testimonial->load('user:id,name');

        return (new TestimonialResource($testimonial))
            ->additional(['message' => 'Thanks! Your testimonial is waiting for approval.'])
            ->response()
            ->setStatusCode(201);
    }
}
