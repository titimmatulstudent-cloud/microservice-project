<?php

namespace App\Http\Controllers\Api;

use App\Models\DisposisiLog;

class DisposisiLogController extends ReadonlyApiController
{
    protected string $modelClass = DisposisiLog::class;

    protected array $searchable = ['actor_identifier', 'catatan', 'aksi'];

    protected array $filterable = ['pengajuan_id', 'actor_identifier', 'aksi', 'created_at'];

    protected array $sortable = ['id', 'pengajuan_id', 'actor_identifier', 'aksi', 'created_at'];
}
