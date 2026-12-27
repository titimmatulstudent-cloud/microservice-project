<?php

namespace App\Http\Controllers\Api;

use App\Models\SsoRoleMapping;

class SsoRoleMappingController extends BaseApiController
{
    protected string $modelClass = SsoRoleMapping::class;

    protected array $searchable = ['identifier', 'role', 'id_sms'];

    protected array $filterable = ['identifier', 'role', 'id_sms', 'is_active'];

    protected array $sortable = ['id', 'identifier', 'role', 'id_sms', 'is_active', 'created_at'];

    protected array $relations = ['prodi'];

    protected array $rules = [
        'identifier' => ['required', 'string', 'max:50', 'unique:sso_role_mappings,identifier'],
        'role' => ['required', 'in:pimpinan,admin'],
        'id_sms' => ['nullable', 'string', 'max:50', 'exists:prodis,id_sms'],
        'is_active' => ['nullable', 'boolean'],
    ];
}
