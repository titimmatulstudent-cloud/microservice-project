<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SsoRoleMapping extends Model
{
    protected $table = 'sso_role_mappings';

    protected $fillable = [
        'identifier',
        'role',
        'id_sms',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function prodi(): BelongsTo
    {
        return $this->belongsTo(Prodi::class, 'id_sms', 'id_sms');
    }

    public function scopeActive($query): void
    {
        $query->where('is_active', true);
    }
}
