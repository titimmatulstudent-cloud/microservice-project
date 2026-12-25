<?php

namespace App\Http\Controllers\Api;

use App\Models\TataNaskahConfig;

class TataNaskahConfigController extends BaseApiController
{
    protected string $modelClass = TataNaskahConfig::class;

    protected array $searchable = ['format_nomor', 'updated_by'];

    protected array $filterable = ['id_lembaga', 'nomor_urut_terakhir', 'tahun_aktif', 'is_active', 'updated_by'];

    protected array $sortable = ['id', 'id_lembaga', 'nomor_urut_terakhir', 'tahun_aktif', 'is_active', 'created_at', 'updated_at'];

    protected array $relations = ['lembaga'];

    protected array $rules = [
        'id_lembaga' => ['required', 'integer', 'exists:lembagas,id_lembaga'],
        'format_nomor' => ['required', 'string', 'max:100'],
        'nomor_urut_terakhir' => ['integer', 'min:0'],
        'tahun_aktif' => ['required', 'integer', 'digits:4'],
        'kop_header_path' => ['nullable', 'string', 'max:255'],
        'stempel_path' => ['nullable', 'string', 'max:255'],
        'is_active' => ['boolean'],
        'updated_by' => ['nullable', 'string', 'max:50'],
    ];
}
