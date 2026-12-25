<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SesiJadwal extends Model
{
    protected $table = 'sesi_jadwals';

    protected $fillable = [
        'nama_sesi',
        'jam_mulai',
        'jam_selesai',
        'durasi_menit',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'durasi_menit' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function scopeActive($query): void
    {
        $query->where('is_active', true);
    }
}
