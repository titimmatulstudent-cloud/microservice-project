<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PengajuanLab extends Model
{
    protected $table = 'pengajuan_labs';

    protected $fillable = [
        'kode_pengajuan',
        'nim',
        'id_sms',
        'id_smt',
        'id_matkul',
        'laboratorium_id',
        'sesi_jadwal_id',
        'tanggal_pinjam',
        'jumlah_peserta',
        'keperluan',
        'berkas_pendukung_path',
        'status',
        'is_slot_booked',
        'nomor_surat',
        'verification_token',
        'pdf_path',
    ];

    protected function casts(): array
    {
        return [
            'laboratorium_id' => 'integer',
            'sesi_jadwal_id' => 'integer',
            'tanggal_pinjam' => 'date',
            'jumlah_peserta' => 'integer',
            'is_slot_booked' => 'boolean',
        ];
    }

    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'nim', 'nim');
    }

    public function prodi(): BelongsTo
    {
        return $this->belongsTo(Prodi::class, 'id_sms', 'id_sms');
    }

    public function tahunAjaran(): BelongsTo
    {
        return $this->belongsTo(TahunAjaran::class, 'id_smt', 'id_smt');
    }

    public function matakuliah(): BelongsTo
    {
        return $this->belongsTo(Matakuliah::class, 'id_matkul', 'id_matkul');
    }

    public function laboratorium(): BelongsTo
    {
        return $this->belongsTo(Laboratorium::class, 'laboratorium_id');
    }

    public function sesiJadwal(): BelongsTo
    {
        return $this->belongsTo(SesiJadwal::class, 'sesi_jadwal_id');
    }
}
