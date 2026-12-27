<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dosen;
use App\Models\Karyawan;
use App\Models\Mahasiswa;
use App\Models\SsoRoleMapping;
use App\Traits\ApiResponse;
use App\Traits\RecordsLoginLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SsoController extends Controller
{
    use ApiResponse, RecordsLoginLog;

    public function resolve(Request $request, string $identifier): JsonResponse
    {
        $identifier = trim($identifier);
        $mapping = SsoRoleMapping::query()->with('prodi')->where('identifier', $identifier)->first();

        $mahasiswa = Mahasiswa::query()->with('prodiRel', 'waliDosen')->find($identifier);
        $dosen = Dosen::query()->with('prodiRel')->find($identifier);
        $karyawan = Karyawan::query()->with('lembaga', 'strukturRel')->find($identifier);

        if (! $mapping && ! $mahasiswa && ! $dosen && ! $karyawan) {
            $this->recordLoginLog($identifier, 'sso', 'gagal', $request);

            return $this->errorResponse('Pengguna tidak ditemukan', 404);
        }

        $this->recordLoginLog($identifier, 'sso', 'berhasil', $request);

        $profiles = array_filter([
            'mahasiswa' => $mahasiswa,
            'dosen' => $dosen,
            'karyawan' => $karyawan,
        ]);

        $tipe = array_keys($profiles);

        return $this->successResponse([
            'identifier' => $identifier,
            'role_mapping' => $mapping,
            'tipe' => $tipe,
            'profile' => $profiles ?: null,
        ], 'Data pengguna SSO berhasil diambil');
    }

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:50'],
            'role' => ['required', Rule::in(['pimpinan', 'admin'])],
            'id_sms' => ['nullable', 'string', 'max:50', 'exists:prodis,id_sms'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $mapping = SsoRoleMapping::query()->updateOrCreate(
            ['identifier' => $validated['identifier']],
            [
                'role' => $validated['role'],
                'id_sms' => $validated['id_sms'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
            ]
        );

        $mapping->load('prodi');

        return $this->successResponse($mapping, 'Pendaftaran/mapping pengguna SSO berhasil disimpan', 201);
    }
}
