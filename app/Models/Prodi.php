<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Prodi extends Model
{
    protected $table = 'prodis';

    protected $primaryKey = 'id_sms';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id_sms',
        'id_fakultas',
        'fakultas',
        'nama_prodi',
    ];

    protected function casts(): array
    {
        return [
            'id_fakultas' => 'integer',
        ];
    }

    public function dosens(): HasMany
    {
        return $this->hasMany(Dosen::class, 'id_sms', 'id_sms');
    }

    public function mahasiswas(): HasMany
    {
        return $this->hasMany(Mahasiswa::class, 'id_sms', 'id_sms');
    }

    public function matakuliahs(): HasMany
    {
        return $this->hasMany(Matakuliah::class, 'id_sms', 'id_sms');
    }
}
