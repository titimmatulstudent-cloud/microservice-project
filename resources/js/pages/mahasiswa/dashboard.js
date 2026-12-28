import { getCollection, loadPengajuanRefs, enrichPengajuan } from '../../core/data.js';
import { navigate } from '../../core/router.js';
import { getSession, getTerm } from '../../core/state.js';
import { esc, formatDate, loadingState, pageHeader, sourceBadge, statCard, statusBadge } from '../../core/ui.js';

export async function renderMahasiswaDashboard(container) {
    const session = getSession();
    container.innerHTML = loadingState('Memuat ringkasan pengajuan…');

    const [pengajuan, refs] = await Promise.all([
        getCollection('pengajuan-labs'),
        loadPengajuanRefs(),
    ]);
    const items = pengajuan.items.map((item) => enrichPengajuan(item, refs));
    const mine = items.filter((item) => item.nim === session.identifier);

    const counts = {
        menunggu_review: mine.filter((x) => x.status === 'menunggu_review').length,
        disetujui: mine.filter((x) => x.status === 'disetujui').length,
        ditolak: mine.filter((x) => x.status === 'ditolak').length,
    };
    const recent = [...mine].sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))).slice(0, 5);

    container.innerHTML = `
        ${pageHeader({
            title: `Selamat datang, ${session.name}`,
            subtitle: `Portal Mahasiswa • Tahun Ajaran ${getTerm()} • NIM ${session.identifier}`,
            actions: `<a href="#/mahasiswa/pengajuan" class="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">+ Ajukan Lab</a>`,
        })}

        <div class="mb-4 flex items-center justify-between gap-3">
            <p class="text-xs text-slate-500">Ringkasan seluruh pengajuan laboratorium Anda</p>
            ${sourceBadge(pengajuan.source)}
        </div>

        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            ${statCard({
                label: 'Menunggu Review',
                value: counts.menunggu_review,
                sublabel: 'Sedang diverifikasi pimpinan',
                tone: 'amber',
                icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
            })}
            ${statCard({
                label: 'Disetujui',
                value: counts.disetujui,
                sublabel: 'Surat izin lab terbit',
                tone: 'emerald',
                icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
            })}
            ${statCard({
                label: 'Ditolak',
                value: counts.ditolak,
                sublabel: 'Lihat catatan revisi',
                tone: 'rose',
                icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
            })}
            ${statCard({
                label: 'Total Pengajuan',
                value: mine.length,
                sublabel: 'Semua status',
                tone: 'brand',
                icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>',
                action: '<a href="#/mahasiswa/tracking" class="text-xs font-semibold text-brand-600 hover:underline">Lihat Tracking →</a>',
            })}
        </div>

        <div class="mt-6 grid gap-6 lg:grid-cols-3">
            <section class="silab-fade rounded-xl border border-slate-200/80 bg-white shadow-sm lg:col-span-2">
                <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <h2 class="text-sm font-semibold text-slate-900">Pengajuan Terbaru</h2>
                    <a href="#/mahasiswa/riwayat" class="text-xs font-semibold text-brand-600 hover:underline">Lihat Riwayat →</a>
                </div>
                <div class=" divide-y divide-slate-100">
                    ${recent.length ? recent.map((item) => `
                        <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50/70">
                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span class="font-mono text-xs font-semibold text-brand-700">${esc(item.kode_pengajuan)}</span>
                                    ${statusBadge(item.status)}
                                </div>
                                <p class="mt-1 text-sm font-medium text-slate-800">${esc(item.laboratorium?.kode_lab || 'Lab')} — ${esc(item.laboratorium?.nama_lab || '')}</p>
                                <p class="mt-0.5 text-xs text-slate-500">${esc(formatDate(item.tanggal_pinjam))} • ${esc(item.sesiJadwal?.nama_sesi || '-')} • ${esc(item.jumlah_peserta)} peserta</p>
                            </div>
                            <a href="#/mahasiswa/tracking" class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-600">Detail</a>
                        </div>
                    `).join('') : '<p class="px-5 py-10 text-center text-sm text-slate-500">Belum ada pengajuan. Mulai ajukan jadwal laboratorium.</p>'}
                </div>
            </section>

            <section class="silab-fade rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <h2 class="text-sm font-semibold text-slate-900">Data Profil Mahasiswa</h2>
                <div class="mt-4 space-y-3 text-xs">
                    <div class="flex justify-between gap-2 border-b border-slate-100 pb-2"><span class="text-slate-500">Nama</span><span class="font-semibold text-right text-slate-800">${esc(session.name)}</span></div>
                    <div class="flex justify-between gap-2 border-b border-slate-100 pb-2"><span class="text-slate-500">NIM</span><span class="font-mono font-semibold text-slate-800">${esc(session.identifier)}</span></div>
                    <div class="flex justify-between gap-2 border-b border-slate-100 pb-2"><span class="text-slate-500">Prodi</span><span class="font-semibold text-right text-slate-800">${esc(session.profile?.mahasiswa?.prodi || '-')}</span></div>
                    <div class="flex justify-between gap-2 border-b border-slate-100 pb-2"><span class="text-slate-500">Semester</span><span class="font-semibold text-slate-800">${esc(session.profile?.mahasiswa?.semester ?? '-')}</span></div>
                    <div class="flex justify-between gap-2"><span class="text-slate-500">Tahun Ajaran Aktif</span><span class="font-semibold text-brand-700">${esc(getTerm())}</span></div>
                </div>
                <div class="mt-5 rounded-lg bg-brand-50 p-3 text-xs text-brand-800">
                    <p class="font-semibold">Alur Pengajuan</p>
                    <p class="mt-1 leading-relaxed">Pilih jadwal → Ajukan lab → Verifikasi pimpinan → Unduh surat izin.</p>
                    <button type="button" id="dash-go-jadwal" class="mt-2 font-semibold text-brand-700 underline">Cek Jadwal Lab →</button>
                </div>
            </section>
        </div>
    `;

    container.querySelector('#dash-go-jadwal').addEventListener('click', () => navigate('/mahasiswa/jadwal'));
    return null;
}
