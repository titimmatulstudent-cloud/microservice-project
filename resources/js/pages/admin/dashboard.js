import { getCollection, loadPengajuanRefs, enrichPengajuan } from '../../core/data.js';
import { getSession, getTerm } from '../../core/state.js';
import {
    esc,
    formatDate,
    loadingState,
    pageHeader,
    panel,
    sourceBadge,
    statCard,
    statusBadge,
} from '../../core/ui.js';

export async function renderAdminDashboard(container) {
    const session = getSession();
    container.innerHTML = loadingState('Memuat statistik administrasi…');

    const [pengajuanRes, karyawanRes, refs] = await Promise.all([
        getCollection('pengajuan-labs', { force: true }),
        getCollection('karyawans'),
        loadPengajuanRefs(),
    ]);
    const items = pengajuanRes.items.map((item) => enrichPengajuan(item, refs));
    const approved = items.filter((x) => x.status === 'disetujui' && x.nomor_surat);
    const labs = refs.laboratoriums.items;
    const sesi = refs['sesi-jadwals'].items;
    const maxUsage = Math.max(1, ...labs.map((lab) => items.filter((x) => Number(x.laboratorium_id) === Number(lab.id)).length));

    container.innerHTML = `
        ${pageHeader({
            title: `Dasbor Admin TU / Lab • ${session.name}`,
            subtitle: `Statistik pemakaian laboratorium & volume surat keluar • Tahun Ajaran ${getTerm()}`,
            actions: '<a href="#/admin/karyawan" class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">Kelola Karyawan →</a>',
        })}

        <div class="mb-4 flex items-center justify-between gap-3">
            <p class="text-xs text-slate-500">Data master & transaksi dari API <code>/api/v1</code></p>
            ${sourceBadge(pengajuanRes.source)}
        </div>

        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            ${statCard({ label: 'Pemakaian Lab', value: items.length, sublabel: 'Total pengajuan tercatat', tone: 'brand', icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5"/></svg>' })}
            ${statCard({ label: 'Surat Keluar', value: approved.length, sublabel: 'Surat izin bernomor', tone: 'emerald', icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>' })}
            ${statCard({ label: 'Laboratorium', value: labs.filter((x) => Number(x.is_active) !== 0).length, sublabel: `Dari ${labs.length} lab terdaftar`, tone: 'indigo', icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>' })}
            ${statCard({ label: 'Data Karyawan', value: karyawanRes.items.length, sublabel: 'Tata Usaha & Laboratorium', tone: 'amber', icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>', action: '<a href="#/admin/karyawan" class="text-xs font-semibold text-brand-600 hover:underline">Kelola Data →</a>' })}
        </div>

        <div class="mt-6 grid gap-6 lg:grid-cols-2">
            ${panel('Statistik Pemakaian per Laboratorium', `
                <div class="space-y-4">
                    ${labs.map((lab) => {
                        const total = items.filter((x) => Number(x.laboratorium_id) === Number(lab.id)).length;
                        const ok = items.filter((x) => Number(x.laboratorium_id) === Number(lab.id) && x.status === 'disetujui').length;
                        return `
                            <div>
                                <div class="flex items-center justify-between text-xs">
                                    <span class="font-mono font-bold text-slate-800">${esc(lab.kode_lab)} <span class="font-sans font-normal text-slate-500">• ${esc(lab.nama_lab)}</span></span>
                                    <span class="font-semibold text-slate-700">${esc(total)} <span class="font-normal text-slate-400">(${esc(ok)} disetujui)</span></span>
                                </div>
                                <div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                    <div class="h-full rounded-full bg-brand-500" style="width:${Math.round((total / maxUsage) * 100)}%"></div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `, `${sesi.length} sesi jadwal aktif`)}
            ${panel('Surat Keluar Terbaru', `
                <div class="divide-y divide-slate-100">
                    ${approved.slice(0, 5).map((item) => `
                        <div class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                            <div class="min-w-0">
                                <p class="font-mono text-xs font-bold text-brand-700">${esc(item.nomor_surat)}</p>
                                <p class="mt-0.5 truncate text-xs text-slate-500">${esc(item.mahasiswa?.nama || item.nim)} • ${esc(item.laboratorium?.kode_lab || '-')} • ${esc(formatDate(item.tanggal_pinjam))}</p>
                            </div>
                            ${statusBadge(item.status)}
                        </div>
                    `).join('') || '<p class="py-8 text-center text-sm text-slate-500">Belum ada surat keluar.</p>'}
                </div>
                <div class="mt-4 border-t border-slate-100 pt-3">
                    <a href="#/admin/arsip" class="text-xs font-semibold text-brand-600 hover:underline">Buka Arsip Surat →</a>
                </div>
            `)}
        </div>
    `;

    return null;
}
