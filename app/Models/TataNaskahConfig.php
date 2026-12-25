<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TataNaskahConfig extends Model
{
    protected $table = 'tata_naskah_configs';

    protected $fillable = [
        'id_lembaga',
        'format_nomor',
        'nomor_urut_terakhir',
        'tahun_aktif',
        'kop_header_path',
        'stempel_path',
        'is_active',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'id_lembaga' => 'integer',
            'nomor_urut_terakhir' => 'integer',
            'tahun_aktif' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function lembaga(): BelongsTo
    {
        return $this->belongsTo(Lembaga::class, 'id_lembaga', 'id_lembaga');
    }
}
