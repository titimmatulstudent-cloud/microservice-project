<?php

namespace App\Http\Controllers\Api;

use App\Models\Prodi;

class ProdiController extends BaseApiController
{
    protected string $modelClass = Prodi::class;

    protected array $searchable = ['id_sms', 'fakultas', 'nama_prodi'];

    protected array $filterable = ['id_sms', 'id_fakultas', 'fakultas', 'nama_prodi'];

    protected array $sortable = ['id_sms', 'id_fakultas', 'fakultas', 'nama_prodi'];

    protected string $defaultSort = 'id_sms';

    protected array $rules = [
        'id_sms' => ['required', 'string', 'max:50', 'unique:prodis,id_sms'],
        'id_fakultas' => ['required', 'integer'],
        'fakultas' => ['required', 'string', 'max:100'],
        'nama_prodi' => ['required', 'string', 'max:150'],
    ];
}
