<?php

namespace App\Modules\Package\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Package\Http\Resources\PackageBookingResource;
use App\Modules\Package\Models\Package;
use App\Modules\Package\Models\PackageBooking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BookingController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $bookings = PackageBooking::query()
            ->with(['package', 'user:id,name,email'])
            ->where('user_id', $request->user('api')->id)
            ->latest('id')
            ->get();

        return PackageBookingResource::collection($bookings);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'package_id' => ['required', 'string', 'exists:packages,id'],
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:40'],
            'business_name' => ['nullable', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:3000'],
        ]);

        $package = Package::query()->findOrFail($data['package_id']);

        $booking = PackageBooking::query()->create([
            'user_id' => $request->user('api')->id,
            'package_id' => $package->id,
            'package_name' => $package->name,
            'full_name' => $data['full_name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'business_name' => $data['business_name'] ?? null,
            'city' => $data['city'],
            'notes' => $data['notes'] ?? null,
            'status' => 'pending',
        ]);

        $booking->load(['package', 'user:id,name,email']);

        return (new PackageBookingResource($booking))
            ->additional(['message' => 'Booking received. Our team will contact you soon.'])
            ->response()
            ->setStatusCode(201);
    }

    public function destroy(Request $request, int $bookingId): JsonResponse
    {
        $booking = PackageBooking::query()
            ->where('user_id', $request->user('api')->id)
            ->findOrFail($bookingId);

        abort_if($booking->status !== 'pending', 422, 'Only pending bookings can be cancelled.');

        $booking->delete();

        return response()->json(['message' => 'Booking cancelled.']);
    }
}
