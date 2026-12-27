<?php

namespace App\Http\Controllers\Api;

use App\Models\PengajuanLab;

class PengajuanLabController extends BaseApiController
{
    protected string $modelClass = PengajuanLab::class;

    protected array $searchable = ['kode_pengajuan', 'nim', 'nomor_surat', 'keperluan', 'status'];

    protected array $filterable = [
        'kode_pengajuan', 'nim', 'id_sms', 'id_smt', 'id_matkul', 'laboratorium_id',
        'sesi_jadwal_id', 'tanggal_pinjam', 'status', 'is_slot_booked', 'nomor_surat', 'verification_token',
    ];

    protected array $sortable = ['id', 'kode_pengajuan', 'nim', 'tanggal_pinjam', 'status', 'created_at'];

    protected array $relations = ['mahasiswa', 'prodi', 'tahunAjaran', 'matakuliah', 'laboratorium', 'sesiJadwal'];

    protected string $defaultSort = 'created_at';

    protected array $rules = [
        'kode_pengajuan' => ['required', 'string', 'max:50', 'unique:pengajuan_labs,kode_pengajuan'],
        'nim' => ['required', 'string', 'max:30', 'exists:mahasiswas,nim'],
        'id_sms' => ['required', 'string', 'max:50', 'exists:prodis,id_sms'],
        'id_smt' => ['required', 'string', 'max:10', 'exists:tahun_ajarans,id_smt'],
        'id_matkul' => ['nullable', 'string', 'max:30', 'exists:matakuliahs,id_matkul'],
        'laboratorium_id' => ['required', 'integer', 'exists:laboratoriums,id'],
        'sesi_jadwal_id' => ['required', 'integer', 'exists:sesi_jadwals,id'],
        'tanggal_pinjam' => ['required', 'date'],
        'jumlah_peserta' => ['required', 'integer', 'min:1'],
        'keperluan' => ['required', 'string'],
        'berkas_pendukung_path' => ['nullable', 'string', 'max:255'],
        'status' => ['nullable', 'in:menunggu_review,disetujui,ditolak'],
        'is_slot_booked' => ['nullable', 'boolean'],
        'nomor_surat' => ['nullable', 'string', 'max:100', 'unique:pengajuan_labs,nomor_surat'],
        'verification_token' => ['nullable', 'uuid', 'unique:pengajuan_labs,verification_token'],
        'pdf_path' => ['nullable', 'string', 'max:255'],
    ];
}
