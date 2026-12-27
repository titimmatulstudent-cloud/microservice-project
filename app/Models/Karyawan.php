<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Karyawan extends Model
{
    protected $table = 'karyawans';

    protected $primaryKey = 'id_penduduk';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_penduduk',
        'telegram_id',
        'nama_penduduk',
        'gelar_depan',
        'gelar_belakang',
        'email',
        'no_hp',
        'id_lembaga',
        'lembaga',
        'id_struktur',
        'struktur',
    ];

    protected function casts(): array
    {
        return [
            'id_lembaga' => 'integer',
        ];
    }

    public function lembaga(): BelongsTo
    {
        return $this->belongsTo(Lembaga::class, 'id_lembaga', 'id_lembaga');
    }

    public function strukturRel(): BelongsTo
    {
        return $this->belongsTo(Struktur::class, 'id_struktur', 'id_struktur');
    }
}
