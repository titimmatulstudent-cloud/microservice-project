<?php

namespace App\Http\Controllers\Api;

use App\Models\TahunAjaran;

class TahunAjaranController extends BaseApiController
{
    protected string $modelClass = TahunAjaran::class;

    protected array $searchable = ['id_smt', 'nm_smt'];

    protected array $filterable = ['id_smt', 'nm_smt', 'aktif'];

    protected array $sortable = ['id_smt', 'nm_smt', 'aktif'];

    protected string $defaultSort = 'id_smt';

    protected array $rules = [
        'id_smt' => ['required', 'string', 'max:10', 'unique:tahun_ajarans,id_smt'],
        'nm_smt' => ['required', 'string', 'max:50'],
        'aktif' => ['required', 'in:y,t,n'],
    ];
}
