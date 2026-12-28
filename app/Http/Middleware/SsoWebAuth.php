<?php

namespace App\Http\Middleware;

use App\Models\Dosen;
use App\Models\Karyawan;
use App\Models\Mahasiswa;
use App\Models\SsoRoleMapping;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SsoWebAuth
{
    public function handle(Request $request, Closure $next, ?string $role = null): Response
    {
        $identifier = (string) $request->session()->get('sso_identifier', '');
        if ($identifier === '') {
            return redirect()->route('login')->with('error', 'Silakan login terlebih dahulu.');
        }

        $mapping = SsoRoleMapping::query()->where('identifier', $identifier)->where('is_active', true)->first();
        $mahasiswa = Mahasiswa::query()->with('prodiRel')->find($identifier);
        $dosen = Dosen::query()->with('prodiRel')->find($identifier);
        $karyawan = Karyawan::query()->with('lembaga', 'strukturRel')->find($identifier);

        $roles = collect([
            $mahasiswa ? 'mahasiswa' : null,
            $dosen ? 'pimpinan' : null,
            $karyawan ? 'admin' : null,
            $mapping?->role,
        ])->filter()->unique()->values()->all();

        if ($roles === []) {
            $request->session()->forget(['sso_identifier', 'sso_role']);

            return redirect()->route('login')->with('error', 'Sesi tidak valid. Silakan login ulang.');
        }

        $activeRole = $request->session()->get('sso_role');
        if (! in_array($activeRole, $roles, true)) {
            $activeRole = $this->resolveRole($mapping, $mahasiswa, $dosen, $karyawan);
            $request->session()->put('sso_role', $activeRole);
        }

        if ($role !== null && $activeRole !== $role) {
            return redirect()->route($this->homeRoute($activeRole));
        }

        $name = $mahasiswa?->nama ?? $dosen?->nama_penduduk ?? $karyawan?->nama_penduduk ?? $identifier;
        $subtitle = $mahasiswa
            ? trim(($mahasiswa->prodi ?? 'Mahasiswa').' / Semester '.($mahasiswa->semester ?? '-'))
            : ($dosen?->jabatan_pimpinan ?: ($dosen?->prodi ?: ($karyawan?->struktur ?: ($karyawan?->lembaga ?: 'Pengguna SSO'))));

        $request->attributes->set('sso_user', [
            'identifier' => $identifier,
            'roles' => $roles,
            'role' => $activeRole,
            'name' => $name,
            'subtitle' => $subtitle,
            'profile' => array_filter([
                'mahasiswa' => $mahasiswa,
                'dosen' => $dosen,
                'karyawan' => $karyawan,
            ]),
            'role_mapping' => $mapping,
        ]);

        view()->share('ssoUser', $request->attributes->get('sso_user'));

        return $next($request);
    }

    private function resolveRole($mapping, $mahasiswa, $dosen, $karyawan): string
    {
        if ($mapping?->role === 'admin' || $karyawan) {
            return 'admin';
        }
        if ($mapping?->role === 'pimpinan' || $dosen) {
            return 'pimpinan';
        }
        if ($mahasiswa) {
            return 'mahasiswa';
        }

        return 'mahasiswa';
    }

    private function homeRoute(string $role): string
    {
        return match ($role) {
            'admin' => 'admin.dashboard',
            'pimpinan' => 'pimpinan.dashboard',
            default => 'mahasiswa.dashboard',
        };
    }
}
