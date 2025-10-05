<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AdminOrGuruMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();
        
        if (!$user || (!$user->isAdmin() && !$user->isGuru())) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized. Admin atau Guru access required.'
            ], 403);
        }

        return $next($request);
    }
}