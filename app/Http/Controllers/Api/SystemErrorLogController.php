<?php

namespace App\Http\Controllers\Api;

use App\Models\SystemErrorLog;

class SystemErrorLogController extends ReadonlyApiController
{
    protected string $modelClass = SystemErrorLog::class;

    protected array $searchable = ['channel', 'level', 'message'];

    protected array $filterable = ['channel', 'level', 'created_at'];

    protected array $sortable = ['id', 'channel', 'level', 'created_at'];
}
