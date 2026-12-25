<?php

namespace App\Http\Controllers\Api;

use App\Models\Dosen;

class DosenController extends BaseApiController
{
    protected string $modelClass = Dosen::class;

    protected array $searchable = ['id_penduduk', 'nidn', 'nama_penduduk', 'email', 'prodi', 'fakultas'];

    protected array $filterable = [
        'id_penduduk', 'nidn', 'nama_penduduk', 'jenis_kelamin', 'email',
        'id_fakultas', 'fakultas', 'id_sms', 'prodi', 'jabatan_pimpinan',
    ];

    protected array $sortable = ['id_penduduk', 'nidn', 'nama_penduduk', 'id_sms', 'prodi'];

    protected string $defaultSort = 'nama_penduduk';

    protected array $rules = [
        'id_penduduk' => ['required', 'string', 'max:50', 'unique:dosens,id_penduduk'],
        'telegram_id' => ['nullable', 'string', 'max:50'],
        'nidn' => ['nullable', 'string', 'max:30', 'unique:dosens,nidn'],
        'nama_penduduk' => ['required', 'string', 'max:150'],
        'gelar_depan' => ['nullable', 'string', 'max:30'],
        'gelar_belakang' => ['nullable', 'string', 'max:50'],
        'jenis_kelamin' => ['nullable', 'in:L,P'],
        'email' => ['nullable', 'email', 'max:150'],
        'no_hp' => ['nullable', 'string', 'max:30'],
        'id_fakultas' => ['nullable', 'integer'],
        'fakultas' => ['nullable', 'string', 'max:100'],
        'id_sms' => ['nullable', 'string', 'max:50', 'exists:prodis,id_sms'],
        'prodi' => ['nullable', 'string', 'max:150'],
        'jabatan_pimpinan' => ['nullable', 'string', 'max:100'],
        'signature_path' => ['nullable', 'string', 'max:255'],
    ];
}
