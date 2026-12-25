<?php

namespace App\Http\Controllers\Api;

use App\Models\SesiJadwal;

class SesiJadwalController extends BaseApiController
{
    protected string $modelClass = SesiJadwal::class;

    protected array $searchable = ['nama_sesi', 'jam_mulai', 'jam_selesai'];

    protected array $filterable = ['nama_sesi', 'jam_mulai', 'jam_selesai', 'durasi_menit', 'is_active'];

    protected array $sortable = ['id', 'nama_sesi', 'jam_mulai', 'jam_selesai', 'durasi_menit', 'is_active', 'created_at'];

    protected array $rules = [
        'nama_sesi' => ['required', 'string', 'max:50'],
        'jam_mulai' => ['required', 'date_format:H:i:s'],
        'jam_selesai' => ['required', 'date_format:H:i:s', 'after:jam_mulai'],
        'durasi_menit' => ['required', 'integer', 'min:1'],
        'is_active' => ['boolean'],
    ];
}
