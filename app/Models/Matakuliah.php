<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Matakuliah extends Model
{
    protected $table = 'matakuliahs';

    protected $primaryKey = 'id_matkul';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_matkul',
        'kode_matkul',
        'nama_matkul',
        'sks_mk',
        'sks_tm',
        'sks_prak',
        'sks_prak_lap',
        'id_sms',
        'prodi',
        'id_kurikulum',
        'nama_kurikulum',
        'semester',
        'id_matkul_prasyarat',
    ];

    protected function casts(): array
    {
        return [
            'sks_mk' => 'decimal:1',
            'sks_tm' => 'decimal:1',
            'sks_prak' => 'decimal:1',
            'sks_prak_lap' => 'decimal:1',
            'semester' => 'integer',
        ];
    }

    public function prodiRel(): BelongsTo
    {
        return $this->belongsTo(Prodi::class, 'id_sms', 'id_sms');
    }

    public function prasyarat(): BelongsTo
    {
        return $this->belongsTo(self::class, 'id_matkul_prasyarat', 'id_matkul');
    }

    public function matakuliahsPrasyarat(): HasMany
    {
        return $this->hasMany(self::class, 'id_matkul_prasyarat', 'id_matkul');
    }
}
