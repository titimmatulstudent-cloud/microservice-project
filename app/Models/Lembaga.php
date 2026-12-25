<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lembaga extends Model
{
    protected $table = 'lembagas';

    protected $primaryKey = 'id_lembaga';

    public $incrementing = false;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'id_lembaga',
        'lembaga',
        'singkatan',
    ];

    protected function casts(): array
    {
        return [
            'id_lembaga' => 'integer',
        ];
    }

    public function tataNaskahConfigs(): HasMany
    {
        return $this->hasMany(TataNaskahConfig::class, 'id_lembaga', 'id_lembaga');
    }
}
