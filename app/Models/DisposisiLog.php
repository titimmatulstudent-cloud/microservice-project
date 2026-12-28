<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DisposisiLog extends Model
{
    protected $table = 'disposisi_logs';

    public $timestamps = false;

    protected $fillable = [
        'pengajuan_id',
        'actor_identifier',
        'aksi',
        'catatan',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'pengajuan_id' => 'integer',
            'created_at' => 'datetime',
        ];
    }

    public function pengajuan(): BelongsTo
    {
        return $this->belongsTo(PengajuanLab::class, 'pengajuan_id');
    }
}
