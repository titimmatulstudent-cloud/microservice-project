<?php

namespace App\Http\Middleware;

use App\Models\Dosen;
use App\Models\Karyawan;
use App\Models\Mahasiswa;
use App\Models\SsoRoleMapping;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SsoAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        $identifier = trim((string) ($request->bearerToken() ?: $request->header('X-SSO-Identifier') ?: $request->query('identifier', '')));
        if ($identifier === '') {
            return response()->json(['success' => false, 'message' => 'Unauthenticated.', 'data' => null, 'errors' => ['identifier' => ['Identifier SSO wajib dikirim (Bearer token / X-SSO-Identifier).']]], 401);
        }

        $mapping = SsoRoleMapping::query()->where('identifier', $identifier)->where('is_active', true)->first();
        $mahasiswa = Mahasiswa::query()->find($identifier);
        $dosen = Dosen::query()->find($identifier);
        $karyawan = Karyawan::query()->find($identifier);
        $roles = collect([
            $mahasiswa ? 'mahasiswa' : null,
            $dosen ? 'dosen' : null,
            $karyawan ? 'karyawan' : null,
            $mapping?->role,
        ])->filter()->unique()->values()->all();

        if ($roles === []) {
            return response()->json(['success' => false, 'message' => 'Unauthenticated.', 'data' => null, 'errors' => ['identifier' => ['Pengguna SSO tidak ditemukan/aktif.']]], 401);
        }

        $request->attributes->set('sso_user', [
            'identifier' => $identifier,
            'roles' => $roles,
            'is_admin' => in_array('admin', $roles, true) || $karyawan !== null,
            'role_mapping' => $mapping,
        ]);

        return $next($request);
    }
}
