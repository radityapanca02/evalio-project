<?php

namespace App\Http\Controllers;

use App\Models\Nilai;
use App\Models\SesiPenilaian;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class NilaiController extends Controller
{
    public function inputNilai(Request $request)
    {
        $user = $request->user();

        // Perbolehkan siswa dan guru untuk input nilai
        if (!$user->isSiswa() && !$user->isGuru()) {
            return response()->json([
                'success' => false,
                'message' => 'Hanya siswa dan guru yang dapat input nilai'
            ], 403);
        }

        $activeSession = SesiPenilaian::where('is_active', true)->first();

        if (!$activeSession) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak ada sesi penilaian aktif'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'absen_siswa' => 'required|integer|between:1,33',
            'nilai' => 'required|numeric|between:0,100'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        // Cek apakah absen sedang dinilai dalam sesi ini
        if (!in_array($request->absen_siswa, $activeSession->absen_dinilai)) {
            return response()->json([
                'success' => false,
                'message' => 'Absen ini tidak sedang dinilai dalam sesi aktif'
            ], 400);
        }

        // Cek apakah siswa dengan absen tersebut ada
        $siswa = User::where('absen', $request->absen_siswa)
            ->where('role', 'siswa')
            ->first();

        if (!$siswa) {
            return response()->json([
                'success' => false,
                'message' => 'Siswa dengan absen tersebut tidak ditemukan'
            ], 404);
        }

        // Jika user adalah siswa, cek apakah mencoba menilai dirinya sendiri
        if ($user->isSiswa() && $user->absen == $request->absen_siswa) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak boleh menilai diri sendiri'
            ], 400);
        }

        // Cek apakah sudah pernah memberi nilai
        $existingNilai = Nilai::where('siswa_id', $siswa->id)
            ->where('penilai_id', $user->id)
            ->first();

        if ($existingNilai) {
            return response()->json([
                'success' => false,
                'message' => 'Anda sudah memberikan nilai untuk siswa ini'
            ], 400);
        }

        $grade = $this->calculateGrade($request->nilai);

        $nilai = Nilai::create([
            'siswa_id' => $siswa->id,
            'penilai_id' => $user->id,
            'nilai' => $request->nilai,
            'grade' => $grade
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Nilai berhasil disimpan',
            'data' => $nilai
        ]);
    }

    public function getNilaiSaya(Request $request)
    {
        $user = $request->user();

        if ($user->isSiswa()) {
            return response()->json([
                'success' => false,
                'message' => 'Siswa tidak dapat melihat nilai sendiri'
            ], 403);
        }

        $nilai = Nilai::with(['siswa', 'penilai'])->get();

        return response()->json([
            'success' => true,
            'data' => $nilai
        ]);
    }

    public function getLeaderboard(Request $request)
    {
        $activeSession = SesiPenilaian::where('is_active', false)
            ->orderBy('ended_at', 'desc')
            ->first();

        if (!$activeSession) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak ada sesi yang telah berakhir'
            ], 400);
        }

        $leaderboard = User::where('role', 'siswa')
            ->withCount([
                'nilaiDiterima as total_nilai' => function ($query) {
                    $query->select(\DB::raw('COALESCE(AVG(nilai), 0)'));
                }
            ])
            ->get()
            ->map(function ($user) {
                $user->grade = $this->calculateGrade($user->total_nilai);
                return $user;
            })
            ->sortByDesc('total_nilai')
            ->values()
            ->map(function ($user, $index) {
                return [
                    'rank' => $index + 1,
                    'nis' => $user->nis,
                    'nama' => $user->nama,
                    'nilai' => round($user->total_nilai, 2),
                    'grade' => $user->grade
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $leaderboard
        ]);
    }

    private function calculateGrade($nilai)
    {
        if ($nilai >= 90)
            return 'S';
        if ($nilai >= 80)
            return 'A';
        if ($nilai >= 70)
            return 'B';
        if ($nilai >= 60)
            return 'C';
        return 'D';
    }
}