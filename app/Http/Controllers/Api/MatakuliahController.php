<?php

namespace App\Http\Controllers\Api;

use App\Models\Matakuliah;

class MatakuliahController extends BaseApiController
{
    protected string $modelClass = Matakuliah::class;

    protected array $searchable = ['id_matkul', 'kode_matkul', 'nama_matkul', 'prodi', 'nama_kurikulum'];

    protected array $filterable = [
        'id_matkul', 'kode_matkul', 'nama_matkul', 'id_sms', 'prodi',
        'id_kurikulum', 'nama_kurikulum', 'semester', 'id_matkul_prasyarat',
    ];

    protected array $sortable = ['id_matkul', 'kode_matkul', 'nama_matkul', 'semester', 'sks_mk'];

    protected string $defaultSort = 'kode_matkul';

    protected array $rules = [
        'id_matkul' => ['required', 'string', 'max:30', 'unique:matakuliahs,id_matkul'],
        'kode_matkul' => ['required', 'string', 'max:30'],
        'nama_matkul' => ['required', 'string', 'max:150'],
        'sks_mk' => ['nullable', 'numeric', 'min:0'],
        'sks_tm' => ['nullable', 'numeric', 'min:0'],
        'sks_prak' => ['nullable', 'numeric', 'min:0'],
        'sks_prak_lap' => ['nullable', 'numeric', 'min:0'],
        'id_sms' => ['nullable', 'string', 'max:50', 'exists:prodis,id_sms'],
        'prodi' => ['nullable', 'string', 'max:150'],
        'id_kurikulum' => ['nullable', 'string', 'max:30'],
        'nama_kurikulum' => ['nullable', 'string', 'max:100'],
        'semester' => ['nullable', 'integer'],
        'id_matkul_prasyarat' => ['nullable', 'string', 'max:30', 'exists:matakuliahs,id_matkul'],
    ];
}
