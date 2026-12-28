import { getCollection, loadPengajuanRefs, enrichPengajuan } from '../../core/data.js';
import { mergeDisposisiLogs } from '../../core/disposisi.js';
import {
    downloadSurat,
    esc,
    formatDate,
    formatDateTime,
    loadingState,
    mountDataTable,
    pageHeader,
    panel,
    sourceBadge,
    statusBadge,
} from '../../core/ui.js';

export async function renderPimpinanRiwayat(container) {
    container.innerHTML = loadingState('Memuat riwayat disposisi…');

    const [pengajuanRes, logsRes, refs] = await Promise.all([
        getCollection('pengajuan-labs', { force: true }),
        getCollection('disposisi-logs', { force: true }),
        loadPengajuanRefs(),
    ]);
    const processed = pengajuanRes.items
        .map((item) => enrichPengajuan(item, refs))
        .filter((item) => item.status === 'disetujui' || item.status === 'ditolak')
        .sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
    const logs = mergeDisposisiLogs(logsRes.items).sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    const config = refs['tata-naskah-configs'].items[0] || null;

    container.innerHTML = `
        ${pageHeader({
            title: 'Riwayat Disposisi',
            subtitle: 'Rekap seluruh permohonan yang telah diproses beserta catatan verifikasi.',
        })}

        <div class="mb-4 flex items-center justify-between gap-3">
            <p class="text-xs text-slate-500">${processed.length} permohonan selesai diproses • ${logs.length} entri log disposisi</p>
            ${sourceBadge(pengajuanRes.source)}
        </div>

        <div class="space-y-6">
            ${panel('Rekap Permohonan Diproses', `
                <div class="overflow-x-auto">
                    <table id="pimpinan-riwayat-table" class="w-full text-sm"></table>
                </div>
            `)}

            ${panel('Log Disposisi Terbaru', `
                <div class="max-h-96 overflow-y-auto">
                    <table id="pimpinan-log-table" class="w-full text-sm"></table>
                </div>
            `, 'Gabungan log API backend dan tindakan lokal')}
        </div>
    `;

    mountDataTable('#pimpinan-riwayat-table', {
        data: processed,
        columns: [
            {
                title: 'Kode Pengajuan',
                data: 'kode_pengajuan',
                render: (data, type) => type === 'display' ? `<span class="font-mono text-xs font-semibold text-brand-700">${esc(data)}</span>` : data,
            },
            {
                title: 'Pemohon',
                data: 'nim',
                render: (data, type, row) => type === 'display' ? `<p class="font-semibold text-slate-800">${esc(row.mahasiswa?.nama || data)}</p><p class="text-[11px] text-slate-500">${esc(data)}</p>` : data,
            },
            {
                title: 'Lab & Jadwal',
                data: 'tanggal_pinjam',
                render: (data, type, row) => type === 'display' ? `${esc(row.laboratorium?.kode_lab || '-')}<div class="text-[11px] text-slate-500">${esc(formatDate(data))} • ${esc(row.sesiJadwal?.nama_sesi || '')}</div>` : data,
            },
            { title: 'Status', data: 'status', render: (data, type) => type === 'display' ? statusBadge(data) : data },
            {
                title: 'Nomor Surat',
                data: 'nomor_surat',
                render: (data, type) => type === 'display' ? (data ? `<span class="font-mono text-xs">${esc(data)}</span>` : '—') : data || '',
            },
            {
                title: 'Diproses',
                data: 'updated_at',
                render: (data, type) => type === 'display' ? `<span class="text-xs">${esc(formatDateTime(data))}</span>` : data || '',
            },
            {
                title: 'Aksi',
                data: null,
                orderable: false,
                searchable: false,
                render: (d, type, row) => type !== 'display' ? '' : (row.status === 'disetujui'
                    ? `<button type="button" data-unduh="${row.id}" class="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700">Unduh PDF</button>`
                    : '<span class="text-slate-400">—</span>'),
            },
        ],
        order: [[5, 'desc']],
    });

    mountDataTable('#pimpinan-log-table', {
        data: logs,
        pageLength: 10,
        columns: [
            { title: 'ID', data: 'id' },
            { title: 'Pengajuan ID', data: 'pengajuan_id' },
            { title: 'Aktor', data: 'actor_identifier', render: (data, type) => type === 'display' ? `<span class="font-mono text-xs font-semibold">${esc(data)}</span>` : data },
            { title: 'Aksi', data: 'aksi', render: (data, type) => type === 'display' ? statusBadge(data) : data },
            { title: 'Catatan', data: 'catatan', render: (data, type) => type === 'display' ? `<span class="text-xs text-slate-600">${esc(data || '—')}</span>` : data || '' },
            { title: 'Waktu', data: 'created_at', render: (data, type) => type === 'display' ? `<span class="text-xs">${esc(formatDateTime(data))}</span>` : data || '' },
        ],
        order: [[0, 'desc']],
    });

    container.querySelector('#pimpinan-riwayat-table').addEventListener('click', (event) => {
        const btn = event.target.closest('[data-unduh]');
        if (!btn) {
            return;
        }
        const item = processed.find((x) => Number(x.id) === Number(btn.dataset.unduh));
        if (item) {
            downloadSurat(item, config);
        }
    });

    return null;
}
