<?php

namespace App\Providers;

use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        $isAdmin = fn ($u) => ! empty($u['is_admin']) || in_array('karyawan', $u['roles'] ?? [], true) || in_array('admin', $u['roles'] ?? [], true);
        Gate::define('laboratoriums.view', fn ($u) => ! empty(((array) $u)['roles']));
        Gate::define('laboratoriums.manage', fn ($u) => $isAdmin((array) $u));
        Gate::define('pengajuan-labs.view', fn ($u) => ! empty(((array) $u)['roles']));
        Gate::define('pengajuan-labs.create', fn ($u) => in_array('mahasiswa', ((array) $u)['roles'] ?? [], true) || $isAdmin((array) $u));
        Gate::define('pengajuan-labs.update', function ($u, $pengajuan = null) use ($isAdmin) {
            $u = (array) $u;
            if ($isAdmin($u) || in_array('dosen', $u['roles'] ?? [], true)) return true;
            return $pengajuan && in_array('mahasiswa', $u['roles'] ?? [], true) && $pengajuan->nim === ($u['identifier'] ?? null);
        });
        Gate::define('pengajuan-labs.delete', function ($u, $pengajuan = null) use ($isAdmin) {
            $u = (array) $u;
            if ($isAdmin($u)) return true;
            return $pengajuan && in_array('mahasiswa', $u['roles'] ?? [], true) && $pengajuan->nim === ($u['identifier'] ?? null);
        });
    }
}
