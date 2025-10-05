<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'nis',
        'nama',
        'absen',
        'role',
        'password',
        'is_logged_in'
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'is_logged_in' => 'boolean',
    ];

    public function nilaiDiberikan()
    {
        return $this->hasMany(Nilai::class, 'penilai_id');
    }

    public function nilaiDiterima()
    {
        return $this->hasMany(Nilai::class, 'siswa_id');
    }

    public function isAdmin()
    {
        return $this->role === 'admin';
    }

    public function isGuru()
    {
        return $this->role === 'guru';
    }

    public function isSiswa()
    {
        return $this->role === 'siswa';
    }
}