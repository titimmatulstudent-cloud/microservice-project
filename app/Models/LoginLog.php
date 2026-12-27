<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LoginLog extends Model
{
    protected $connection = 'log';

    protected $table = 'login_logs';

    public $timestamps = false;

    protected $fillable = [
        'user_identifier',
        'metode_login',
        'status',
        'ip_address',
        'user_agent',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
        ];
    }
}
