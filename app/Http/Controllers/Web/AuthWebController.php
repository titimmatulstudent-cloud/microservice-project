<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Dosen;
use App\Models\Karyawan;
use App\Models\LoginLog;
use App\Models\Mahasiswa;
use App\Models\SsoRoleMapping;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AuthWebController extends Controller
{
    public function showLogin(Request $request): View|RedirectResponse
    {
        $identifier = (string) $request->session()->get('sso_identifier', '');
        $role = (string) $request->session()->get('sso_role', '');
        if ($identifier !== '' && $role !== '') {
            return redirect()->route($this->homeRoute($role));
        }

        return view('auth.login', [
            'quickLogins' => [
                ['identifier' => '2321500008', 'label' => '2321500008', 'name' => 'TITIM MATUL QOMARIAH', 'role' => 'mahasiswa'],
                ['identifier' => '2321500134', 'label' => '2321500134', 'name' => 'AYU LESTARI', 'role' => 'mahasiswa'],
                ['identifier' => 'aaaa080', 'label' => 'aaaa080', 'name' => 'Dosen Wali / Kaprodi', 'role' => 'pimpinan'],
                ['identifier' => 'admin_ft', 'label' => 'admin_ft', 'name' => 'Admin LAB / TU FT', 'role' => 'admin'],
            ],
        ]);
    }

    public function login(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:50'],
        ], [
            'identifier.required' => 'NIM / Identifier SSO wajib diisi.',
        ]);

        $identifier = trim($validated['identifier']);
        $mapping = SsoRoleMapping::query()->where('identifier', $identifier)->first();
        $mahasiswa = Mahasiswa::query()->find($identifier);
        $dosen = Dosen::query()->find($identifier);
        $karyawan = Karyawan::query()->find($identifier);

        $profiles = array_filter([
            'mahasiswa' => $mahasiswa,
            'dosen' => $dosen,
            'karyawan' => $karyawan,
        ]);

        if (! $mapping && $profiles === []) {
            $this->writeLoginLog($identifier, 'gagal', $request);

            return back()->withInput()->withErrors(['identifier' => 'Login gagal. Identifier tidak terdaftar di data SSO.']);
        }

        if ($mapping && ! $mapping->is_active) {
            $this->writeLoginLog($identifier, 'nonaktif', $request);

            return back()->withInput()->withErrors(['identifier' => 'Login gagal. Akun SSO tidak aktif.']);
        }

        $role = $this->resolveRole($mapping, $mahasiswa, $dosen, $karyawan);
        $request->session()->put([
            'sso_identifier' => $identifier,
            'sso_role' => $role,
            'sso_name' => $mahasiswa?->nama ?? $dosen?->nama_penduduk ?? $karyawan?->nama_penduduk ?? $identifier,
            'sso_last_activity' => now()->timestamp,
        ]);
        $this->writeLoginLog($identifier, 'berhasil', $request);

        return redirect()->route($this->homeRoute($role))->with('success', 'Login berhasil.');
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget(['sso_identifier', 'sso_role', 'sso_name', 'sso_last_activity']);
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login')->with('success', 'Anda telah keluar.');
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

    private function writeLoginLog(string $identifier, string $status, Request $request): void
    {
        LoginLog::query()->create([
            'user_identifier' => $identifier,
            'metode_login' => 'sso',
            'status' => $status,
            'ip_address' => $request->ip(),
            'user_agent' => (string) $request->userAgent(),
        ]);
    }
}
