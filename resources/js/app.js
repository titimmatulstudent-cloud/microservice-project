import { defineRoute, startRouter } from './core/router.js';
import { renderAppShell } from './layout/appShell.js';

import { renderLogin } from './pages/login.js';

import { renderMahasiswaDashboard } from './pages/mahasiswa/dashboard.js';
import { renderMahasiswaJadwal } from './pages/mahasiswa/jadwal.js';
import { renderMahasiswaPengajuan } from './pages/mahasiswa/pengajuan.js';
import { renderMahasiswaTracking } from './pages/mahasiswa/tracking.js';
import { renderMahasiswaRiwayat } from './pages/mahasiswa/riwayat.js';

import { renderPimpinanDashboard } from './pages/pimpinan/dashboard.js';
import { renderPimpinanVerifikasi } from './pages/pimpinan/verifikasi.js';
import { renderPimpinanRiwayat } from './pages/pimpinan/riwayat.js';

import { renderAdminDashboard } from './pages/admin/dashboard.js';
import { renderAdminKaryawan } from './pages/admin/karyawan.js';
import { renderAdminLab } from './pages/admin/lab.js';
import { renderAdminSesi } from './pages/admin/sesi.js';
import { renderAdminTataNaskah } from './pages/admin/tataNaskah.js';
import { renderAdminArsip } from './pages/admin/arsip.js';
import { renderAdminAudit } from './pages/admin/audit.js';

const shell = (render) => (container, context) => renderAppShell(container, {
    ...context,
    route: { ...context.route, render },
});

defineRoute('/login', { title: 'Login SSO', render: renderLogin });

defineRoute('/mahasiswa/beranda', { title: 'Beranda Mahasiswa', roles: ['mahasiswa'], render: shell(renderMahasiswaDashboard) });
defineRoute('/mahasiswa/jadwal', { title: 'Jadwal Lab', roles: ['mahasiswa'], render: shell(renderMahasiswaJadwal) });
defineRoute('/mahasiswa/pengajuan', { title: 'Ajukan Lab', roles: ['mahasiswa'], render: shell(renderMahasiswaPengajuan) });
defineRoute('/mahasiswa/tracking', { title: 'Tracking Status', roles: ['mahasiswa'], render: shell(renderMahasiswaTracking) });
defineRoute('/mahasiswa/riwayat', { title: 'Riwayat & Surat', roles: ['mahasiswa'], render: shell(renderMahasiswaRiwayat) });

defineRoute('/pimpinan/beranda', { title: 'Beranda Pimpinan', roles: ['pimpinan'], render: shell(renderPimpinanDashboard) });
defineRoute('/pimpinan/verifikasi', { title: 'Verifikasi Pengajuan', roles: ['pimpinan'], render: shell(renderPimpinanVerifikasi) });
defineRoute('/pimpinan/riwayat', { title: 'Riwayat Disposisi', roles: ['pimpinan'], render: shell(renderPimpinanRiwayat) });

defineRoute('/admin/beranda', { title: 'Beranda Admin TU / Lab', roles: ['admin'], render: shell(renderAdminDashboard) });
defineRoute('/admin/karyawan', { title: 'Data Karyawan', roles: ['admin'], render: shell(renderAdminKaryawan) });
defineRoute('/admin/lab', { title: 'Manajemen Lab', roles: ['admin'], render: shell(renderAdminLab) });
defineRoute('/admin/sesi', { title: 'Pengaturan Sesi', roles: ['admin'], render: shell(renderAdminSesi) });
defineRoute('/admin/tata-naskah', { title: 'Tata Naskah', roles: ['admin'], render: shell(renderAdminTataNaskah) });
defineRoute('/admin/arsip', { title: 'Arsip Surat', roles: ['admin'], render: shell(renderAdminArsip) });
defineRoute('/admin/audit', { title: 'Audit & Log', roles: ['admin'], render: shell(renderAdminAudit) });

window.addEventListener('unhandledrejection', (event) => {
    console.error('[SI-LAB] Unhandled rejection:', event.reason);
});

startRouter(document.getElementById('app'));
