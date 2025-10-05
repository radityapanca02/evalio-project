<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AntiDevTools
{
    public function handle(Request $request, Closure $next)
    {
        $userAgent = $request->header('User-Agent');
        
        if (str_contains($userAgent, 'DevTools') || 
            str_contains($userAgent, 'Chrome DevTools')) {
            abort(403, 'Akses ditolak');
        }

        return $next($request);
    }
}