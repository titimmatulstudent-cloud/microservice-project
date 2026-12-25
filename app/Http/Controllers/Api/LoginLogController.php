<?php

namespace App\Http\Controllers\Api;

use App\Models\LoginLog;

class LoginLogController extends ReadonlyApiController
{
    protected string $modelClass = LoginLog::class;

    protected array $searchable = ['user_identifier', 'ip_address', 'metode_login'];

    protected array $filterable = ['user_identifier', 'metode_login', 'status', 'ip_address', 'created_at'];

    protected array $sortable = ['id', 'user_identifier', 'metode_login', 'status', 'created_at'];
}
