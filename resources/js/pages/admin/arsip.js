import { getCollection, loadPengajuanRefs, enrichPengajuan } from '../../core/data.js';
import {
    downloadSurat,
    esc,
    formatDate,
    initFlatpickr,
    initTomSelect,
    loadingState,
    localIso,
    mountDataTable,
    pageHeader,
    panel,
    sourceBadge,
    swalToast,
} from '../../core/ui.js';

function exportCsv(rows) {
    const headers = ['Kode Pengajuan', 'Nomor Surat', 'NIM', 'Nama Mahasiswa', 'Prodi', 'Laboratorium', 'Tanggal Pinjam', 'Sesi', 'Verification Token', 'Status'];
    const escapeCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const lines = [headers.map(escapeCell).join(',')];
    rows.forEach((row) => {
        lines.push([
            row.kode_pengajuan,
            row.nomor_surat,
            row.nim,
            row.mahasiswa?.nama || '',
            row.prodi?.nama_prodi || '',
            row.laboratorium?.kode_lab || '',
            row.tanggal_pinjam,
            row.sesiJadwal?.nama_sesi || '',
            row.verification_token,
            row.status,
        ].map(escapeCell).join(','));
    });
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `arsip-surat-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export async function renderAdminArsip(container) {
    container.innerHTML = loadingState('Memuat arsip surat terbit…');

    const [pengajuanRes, refs] = await Promise.all([
        getCollection('pengajuan-labs', { force: true }),
        loadPengajuanRefs(),
    ]);
    const all = pengajuanRes.items
        .map((item) => enrichPengajuan(item, refs))
        .filter((item) => item.status === 'disetujui' && item.nomor_surat);
    const prodis = refs.prodis.items;
    const config = refs['tata-naskah-configs'].items[0] || null;
    let filtered = [...all];

    container.innerHTML = `
        ${pageHeader({
            title: 'Arsip Surat Terbit',
            subtitle: 'Rekap surat izin laboratorium yang telah bernomor & disetujui pimpinan.',
            actions: '<button type="button" id="arsip-export" class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Ekspor CSV</button>',
        })}

        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-end gap-3">
                <div>
                    <label for="arsip-prodi" class="mb-1 block text-[11px] font-semibold text-slate-600">Filter Prodi</label>
                    <select id="arsip-prodi" class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs">
                        <option value="">Semua Prodi</option>
                        ${prodis.map((p) => `<option value="${esc(p.id_sms)}">${esc(p.nama_prodi)}</option>`).join('')}
                    </select>
                </div>
                <div>
                    <label for="arsip-tanggal" class="mb-1 block text-[11px] font-semibold text-slate-600">Filter Tanggal Pinjam</label>
                    <input id="arsip-tanggal" type="text" class="flatpickr-input !py-1.5 !text-xs !w-64" placeholder="Pilih rentang tanggal…">
                </div>
                <button type="button" id="arsip-reset" class="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200">Reset</button>
            </div>
            ${sourceBadge(pengajuanRes.source)}
        </div>

        ${panel('Tabel Arsip Surat', `
            <div class="overflow-x-auto"><table id="arsip-table" class="w-full text-sm"></table></div>
            <p id="arsip-count" class="mt-3 text-xs text-slate-500">Menampilkan ${all.length} surat</p>
        `)}
    `;

    const table = mountDataTable('#arsip-table', {
        data: all,
        pageLength: 10,
        columns: [
            { title: 'Nomor Surat', data: 'nomor_surat', render: (data, type) => type === 'display' ? `<span class="font-mono text-xs font-bold text-brand-700">${esc(data)}</span>` : data },
            { title: 'Kode Pengajuan', data: 'kode_pengajuan', render: (data, type) => type === 'display' ? `<span class="font-mono text-[11px] text-slate-600">${esc(data)}</span>` : data },
            { title: 'Pemohon', data: 'nim', render: (data, type, row) => type === 'display' ? `<p class="font-semibold text-slate-800">${esc(row.mahasiswa?.nama || data)}</p><p class="text-[11px] text-slate-500">${esc(data)}</p>` : data },
            { title: 'Prodi', data: 'prodi', render: (data, type, row) => type === 'display' ? (row.prodi?.nama_prodi || '-') : row.prodi?.nama_prodi || '' },
            { title: 'Laboratorium', data: 'laboratorium', render: (data, type, row) => type === 'display' ? (row.laboratorium?.kode_lab || '-') : row.laboratorium?.kode_lab || '' },
            { title: 'Tanggal Pinjam', data: 'tanggal_pinjam', render: (data, type) => type === 'display' ? formatDate(data) : data },
            {
                title: 'Verification Token',
                data: 'verification_token',
                render: (data, type) => type === 'display'
                    ? `<span class="font-mono text-[10px] text-slate-500" title="${esc(data || '')}">${esc(data ? data.slice(0, 13) + '…' : '-')}</span>`
                    : data || '',
            },
            {
                title: 'Aksi',
                data: null,
                orderable: false,
                searchable: false,
                render: (d, type, row) => type !== 'display' ? '' : `<button type="button" data-unduh="${row.id}" class="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700">Unduh PDF</button>`,
            },
        ],
        order: [[0, 'desc']],
    });

    function applyFilters() {
        const prodiId = prodiSelect.value;
        const range = datePicker?.selectedDates || [];
        const start = range.length === 2 ? localIso(range[0]) : null;
        const end = range.length === 2 ? localIso(range[1]) : null;
        filtered = all.filter((row) => {
            const matchProdi = !prodiId || row.id_sms === prodiId;
            const date = String(row.tanggal_pinjam).slice(0, 10);
            const matchDate = !start || !end || (date >= start && date <= end);
            return matchProdi && matchDate;
        });
        table.clear().rows.add(filtered).draw();
        container.querySelector('#arsip-count').textContent = `Menampilkan ${filtered.length} dari ${all.length} surat`;
    }

    const prodiSelect = container.querySelector('#arsip-prodi');
    const datePicker = initFlatpickr(container.querySelector('#arsip-tanggal'), {
        mode: 'range',
        onChange: () => applyFilters(),
    });
    const prodiSelectTs = initTomSelect(prodiSelect, { onChange: () => applyFilters() });
    container.querySelector('#arsip-reset').addEventListener('click', () => {
        prodiSelectTs?.setValue('', true);
        datePicker.clear();
        applyFilters();
    });
    container.querySelector('#arsip-export').addEventListener('click', () => {
        if (!filtered.length) {
            swalToast('Tidak ada data untuk diekspor', 'warning');
            return;
        }
        exportCsv(filtered);
        swalToast(`Mengekspor ${filtered.length} surat ke CSV`, 'success');
    });

    container.querySelector('#arsip-table').addEventListener('click', (event) => {
        const btn = event.target.closest('[data-unduh]');
        if (!btn) {
            return;
        }
        const item = all.find((x) => Number(x.id) === Number(btn.dataset.unduh));
        if (item) {
            downloadSurat(item, config);
        }
    });

    return null;
}
