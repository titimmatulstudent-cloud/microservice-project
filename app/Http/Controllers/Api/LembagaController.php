<?php

namespace App\Http\Controllers\Api;

use App\Models\Lembaga;

class LembagaController extends BaseApiController
{
    protected string $modelClass = Lembaga::class;

    protected array $searchable = ['lembaga', 'singkatan'];

    protected array $filterable = ['id_lembaga', 'lembaga', 'singkatan'];

    protected array $sortable = ['id_lembaga', 'lembaga', 'singkatan'];

    protected string $defaultSort = 'id_lembaga';

    protected array $rules = [
        'id_lembaga' => ['required', 'integer', 'unique:lembagas,id_lembaga'],
        'lembaga' => ['required', 'string', 'max:150'],
        'singkatan' => ['required', 'string', 'max:20'],
    ];
}
