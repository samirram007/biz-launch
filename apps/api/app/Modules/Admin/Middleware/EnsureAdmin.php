<?php

namespace App\Modules\Admin\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user('api');

        if (! $user || ! $user->is_admin) {
            return response()->json([
                'message' => 'Admin access is required.',
            ], 403);
        }

        return $next($request);
    }
}
