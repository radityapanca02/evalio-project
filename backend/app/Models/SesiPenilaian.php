<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SesiPenilaian extends Model
{
    use HasFactory;

    protected $table = 'sesi_penilaians';

    protected $fillable = [
        'nama_sesi',
        'absen_dinilai',
        'is_active',
        'ended_at'
    ];

    protected $casts = [
        'absen_dinilai' => 'array',
        'is_active' => 'boolean',
        'ended_at' => 'datetime'
    ];

    public function getAbsenDinilaiAttribute($value)
    {
        return json_decode($value, true) ?? [];
    }

    public function setAbsenDinilaiAttribute($value)
    {
        $this->attributes['absen_dinilai'] = json_encode($value);
    }
}