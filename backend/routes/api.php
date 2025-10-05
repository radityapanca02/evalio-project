<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\NilaiController;
use App\Http\Controllers\SesiPenilaianController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('/csrf-token', [AuthController::class, 'getCsrfToken']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Nilai Routes
    Route::post('/nilai/input', [NilaiController::class, 'inputNilai']);
    Route::get('/nilai', [NilaiController::class, 'getNilaiSaya']);
    Route::get('/leaderboard', [NilaiController::class, 'getLeaderboard']);
    
    // Sesi Routes
    Route::get('/sesi/active', [SesiPenilaianController::class, 'getActiveSession']);
    Route::get('/sesi/available-absen', [SesiPenilaianController::class, 'getAvailableAbsen']);

    // Admin Routes
    Route::middleware('admin')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::post('/users/{id}/reset-login', [UserController::class, 'resetLogin']);
        Route::apiResource('sesi', SesiPenilaianController::class);
        Route::post('/sesi/{id}/end', [SesiPenilaianController::class, 'endSession']);
        Route::get('/sesi/available-absen', [SesiPenilaianController::class, 'getAvailableAbsen']);
    });
});