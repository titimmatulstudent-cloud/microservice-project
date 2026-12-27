<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Struktur extends Model
{
    protected $table = 'strukturs';

    protected $primaryKey = 'id_struktur';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_struktur',
        'id_lembaga',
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

    public function karyawans(): HasMany
    {
        return $this->hasMany(Karyawan::class, 'id_struktur', 'id_struktur');
    }
}
