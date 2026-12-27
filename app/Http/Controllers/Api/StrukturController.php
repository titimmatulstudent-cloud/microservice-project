<?php

namespace App\Http\Controllers\Api;

use App\Models\Struktur;

class StrukturController extends BaseApiController
{
    protected string $modelClass = Struktur::class;

    protected array $searchable = ['id_struktur', 'struktur'];

    protected array $filterable = ['id_struktur', 'id_lembaga', 'struktur'];

    protected array $sortable = ['id_struktur', 'id_lembaga', 'struktur'];

    protected array $relations = ['lembaga'];

    protected string $defaultSort = 'id_struktur';

    protected array $rules = [
        'id_struktur' => ['required', 'string', 'max:50', 'unique:strukturs,id_struktur'],
        'id_lembaga' => ['required', 'integer', 'exists:lembagas,id_lembaga'],
        'struktur' => ['required', 'string', 'max:150'],
    ];
}
