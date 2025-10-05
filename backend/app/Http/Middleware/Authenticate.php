<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;

class Authenticate
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->header('Authorization');
        
        if (!$token) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized - Token tidak ditemukan'
            ], 401);
        }

        // Remove 'Bearer ' prefix
        $token = str_replace('Bearer ', '', $token);
        
        // Find token
        $accessToken = PersonalAccessToken::findToken($token);
        
        if (!$accessToken) {
            return response()->json([
                'success' => false,
                'message' => 'Token tidak valid'
            ], 401);
        }

        $user = $accessToken->tokenable;
        
        // Check if user is logged in
        if (!$user || !$user->is_logged_in) {
            return response()->json([
                'success' => false,
                'message' => 'Session tidak valid atau sudah logout'
            ], 401);
        }

        // Set user to auth
        auth()->setUser($user);
        
        return $next($request);
    }
}