<?php

namespace App\Http\Controllers;

use App\Models\SesiPenilaian;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SesiPenilaianController extends Controller
{
    public function index(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $sessions = SesiPenilaian::orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $sessions
        ]);
    }

    public function store(Request $request)
    {
        if (!$request->user()->isAdmin() && !$request->user()->isGuru()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'nama_sesi' => 'required|string|max:255',
            'absen_dinilai' => 'required|array',
            'absen_dinilai.*' => 'integer|between:1,33'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        // Validasi: Cek apakah semua absen yang dipilih ada di database
        $absenTidakValid = [];
        $siswaTersedia = User::where('role', 'siswa')
            ->whereIn('absen', $request->absen_dinilai)
            ->pluck('absen')
            ->toArray();

        foreach ($request->absen_dinilai as $absen) {
            if (!in_array($absen, $siswaTersedia)) {
                $absenTidakValid[] = $absen;
            }
        }

        if (!empty($absenTidakValid)) {
            return response()->json([
                'success' => false,
                'message' => 'Beberapa absen tidak ditemukan dalam database',
                'data' => [
                    'absen_tidak_valid' => $absenTidakValid,
                    'absen_valid' => $siswaTersedia
                ]
            ], 422);
        }

        // Validasi: Cek apakah ada sesi aktif
        $activeSession = SesiPenilaian::where('is_active', true)->first();
        if ($activeSession) {
            return response()->json([
                'success' => false,
                'message' => 'Masih ada sesi aktif. Harakhiri sesi aktif terlebih dahulu.',
                'data' => $activeSession
            ], 422);
        }

        // Nonaktifkan semua sesi sebelumnya (jika ada)
        SesiPenilaian::where('is_active', true)->update(['is_active' => false]);

        $session = SesiPenilaian::create([
            'nama_sesi' => $request->nama_sesi,
            'absen_dinilai' => $request->absen_dinilai,
            'is_active' => true
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Sesi penilaian berhasil dibuat',
            'data' => $session
        ], 201);
    }

    public function update(Request $request, $id)
    {
        if (!$request->user()->isAdmin() && !$request->user()->isGuru()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $session = SesiPenilaian::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'nama_sesi' => 'sometimes|required|string|max:255',
            'absen_dinilai' => 'sometimes|required|array',
            'absen_dinilai.*' => 'integer|between:1,33'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        // Validasi absen jika ada update absen_dinilai
        if ($request->has('absen_dinilai')) {
            $absenTidakValid = [];
            $siswaTersedia = User::where('role', 'siswa')
                ->whereIn('absen', $request->absen_dinilai)
                ->pluck('absen')
                ->toArray();

            foreach ($request->absen_dinilai as $absen) {
                if (!in_array($absen, $siswaTersedia)) {
                    $absenTidakValid[] = $absen;
                }
            }

            if (!empty($absenTidakValid)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Beberapa absen tidak ditemukan dalam database',
                    'data' => [
                        'absen_tidak_valid' => $absenTidakValid,
                        'absen_valid' => $siswaTersedia
                    ]
                ], 422);
            }
        }

        $session->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Sesi penilaian berhasil diupdate',
            'data' => $session
        ]);
    }

    public function endSession(Request $request, $id)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $session = SesiPenilaian::findOrFail($id);
        $session->update([
            'is_active' => false,
            'ended_at' => now()
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Sesi penilaian berhasil diakhiri'
        ]);
    }

    public function getActiveSession(Request $request)
    {
        $session = SesiPenilaian::where('is_active', true)->first();

        return response()->json([
            'success' => true,
            'data' => $session
        ]);
    }

    public function getAvailableAbsen()
    {
        $siswaTersedia = User::where('role', 'siswa')
            ->whereNotNull('absen')
            ->where('absen', '>=', 1)
            ->where('absen', '<=', 33)
            ->orderBy('absen')
            ->pluck('absen')
            ->toArray();

        return response()->json([
            'success' => true,
            'data' => [
                'absen_tersedia' => $siswaTersedia,
                'total_siswa' => count($siswaTersedia)
            ]
        ]);
    }
}