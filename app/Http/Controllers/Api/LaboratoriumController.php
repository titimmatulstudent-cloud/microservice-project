<?php

namespace App\Http\Controllers\Api;

use App\Models\Laboratorium;

class LaboratoriumController extends BaseApiController
{
    protected string $modelClass = Laboratorium::class;

    protected array $searchable = ['kode_lab', 'nama_lab', 'gedung', 'lantai'];

    protected array $filterable = ['kode_lab', 'nama_lab', 'gedung', 'lantai', 'kapasitas', 'is_active'];

    protected array $sortable = ['id', 'kode_lab', 'nama_lab', 'gedung', 'lantai', 'kapasitas', 'is_active', 'created_at'];

    protected array $rules = [
        'kode_lab' => ['required', 'string', 'max:20', 'unique:laboratoriums,kode_lab'],
        'nama_lab' => ['required', 'string', 'max:150'],
        'gedung' => ['required', 'string', 'max:50'],
        'lantai' => ['required', 'string', 'max:20'],
        'kapasitas' => ['required', 'integer', 'min:0'],
        'is_active' => ['boolean'],
    ];
}
