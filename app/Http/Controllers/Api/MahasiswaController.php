<?php

namespace App\Http\Controllers\Api;

use App\Models\Mahasiswa;

class MahasiswaController extends BaseApiController
{
    protected string $modelClass = Mahasiswa::class;

    protected array $searchable = ['nim', 'nik', 'nama', 'email', 'prodi', 'fakultas', 'wali'];

    protected array $filterable = [
        'nim', 'nik', 'nama', 'jenis_kelamin', 'email', 'tahun_masuk', 'tahun_keluar',
        'id_fakultas', 'fakultas', 'id_sms', 'prodi', 'id_kurikulum', 'id_wali', 'wali', 'nidn', 'semester',
    ];

    protected array $sortable = ['nim', 'nama', 'ipk', 'semester', 'tahun_masuk', 'prodi'];

    protected string $defaultSort = 'nama';

    protected array $rules = [
        'nim' => ['required', 'string', 'max:30', 'unique:mahasiswas,nim'],
        'nik' => ['nullable', 'string', 'max:30'],
        'telegram_id' => ['nullable', 'string', 'max:50'],
        'nama' => ['required', 'string', 'max:150'],
        'jenis_kelamin' => ['nullable', 'in:L,P'],
        'email' => ['nullable', 'email', 'max:150'],
        'no_hp' => ['nullable', 'string', 'max:30'],
        'tempat_lahir' => ['nullable', 'string', 'max:100'],
        'tanggal_lahir' => ['nullable', 'string', 'max:20'],
        'tahun_masuk' => ['nullable', 'string', 'max:10'],
        'tahun_keluar' => ['nullable', 'string', 'max:10'],
        'id_fakultas' => ['nullable', 'integer'],
        'fakultas' => ['nullable', 'string', 'max:100'],
        'id_sms' => ['nullable', 'string', 'max:50', 'exists:prodis,id_sms'],
        'prodi' => ['nullable', 'string', 'max:150'],
        'id_kurikulum' => ['nullable', 'string', 'max:30'],
        'id_wali' => ['nullable', 'string', 'max:50', 'exists:dosens,id_penduduk'],
        'wali' => ['nullable', 'string', 'max:150'],
        'nidn' => ['nullable', 'string', 'max:30'],
        'ipk' => ['nullable', 'numeric', 'min:0', 'max:4'],
        'sks_ketuntasan' => ['nullable', 'integer'],
        'semester' => ['nullable', 'integer'],
    ];
}
