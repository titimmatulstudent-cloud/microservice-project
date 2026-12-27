<?php

namespace App\Http\Controllers\Api;

use App\Models\Karyawan;

class KaryawanController extends BaseApiController
{
    protected string $modelClass = Karyawan::class;

    protected array $searchable = ['id_penduduk', 'nama_penduduk', 'email', 'no_hp', 'lembaga', 'struktur'];

    protected array $filterable = ['id_penduduk', 'telegram_id', 'id_lembaga', 'lembaga', 'id_struktur', 'struktur', 'email'];

    protected array $sortable = ['id_penduduk', 'nama_penduduk', 'id_lembaga', 'id_struktur'];

    protected array $relations = ['lembaga', 'strukturRel'];

    protected string $defaultSort = 'nama_penduduk';

    protected array $rules = [
        'id_penduduk' => ['required', 'string', 'max:50', 'unique:karyawans,id_penduduk'],
        'telegram_id' => ['nullable', 'string', 'max:50'],
        'nama_penduduk' => ['required', 'string', 'max:150'],
        'gelar_depan' => ['nullable', 'string', 'max:30'],
        'gelar_belakang' => ['nullable', 'string', 'max:50'],
        'email' => ['nullable', 'email', 'max:150'],
        'no_hp' => ['nullable', 'string', 'max:30'],
        'id_lembaga' => ['nullable', 'integer', 'exists:lembagas,id_lembaga'],
        'lembaga' => ['nullable', 'string', 'max:150'],
        'id_struktur' => ['nullable', 'string', 'max:50', 'exists:strukturs,id_struktur'],
        'struktur' => ['nullable', 'string', 'max:150'],
    ];
}
