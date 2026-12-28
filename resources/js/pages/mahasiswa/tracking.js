import { getCollection, loadPengajuanRefs, enrichPengajuan } from '../../core/data.js';
import { mergeDisposisiLogs } from '../../core/disposisi.js';
import { currentQuery, navigate } from '../../core/router.js';
import { getSession } from '../../core/state.js';
import {
    downloadSurat,
    esc,
    formatDate,
    formatDateTime,
    initTomSelect,
    loadingState,
    pageHeader,
    panel,
    statusBadge,
} from '../../core/ui.js';

function stepper(status, logs) {
    const approveLog = logs.find((log) => log.aksi === 'disetujui');
    const rejectLog = logs.find((log) => log.aksi === 'ditolak');
    const finalLog = approveLog || rejectLog;
    const isApproved = status === 'disetujui';
    const isRejected = status === 'ditolak';

    const steps = [
        {
            title: 'Diajukan',
            desc: 'Pengajuan dibuat oleh mahasiswa',
            done: true,
            active: status === 'menunggu_review',
            time: logs.find((x) => x.aksi === 'diajukan')?.created_at,
        },
        {
            title: 'Menunggu Review',
            desc: 'Verifikasi jadwal & kelengkapan oleh pimpinan',
            done: status !== 'menunggu_review',
            active: status === 'menunggu_review',
            time: null,
        },
        {
            title: isRejected ? 'Ditolak' : 'Disetujui',
            desc: isRejected ? 'Ada catatan revisi / penolakan' : 'Penomoran & penerbitan surat izin',
            done: isApproved || isRejected,
            active: isApproved || isRejected,
            time: finalLog?.created_at,
        },
    ];

    return `
        <div class="grid gap-4 md:grid-cols-3">
            ${steps.map((step, idx) => {
                const tone = step.active
                    ? (isRejected && idx === 2 ? 'border-rose-300 bg-rose-50/70' : 'border-brand-300 bg-brand-50/70')
                    : step.done ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 bg-slate-50/70';
                const circle = step.active
                    ? (isRejected && idx === 2 ? 'bg-rose-600 text-white' : 'bg-brand-600 text-white')
                    : step.done ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500';
                return `
                    <div class="rounded-xl border p-4 ${tone}">
                        <div class="flex items-center gap-3">
                            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${circle}">${step.done && !step.active ? '✓' : idx + 1}</span>
                            <div>
                                <p class="text-sm font-bold text-slate-900">${esc(step.title)}</p>
                                <p class="text-[11px] text-slate-600">${esc(step.desc)}</p>
                            </div>
                        </div>
                        ${step.time ? `<p class="mt-3 border-t border-black/5 pt-2 text-[11px] text-slate-500">${esc(formatDateTime(step.time))}</p>` : ''}
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

export async function renderMahasiswaTracking(container) {
    const session = getSession();
    container.innerHTML = loadingState('Memuat status disposisi…');

    const [pengajuanRes, logsRes, refs] = await Promise.all([
        getCollection('pengajuan-labs', { force: true }),
        getCollection('disposisi-logs', { force: true }),
        loadPengajuanRefs(),
    ]);

    const mine = pengajuanRes.items
        .map((item) => enrichPengajuan(item, refs))
        .filter((item) => item.nim === session.identifier)
        .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));

    if (!mine.length) {
        container.innerHTML = `${pageHeader({ title: 'Tracking Disposisi', subtitle: 'Pantau proses verifikasi pengajuan Anda.' })}
            ${panel('', '<p class="py-10 text-center text-sm text-slate-500">Belum ada pengajuan untuk dilacak. <a href="#/mahasiswa/pengajuan" class="font-semibold text-brand-600 underline">Buat pengajuan baru</a>.</p>')}`;
        return null;
    }

    const queryId = currentQuery().get('id');
    let activeId = mine.find((x) => String(x.id) === queryId)?.id || mine[0].id;

    container.innerHTML = `
        ${pageHeader({
            title: 'Tracking Status Pengajuan',
            subtitle: 'Lihat alur disposisi dan catatan revisi dari pimpinan.',
            actions: '<a href="#/mahasiswa/pengajuan" class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">+ Pengajuan Baru</a>',
        })}

        <div class="mb-5 max-w-xl">
            <label for="track-select" class="mb-1.5 block text-xs font-semibold text-slate-700">Pilih Pengajuan</label>
            <select id="track-select" class="w-full">
                ${mine.map((item) => `<option value="${item.id}" ${Number(item.id) === Number(activeId) ? 'selected' : ''}>${esc(item.kode_pengajuan)} — ${esc(item.laboratorium?.kode_lab || '')} • ${esc(formatDate(item.tanggal_pinjam))} (${esc(item.status)})</option>`).join('')}
            </select>
        </div>

        <div id="track-detail"></div>
    `;

    const select = container.querySelector('#track-select');
    initTomSelect(select, { onChange: (value) => { activeId = value; renderDetail(); } });

    function renderDetail() {
        const item = mine.find((x) => Number(x.id) === Number(activeId)) || mine[0];
        const logs = mergeDisposisiLogs(logsRes.items)
            .filter((log) => Number(log.pengajuan_id) === Number(item.id))
            .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
        const rejectLog = logs.find((log) => log.aksi === 'ditolak');

        container.querySelector('#track-detail').innerHTML = `
            <div class="space-y-5">
                ${panel('Alur Disposisi', `<div class="mb-4 flex items-center gap-2 text-xs">${statusBadge(item.status)} <span class="font-mono text-slate-500">${esc(item.kode_pengajuan)}</span></div>
                    ${stepper(item.status, logs)}
                    ${rejectLog ? `
                    <div class="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-4">
                        <p class="text-xs font-bold text-rose-800">Catatan Revisi / Penolakan</p>
                        <p class="mt-1 text-sm text-rose-900">${esc(rejectLog.catatan || '-')}</p>
                    </div>` : ''}
                `)}

                <div class="grid gap-5 lg:grid-cols-2">
                    ${panel('Detail Pengajuan', `
                        <dl class="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                            <div><dt class="text-slate-500">Laboratorium</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(item.laboratorium?.kode_lab || '-')} — ${esc(item.laboratorium?.nama_lab || '')}</dd></div>
                            <div><dt class="text-slate-500">Mata Kuliah</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(item.matakuliah?.nama_matkul || '-')}</dd></div>
                            <div><dt class="text-slate-500">Tanggal</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(formatDate(item.tanggal_pinjam))}</dd></div>
                            <div><dt class="text-slate-500">Sesi</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(item.sesiJadwal?.nama_sesi || '-')}</dd></div>
                            <div><dt class="text-slate-500">Jumlah Peserta</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(item.jumlah_peserta)} orang</dd></div>
                            <div><dt class="text-slate-500">Nomor Surat</dt><dd class="mt-0.5 font-mono font-semibold text-brand-700">${esc(item.nomor_surat || 'Belum terbit')}</dd></div>
                            <div class="sm:col-span-2"><dt class="text-slate-500">Keperluan</dt><dd class="mt-0.5 text-slate-800">${esc(item.keperluan || '-')}</dd></div>
                        </dl>
                        ${item.status === 'disetujui' ? `<div class="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                            <button type="button" data-download-surat="${item.id}" class="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">Unduh Surat PDF</button>
                            <span class="text-[11px] text-slate-500">Token: <code class="font-mono">${esc(item.verification_token || '-')}</code></span>
                        </div>` : ''}
                    `)}

                    ${panel('Riwayat Log Disposisi', logs.length ? `
                        <ol class="relative ml-3 space-y-5 border-l border-slate-200 pl-6">
                            ${logs.map((log) => `
                                <li class="relative">
                                    <span class="absolute -left-[31px] top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full ring-4 ring-white ${log.aksi === 'ditolak' ? 'bg-rose-500' : log.aksi === 'disetujui' ? 'bg-emerald-500' : 'bg-brand-500'}"></span>
                                    <p class="text-xs font-bold text-slate-900">${esc(log.aksi.toUpperCase())} <span class="font-normal text-slate-500">• ${esc(log.actor_identifier)}</span></p>
                                    <p class="mt-0.5 text-xs text-slate-600">${esc(log.catatan || '—')}</p>
                                    <p class="mt-1 text-[10px] text-slate-400">${esc(formatDateTime(log.created_at))}</p>
                                </li>
                            `).join('')}
                        </ol>
                    ` : '<p class="py-6 text-center text-xs text-slate-500">Belum ada log disposisi untuk pengajuan ini.</p>', 'Catatan & aktivitas verifikasi')}
                </div>
            </div>
        `;

        const downloadBtn = container.querySelector('[data-download-surat]');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', async () => {
                const config = refs['tata-naskah-configs'].items[0] || null;
                downloadSurat(item, config);
            });
        }
    }

    renderDetail();
    return null;
}
