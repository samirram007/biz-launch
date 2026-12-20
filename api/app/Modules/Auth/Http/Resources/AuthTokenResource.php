<?php

namespace App\Modules\Auth\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AuthTokenResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'accessToken' => $this->resource['token'],
            'tokenType' => 'bearer',
            'expiresIn' => $this->resource['expiresIn'],
            'user' => new UserResource($this->resource['user']),
        ];
    }
}
