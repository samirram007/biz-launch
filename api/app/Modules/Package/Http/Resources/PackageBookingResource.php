<?php

namespace App\Modules\Package\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PackageBookingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'userId' => $this->user_id,
            'user' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $this->user->email,
            ]),
            'packageId' => $this->package_id,
            'packageName' => $this->package_name,
            'package' => $this->whenLoaded('package', fn () => $this->package ? [
                'id' => $this->package->id,
                'name' => $this->package->name,
                'price' => $this->package->price,
                'billing' => $this->package->billing,
            ] : null),
            'fullName' => $this->full_name,
            'email' => $this->email,
            'phone' => $this->phone,
            'businessName' => $this->business_name,
            'city' => $this->city,
            'notes' => $this->notes,
            'status' => $this->status,
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
