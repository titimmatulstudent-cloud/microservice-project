import { getCollection, loadPengajuanRefs, enrichPengajuan } from '../../core/data.js';
import { getSession } from '../../core/state.js';
import {
    downloadSurat,
    esc,
    formatDate,
    loadingState,
    mountDataTable,
    pageHeader,
    panel,
    sourceBadge,
    statusBadge,
} from '../../core/ui.js';

export async function renderMahasiswaRiwayat(container) {
    const session = getSession();
    container.innerHTML = loadingState('Memuat riwayat pengajuan…');

    const [pengajuanRes, refs] = await Promise.all([
        getCollection('pengajuan-labs', { force: true }),
        loadPengajuanRefs(),
    ]);
    const items = pengajuanRes.items
        .map((item) => enrichPengajuan(item, refs))
        .filter((item) => item.nim === session.identifier)
        .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    const config = refs['tata-naskah-configs'].items[0] || null;

    container.innerHTML = `
        ${pageHeader({
            title: 'Riwayat & Unduh Surat',
            subtitle: 'Daftar seluruh pengajuan lab Anda serta surat izin yang sudah terbit.',
            actions: '<a href="#/mahasiswa/pengajuan" class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">+ Ajukan Lab</a>',
        })}

        <div class="mb-4 flex items-center justify-between gap-3">
            <p class="text-xs text-slate-500">${items.filter((x) => x.status === 'disetujui').length} surat izin tersedia untuk diunduh</p>
            ${sourceBadge(pengajuanRes.source)}
        </div>

        ${panel('Tabel Riwayat Pengajuan', `
            <div class="overflow-x-auto">
                <table id="riwayat-table" class="w-full text-sm"></table>
            </div>
        `)}
    `;

    mountDataTable('#riwayat-table', {
        data: items,
        columns: [
            {
                title: 'Kode Pengajuan',
                data: 'kode_pengajuan',
                render: (data, type, row) => type === 'display'
                    ? `<span class="font-mono text-xs font-semibold text-brand-700">${esc(data)}</span><div class="text-[11px] text-slate-400">${esc(formatDate(row.created_at))}</div>`
                    : data,
            },
            {
                title: 'Laboratorium',
                data: 'laboratorium',
                render: (data, type, row) => type === 'display'
                    ? `<span class="font-semibold text-slate-800">${esc(row.laboratorium?.kode_lab || '-')}</span><div class="text-[11px] text-slate-500">${esc(row.laboratorium?.nama_lab || '')}</div>`
                    : row.laboratorium?.kode_lab || '',
            },
            {
                title: 'Tanggal & Sesi',
                data: 'tanggal_pinjam',
                render: (data, type, row) => type === 'display'
                    ? `<span class="font-medium text-slate-800">${esc(formatDate(data))}</span><div class="text-[11px] text-slate-500">${esc(row.sesiJadwal?.nama_sesi || '-')}</div>`
                    : data,
            },
            { title: 'Peserta', data: 'jumlah_peserta', render: (data, type) => type === 'display' ? `${esc(data)} org` : data },
            {
                title: 'Status',
                data: 'status',
                render: (data, type) => type === 'display' ? statusBadge(data) : data,
            },
            {
                title: 'Nomor Surat',
                data: 'nomor_surat',
                render: (data, type) => type === 'display'
                    ? (data ? `<span class="font-mono text-xs text-slate-700">${esc(data)}</span>` : '<span class="text-slate-400">—</span>')
                    : data || '',
            },
            {
                title: 'Aksi',
                data: null,
                orderable: false,
                searchable: false,
                render: (data, type, row) => {
                    if (type !== 'display') {
                        return '';
                    }
                    const actions = [`<a href="#/mahasiswa/tracking?id=${row.id}" class="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-brand-300 hover:text-brand-600">Tracking</a>`];
                    if (row.status === 'disetujui') {
                        actions.push(`<button type="button" data-unduh="${row.id}" class="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700">Unduh PDF</button>`);
                    }
                    return `<div class="flex flex-wrap gap-1.5">${actions.join('')}</div>`;
                },
            },
        ],
        order: [[0, 'desc']],
    });

    container.querySelector('#riwayat-table').addEventListener('click', (event) => {
        const btn = event.target.closest('[data-unduh]');
        if (!btn) {
            return;
        }
        const item = items.find((x) => Number(x.id) === Number(btn.dataset.unduh));
        if (item) {
            downloadSurat(item, config);
        }
    });

    return null;
}
