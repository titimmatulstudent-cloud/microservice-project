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
    todayIso,
} from '../../core/ui.js';

export async function renderPimpinanDashboard(container) {
    const session = getSession();
    container.innerHTML = loadingState('Memuat antrean verifikasi…');

    const [pengajuanRes, refs] = await Promise.all([
        getCollection('pengajuan-labs', { force: true }),
        loadPengajuanRefs(),
    ]);
    const items = pengajuanRes.items.map((item) => enrichPengajuan(item, refs));
    const today = todayIso();
    const isToday = (val) => String(val || '').slice(0, 10) === today;

    const queue = items.filter((x) => x.status === 'menunggu_review');
    const approvedToday = items.filter((x) => x.status === 'disetujui' && isToday(x.updated_at));
    const rejectedToday = items.filter((x) => x.status === 'ditolak' && isToday(x.updated_at));

    const labUsage = refs.laboratoriums.items.map((lab) => ({
        lab,
        total: items.filter((x) => Number(x.laboratorium_id) === Number(lab.id)).length,
        approved: items.filter((x) => Number(x.laboratorium_id) === Number(lab.id) && x.status === 'disetujui').length,
    }));
    const maxUsage = Math.max(1, ...labUsage.map((x) => x.total));

    container.innerHTML = `
        ${pageHeader({
            title: `Dasbor Pimpinan • ${session.name}`,
            subtitle: `Antrean disposisi pengajuan laboratorium • Tahun Ajaran ${getTerm()}`,
            actions: '<a href="#/pimpinan/verifikasi" class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">Buka Verifikasi →</a>',
        })}

        <div class="mb-4 flex items-center justify-between gap-3">
            <p class="text-xs text-slate-500">Ringkasan status pengajuan hari ini (${esc(formatDate(today))})</p>
            ${sourceBadge(pengajuanRes.source)}
        </div>

        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            ${statCard({ label: 'Antrean Masuk', value: queue.length, sublabel: 'Menunggu review pimpinan', tone: 'amber', icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>' })}
            ${statCard({ label: 'Disetujui Hari Ini', value: approvedToday.length, sublabel: 'Surat izin diterbitkan', tone: 'emerald', icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>' })}
            ${statCard({ label: 'Ditolak Hari Ini', value: rejectedToday.length, sublabel: 'Dengan catatan revisi', tone: 'rose', icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>' })}
            ${statCard({ label: 'Total Pengajuan', value: items.length, sublabel: 'Seluruh semester berjalan', tone: 'brand', icon: '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>' })}
        </div>

        <div class="mt-6 grid gap-6 lg:grid-cols-3">
            <section class="silab-fade rounded-xl border border-slate-200/80 bg-white shadow-sm lg:col-span-2">
                <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <h2 class="text-sm font-semibold text-slate-900">Antrean Menunggu Verifikasi</h2>
                    <a href="#/pimpinan/verifikasi" class="text-xs font-semibold text-brand-600 hover:underline">Proses Sekarang →</a>
                </div>
                <div class="divide-y divide-slate-100">
                    ${queue.length ? queue.slice(0, 6).map((item) => `
                        <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50/70">
                            <div>
                                <div class="flex flex-wrap items-center gap-2">
                                    <span class="font-mono text-xs font-bold text-brand-700">${esc(item.kode_pengajuan)}</span>
                                    ${statusBadge(item.status)}
                                </div>
                                <p class="mt-1 text-sm font-semibold text-slate-800">${esc(item.mahasiswa?.nama || item.nim)} <span class="font-mono text-xs font-normal text-slate-500">(${esc(item.nim)})</span></p>
                                <p class="mt-0.5 text-xs text-slate-500">${esc(item.laboratorium?.kode_lab || '-')} • ${esc(formatDate(item.tanggal_pinjam))} • ${esc(item.sesiJadwal?.nama_sesi || '-')}</p>
                            </div>
                            <a href="#/pimpinan/verifikasi" class="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100">Verifikasi</a>
                        </div>
                    `).join('') : '<p class="px-5 py-12 text-center text-sm text-slate-500">Tidak ada antrean pengajuan saat ini.</p>'}
                </div>
            </section>

            ${panel('Status Harian per Laboratorium', `
                <div class="space-y-4">
                    ${labUsage.map(({ lab, total, approved }) => `
                        <div>
                            <div class="flex items-center justify-between text-xs">
                                <span class="font-mono font-bold text-slate-800">${esc(lab.kode_lab)}</span>
                                <span class="text-slate-500">${esc(approved)} disetujui / ${esc(total)} total</span>
                            </div>
                            <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                <div class="h-full rounded-full bg-brand-500" style="width:${Math.round((total / maxUsage) * 100)}%"></div>
                            </div>
                            <p class="mt-1 truncate text-[11px] text-slate-500">${esc(lab.nama_lab)}</p>
                        </div>
                    `).join('')}
                </div>
            `, 'Distribusi pemakaian berdasar pengajuan')}
        </div>
    `;

    return null;
}
