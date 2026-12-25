<?php

namespace App\Http\Controllers\Api;

use App\Models\AuditTrail;

class AuditTrailController extends ReadonlyApiController
{
    protected string $modelClass = AuditTrail::class;

    protected array $searchable = ['user_identifier', 'event', 'table_name', 'ip_address'];

    protected array $filterable = ['user_identifier', 'event', 'table_name', 'record_id', 'ip_address', 'created_at'];

    protected array $sortable = ['id', 'user_identifier', 'event', 'table_name', 'record_id', 'created_at'];
}
