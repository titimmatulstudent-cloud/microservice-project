<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Mahasiswa extends Model
{
    protected $table = 'mahasiswas';

    protected $primaryKey = 'nim';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'nim',
        'nik',
        'telegram_id',
        'nama',
        'jenis_kelamin',
        'email',
        'no_hp',
        'tempat_lahir',
        'tanggal_lahir',
        'tahun_masuk',
        'tahun_keluar',
        'id_fakultas',
        'fakultas',
        'id_sms',
        'prodi',
        'id_kurikulum',
        'id_wali',
        'wali',
        'nidn',
        'ipk',
        'sks_ketuntasan',
        'semester',
    ];

    protected function casts(): array
    {
        return [
            'ipk' => 'decimal:2',
            'sks_ketuntasan' => 'integer',
            'semester' => 'integer',
            'id_fakultas' => 'integer',
        ];
    }

    public function prodiRel(): BelongsTo
    {
        return $this->belongsTo(Prodi::class, 'id_sms', 'id_sms');
    }

    public function waliDosen(): BelongsTo
    {
        return $this->belongsTo(Dosen::class, 'id_wali', 'id_penduduk');
    }
}
