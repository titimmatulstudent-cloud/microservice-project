import { api } from '../../api/endpoints.js';
import { getCollection, invalidateCollection, loadPengajuanRefs, enrichPengajuan } from '../../core/data.js';
import { addLocalDisposisiLog } from '../../core/disposisi.js';
import { getSession } from '../../core/state.js';
import {
    downloadSurat,
    esc,
    formatDate,
    formatDateTime,
    formatTime,
    initTomSelect,
    loadingState,
    mountDataTable,
    pageHeader,
    panel,
    previewNomorSurat,
    sourceBadge,
    statusBadge,
    swalAlert,
    swalConfirm,
    swalError,
    swalRejectPrompt,
    swalToast,
    todayIso,
} from '../../core/ui.js';

function urgencyBadge(item) {
    const today = new Date(`${todayIso()}T00:00:00`);
    const target = new Date(String(item.tanggal_pinjam).slice(0, 10) + 'T00:00:00');
    const diff = Math.round((target - today) / 86400000);
    if (diff < 0) {
        return '<span class="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">Lewat Jadwal</span>';
    }
    if (diff <= 2) {
        return '<span class="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">Mendesak (H-' + diff + ')</span>';
    }
    return '<span class="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">Reguler (H-' + diff + ')</span>';
}

function uuid() {
    if (window.crypto?.randomUUID) {
        return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
}

export async function renderPimpinanVerifikasi(container) {
    const session = getSession();
    container.innerHTML = loadingState('Memuat daftar pengajuan…');

    const [pengajuanRes, refs, mahasiswaRes] = await Promise.all([
        getCollection('pengajuan-labs', { force: true }),
        loadPengajuanRefs(),
        getCollection('mahasiswas'),
    ]);
    const items = pengajuanRes.items.map((item) => enrichPengajuan(item, refs));
    const mahasiswaByNim = new Map(mahasiswaRes.items.map((m) => [m.nim, m]));
    const config = refs['tata-naskah-configs'].items[0] || null;
    let activeId = items.find((x) => x.status === 'menunggu_review')?.id || items[0]?.id || null;

    container.innerHTML = `
        ${pageHeader({
            title: 'Verifikasi Pengajuan Lab',
            subtitle: 'Periksa detail pemohon, jadwal, dan berkas sebelum menyetujui atau menolak.',
        })}

        <div class="mb-4 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
                <label for="verif-filter" class="text-xs font-semibold text-slate-600">Filter Status:</label>
                <select id="verif-filter" class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
                    <option value="Menunggu Review">Menunggu Review</option>
                    <option value="">Semua Status</option>
                    <option value="Disetujui">Disetujui</option>
                    <option value="Ditolak">Ditolak</option>
                </select>
            </div>
            ${sourceBadge(pengajuanRes.source)}
        </div>

        <div class="grid gap-6 xl:grid-cols-12">
            <section class="silab-fade rounded-xl border border-slate-200/80 bg-white shadow-sm xl:col-span-7">
                <div class="border-b border-slate-100 px-5 py-4">
                    <h2 class="text-sm font-semibold text-slate-900">Daftar Pengajuan</h2>
                </div>
                <div class="overflow-x-auto p-4">
                    <table id="verif-table" class="w-full text-sm"></table>
                </div>
            </section>

            <section class="silab-fade rounded-xl border border-slate-200/80 bg-white shadow-sm xl:col-span-5">
                <div class="border-b border-slate-100 px-5 py-4">
                    <h2 class="text-sm font-semibold text-slate-900">Detail &amp; Tindakan</h2>
                </div>
                <div id="verif-detail" class="p-5"></div>
            </section>
        </div>
    `;

    initTomSelect(container.querySelector('#verif-filter'), {
        onChange: (value) => table.column(4).search(value ? value : '').draw(),
    });

    const table = mountDataTable('#verif-table', {
        data: items,
        pageLength: 10,
        columns: [
            {
                title: 'Kode',
                data: 'kode_pengajuan',
                render: (data, type, row) => type === 'display'
                    ? `<button type="button" data-pick="${row.id}" class="font-mono text-xs font-bold text-brand-700 hover:underline">${esc(data)}</button><div class="text-[10px] text-slate-400">${esc(formatDate(row.created_at))}</div>`
                    : data,
            },
            {
                title: 'Pemohon',
                data: 'nim',
                render: (data, type, row) => type === 'display'
                    ? `<p class="font-semibold text-slate-800">${esc(row.mahasiswa?.nama || data)}</p><p class="font-mono text-[11px] text-slate-500">${esc(data)}</p>`
                    : data,
            },
            {
                title: 'Lab & Jadwal',
                data: 'tanggal_pinjam',
                render: (data, type, row) => type === 'display'
                    ? `<p class="font-semibold text-slate-800">${esc(row.laboratorium?.kode_lab || '-')}</p><p class="text-[11px] text-slate-500">${esc(formatDate(data))} • ${esc(row.sesiJadwal?.nama_sesi || '')}</p>`
                    : data,
            },
            { title: 'Urgensi', data: null, orderable: false, searchable: false, render: (d, t, row) => t === 'display' ? urgencyBadge(row) : '' },
            { title: 'Status', data: 'status', render: (data, type) => type === 'display' ? statusBadge(data) : data },
            {
                title: 'Aksi',
                data: null,
                orderable: false,
                searchable: false,
                render: (d, t, row) => t === 'display'
                    ? `<button type="button" data-pick="${row.id}" class="rounded-md bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100">Detail</button>`
                    : '',
            },
        ],
        order: [],
    });

    table.column(4).search('Menunggu Review').draw();

    async function persistDecision(item, payload) {
        try {
            const res = await api.update('pengajuan-labs', item.id, payload);
            return { data: res.data, local: false };
        } catch (error) {
            if (error.status === 404 && pengajuanRes.source === 'mock') {
                return { data: { ...item, ...payload }, local: true };
            }
            throw error;
        }
    }

    function applyUpdatedItem(updated) {
        const idx = items.findIndex((x) => Number(x.id) === Number(updated.id));
        if (idx >= 0) {
            items[idx] = enrichPengajuan(updated, refs);
        }
        table.clear().rows.add(items).draw();
        renderDetail();
    }

    function renderDetail() {
        const item = items.find((x) => Number(x.id) === Number(activeId));
        const box = container.querySelector('#verif-detail');
        if (!item) {
            box.innerHTML = '<p class="py-12 text-center text-sm text-slate-500">Pilih pengajuan dari tabel untuk melihat detail.</p>';
            return;
        }
        const mhs = item.mahasiswa || mahasiswaByNim.get(item.nim) || {};
        const isPending = item.status === 'menunggu_review';
        const nextNomor = (Number(config?.nomor_urut_terakhir || 0) + 1);
        const preview = config ? previewNomorSurat(config.format_nomor, nextNomor, config.tahun_aktif, item.tanggal_pinjam || todayIso()) : `${String(nextNomor).padStart(3, '0')}/UNUJA-FT/LAB/XII/2026`;

        box.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono text-xs font-bold text-brand-700">${esc(item.kode_pengajuan)}</span>
                ${statusBadge(item.status)}
            </div>

            <div class="mt-4 rounded-lg bg-slate-50 p-4">
                <p class="text-[11px] font-bold uppercase tracking-wide text-slate-500">Data Pemohon</p>
                <p class="mt-1 text-base font-bold text-slate-900">${esc(mhs.nama || item.nim)}</p>
                <p class="text-xs text-slate-600">NIM ${esc(item.nim)} • ${esc(mhs.prodi || item.prodi?.nama_prodi || '-')} • Semester ${esc(mhs.semester ?? '-')}</p>
                <p class="mt-1 text-xs text-slate-500">${esc(mhs.email || 'Email tidak tersedia')} ${mhs.no_hp ? '• ' + esc(mhs.no_hp) : ''}</p>
            </div>

            <div class="mt-4 flex items-center gap-2">
                <span class="text-xs font-semibold text-slate-600">Urgensi:</span> ${urgencyBadge(item)}
            </div>

            <dl class="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div><dt class="text-slate-500">Laboratorium</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(item.laboratorium?.kode_lab || '-')} — ${esc(item.laboratorium?.nama_lab || '')}</dd></div>
                <div><dt class="text-slate-500">Mata Kuliah</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(item.matakuliah?.nama_matkul || '-')}</dd></div>
                <div><dt class="text-slate-500">Tanggal Pinjam</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(formatDate(item.tanggal_pinjam))}</dd></div>
                <div><dt class="text-slate-500">Sesi / Jam</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(item.sesiJadwal?.nama_sesi || '-')} (${esc(formatTime(item.sesiJadwal?.jam_mulai))}–${esc(formatTime(item.sesiJadwal?.jam_selesai))})</dd></div>
                <div><dt class="text-slate-500">Jumlah Peserta</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(item.jumlah_peserta)} orang / kapasitas ${esc(item.laboratorium?.kapasitas ?? '-')}</dd></div>
                <div><dt class="text-slate-500">Tahun Ajaran</dt><dd class="mt-0.5 font-semibold text-slate-800">${esc(item.tahunAjaran?.nm_smt || item.id_smt)}</dd></div>
                <div class="sm:col-span-2"><dt class="text-slate-500">Keperluan</dt><dd class="mt-0.5 leading-relaxed text-slate-800">${esc(item.keperluan || '-')}</dd></div>
                <div class="sm:col-span-2">
                    <dt class="text-slate-500">Berkas Pendukung</dt>
                    <dd class="mt-0.5">
                        ${item.berkas_pendukung_path
                            ? `<div class="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2"><svg class="h-4 w-4 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg><span class="truncate font-mono text-[11px] text-slate-700">${esc(item.berkas_pendukung_path)}</span></div>`
                            : '<span class="text-slate-400">Tidak ada berkas</span>'}
                    </dd>
                </div>
            </dl>

            ${item.status === 'disetujui' ? `
                <div class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                    <p class="font-bold">Nomor Surat: ${esc(item.nomor_surat || '-')}</p>
                    <p class="mt-1 font-mono text-[11px]">Token: ${esc(item.verification_token || '-')}</p>
                    <button type="button" id="verif-download" class="mt-2 rounded-md bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700">Pratinjau / Unduh Surat</button>
                </div>
            ` : ''}
            ${item.status === 'ditolak' ? '<div class="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">Pengajuan ini telah ditolak.</div>' : ''}

            ${isPending ? `
                <div class="mt-5 rounded-lg border border-brand-100 bg-brand-50/60 p-3.5 text-xs text-brand-900">
                    <p class="font-semibold">Preview Penomoran Surat</p>
                    <p class="mt-1 font-mono text-sm font-bold text-brand-700">${esc(preview)}</p>
                    <p class="mt-1 text-[11px] text-brand-700/80">Setujui akan mencatat nomor surat, verification_token, dan menandai pdf_path untuk diproses backend.</p>
                </div>
                <div class="mt-5 flex flex-wrap gap-2.5">
                    <button type="button" id="verif-approve" class="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">Setujui</button>
                    <button type="button" id="verif-reject" class="flex-1 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100">Tolak</button>
                </div>
            ` : ''}
        `;

        container.querySelector('#verif-approve')?.addEventListener('click', () => approve(item));
        container.querySelector('#verif-reject')?.addEventListener('click', () => reject(item));
        container.querySelector('#verif-download')?.addEventListener('click', () => downloadSurat(item, config));
    }

    async function approve(item) {
        const ok = await swalConfirm({
            title: 'Setujui Pengajuan?',
            text: `Nomor surat akan diterbitkan: ${previewNomorSurat(config?.format_nomor, Number(config?.nomor_urut_terakhir || 0) + 1, config?.tahun_aktif || 2026, item.tanggal_pinjam || todayIso())}`,
            confirmButtonText: 'Ya, Setujui',
            icon: 'success',
        });
        if (!ok) {
            return;
        }

        const nextNumber = Number(config?.nomor_urut_terakhir || 0) + 1;
        const nomorSurat = config
            ? previewNomorSurat(config.format_nomor, nextNumber, config.tahun_aktif, item.tanggal_pinjam || todayIso())
            : `${String(nextNumber).padStart(3, '0')}/UNUJA-FT/LAB/XII/2026`;
        const token = uuid();

        try {
            const result = await persistDecision(item, {
                status: 'disetujui',
                nomor_surat: nomorSurat,
                verification_token: token,
                pdf_path: `surat/${item.kode_pengajuan}.pdf`,
                is_slot_booked: 1,
            });

            if (config && !result.local) {
                try {
                    await api.update('tata-naskah-configs', config.id, {
                        nomor_urut_terakhir: nextNumber,
                        updated_by: session.identifier,
                    });
                    config.nomor_urut_terakhir = nextNumber;
                } catch (configError) {
                    swalToast(`Nomor surat terbit, tetapi gagal memperbarui nomor urut: ${configError.message}`, 'warning', 4000);
                }
            } else if (config && result.local) {
                config.nomor_urut_terakhir = nextNumber;
            }

            addLocalDisposisiLog({
                pengajuan_id: item.id,
                actor_identifier: session.identifier,
                aksi: 'pdf_dibuat',
                catatan: `Penomoran surat ${nomorSurat} dan tanda tangan/stempel dipicu; menunggu generate PDF backend (pdf_path).`,
            });
            addLocalDisposisiLog({
                pengajuan_id: item.id,
                actor_identifier: session.identifier,
                aksi: 'disetujui',
                catatan: `Disetujui • Nomor surat ${nomorSurat} • Token ${token}`,
            });

            if (result.local) {
                applyUpdatedItem(result.data);
                swalToast('Mode contoh: keputusan disimpan lokal (data belum ada di DB)', 'info', 3500);
            } else {
                invalidateCollection('pengajuan-labs');
                invalidateCollection('tata-naskah-configs');
                invalidateCollection('disposisi-logs');
                const [fresh, freshRefs] = await Promise.all([
                    getCollection('pengajuan-labs', { force: true }),
                    loadPengajuanRefs(true),
                ]);
                items.length = 0;
                items.push(...fresh.items.map((x) => enrichPengajuan(x, freshRefs)));
                Object.assign(config || {}, freshRefs['tata-naskah-configs'].items[0] || {});
                table.clear().rows.add(items).draw();
                renderDetail();
            }

            await swalAlert({
                icon: 'success',
                title: 'Pengajuan Disetujui',
                text: `Nomor surat ${nomorSurat} telah diterbitkan.`,
                confirmButtonText: 'OK',
            });
        } catch (error) {
            await swalError(error, 'Gagal Menyetujui Pengajuan');
        }
    }

    async function reject(item) {
        const alasan = await swalRejectPrompt();
        if (!alasan) {
            return;
        }
        try {
            const result = await persistDecision(item, {
                status: 'ditolak',
                is_slot_booked: 0,
            });
            addLocalDisposisiLog({
                pengajuan_id: item.id,
                actor_identifier: session.identifier,
                aksi: 'ditolak',
                catatan: alasan,
            });
            if (result.local) {
                applyUpdatedItem(result.data);
                swalToast('Mode contoh: penolakan disimpan lokal', 'info', 3000);
            } else {
                invalidateCollection('pengajuan-labs');
                invalidateCollection('disposisi-logs');
                const [fresh, freshRefs] = await Promise.all([
                    getCollection('pengajuan-labs', { force: true }),
                    loadPengajuanRefs(true),
                ]);
                items.length = 0;
                items.push(...fresh.items.map((x) => enrichPengajuan(x, freshRefs)));
                table.clear().rows.add(items).draw();
                renderDetail();
            }
            swalToast('Pengajuan ditolak dengan catatan revisi', 'info');
        } catch (error) {
            await swalError(error, 'Gagal Menolak Pengajuan');
        }
    }

    container.querySelector('#verif-table').addEventListener('click', (event) => {
        const btn = event.target.closest('[data-pick]');
        if (!btn) {
            return;
        }
        activeId = btn.dataset.pick;
        renderDetail();
    });

    renderDetail();
    return null;
}
