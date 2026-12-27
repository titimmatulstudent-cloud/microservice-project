<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dosen;
use App\Models\Karyawan;
use App\Models\LoginLog;
use App\Models\Mahasiswa;
use App\Models\SsoRoleMapping;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    use ApiResponse;

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:50'],
            'metode_login' => ['nullable', 'string', 'max:50'],
        ]);

        $identifier = trim($validated['identifier']);
        $metode = $validated['metode_login'] ?? 'sso';

        $mapping = SsoRoleMapping::query()->with('prodi')->where('identifier', $identifier)->first();
        $mahasiswa = Mahasiswa::query()->with('prodiRel', 'waliDosen')->find($identifier);
        $dosen = Dosen::query()->with('prodiRel')->find($identifier);
        $karyawan = Karyawan::query()->with('lembaga', 'strukturRel')->find($identifier);

        $profiles = array_filter([
            'mahasiswa' => $mahasiswa,
            'dosen' => $dosen,
            'karyawan' => $karyawan,
        ]);

        if (! $mapping && $profiles === []) {
            $this->writeLoginLog($identifier, $metode, 'gagal', $request);

            return $this->errorResponse('Login gagal. Identifier tidak terdaftar di data SSO.', 401);
        }

        if ($mapping && ! $mapping->is_active) {
            $this->writeLoginLog($identifier, $metode, 'nonaktif', $request);

            return $this->errorResponse('Login gagal. Akun SSO tidak aktif.', 403);
        }

        $this->writeLoginLog($identifier, $metode, 'berhasil', $request);

        return $this->successResponse([
            'identifier' => $identifier,
            'role_mapping' => $mapping,
            'tipe' => array_keys($profiles),
            'profile' => $profiles ?: null,
        ], 'Login berhasil');
    }

    public function me(Request $request): JsonResponse
    {
        $identifier = trim((string) $request->query('identifier', ''));

        if ($identifier === '') {
            return $this->errorResponse('Parameter identifier wajib diisi', 422);
        }

        $mapping = SsoRoleMapping::query()->with('prodi')->where('identifier', $identifier)->first();
        $mahasiswa = Mahasiswa::query()->with('prodiRel', 'waliDosen')->find($identifier);
        $dosen = Dosen::query()->with('prodiRel')->find($identifier);
        $karyawan = Karyawan::query()->with('lembaga', 'strukturRel')->find($identifier);

        $profiles = array_filter([
            'mahasiswa' => $mahasiswa,
            'dosen' => $dosen,
            'karyawan' => $karyawan,
        ]);

        if (! $mapping && $profiles === []) {
            return $this->errorResponse('Pengguna tidak ditemukan', 404);
        }

        return $this->successResponse([
            'identifier' => $identifier,
            'role_mapping' => $mapping,
            'tipe' => array_keys($profiles),
            'profile' => $profiles ?: null,
        ], 'Data pengguna berhasil diambil');
    }

    private function writeLoginLog(string $identifier, string $metode, string $status, Request $request): void
    {
        LoginLog::query()->create([
            'user_identifier' => $identifier,
            'metode_login' => $metode,
            'status' => $status,
            'ip_address' => $request->ip(),
            'user_agent' => (string) $request->userAgent(),
        ]);
    }
}
