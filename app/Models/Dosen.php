<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Dosen extends Model
{
    protected $table = 'dosens';

    protected $primaryKey = 'id_penduduk';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_penduduk',
        'telegram_id',
        'nidn',
        'nama_penduduk',
        'gelar_depan',
        'gelar_belakang',
        'jenis_kelamin',
        'email',
        'no_hp',
        'id_fakultas',
        'fakultas',
        'id_sms',
        'prodi',
        'jabatan_pimpinan',
        'signature_path',
    ];

    protected function casts(): array
    {
        return [
            'id_fakultas' => 'integer',
        ];
    }

    public function prodiRel(): BelongsTo
    {
        return $this->belongsTo(Prodi::class, 'id_sms', 'id_sms');
    }

    public function mahasiswaWalis(): HasMany
    {
        return $this->hasMany(Mahasiswa::class, 'id_wali', 'id_penduduk');
    }
}
