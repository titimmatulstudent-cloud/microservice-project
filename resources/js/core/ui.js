import DataTable from 'datatables.net-dt';
import TomSelect from 'tom-select';
import flatpickr from 'flatpickr';
import { Indonesian } from 'flatpickr/dist/esm/l10n/id.js';
import Swal from 'sweetalert2';

flatpickr.localize(Indonesian);

const cleanups = [];

export function registerCleanup(fn) {
    if (typeof fn === 'function') {
        cleanups.push(fn);
    }
    return fn;
}

export function runCleanups() {
    while (cleanups.length) {
        const fn = cleanups.pop();
        try {
            fn();
        } catch {
            // ignore cleanup errors during navigation
        }
    }
}

export function esc(value) {
    if (value === null || value === undefined) {
        return '';
    }
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatDate(value) {
    if (!value) {
        return '—';
    }
    const date = new Date(String(value).slice(0, 10) + 'T00:00:00');
    if (Number.isNaN(date.getTime())) {
        return String(value);
    }
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
    if (!value) {
        return '—';
    }
    const date = new Date(value.replace(' ', 'T'));
    if (Number.isNaN(date.getTime())) {
        return String(value);
    }
    return date.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function formatTime(value) {
    if (!value) {
        return '—';
    }
    return String(value).slice(0, 5);
}

export function localIso(date) {
    const d = date instanceof Date ? date : new Date(date);
    const offset = d.getTimezoneOffset();
    return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function todayIso() {
    return localIso(new Date());
}

export function statusBadge(status) {
    const map = {
        menunggu_review: { label: 'Menunggu Review', cls: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
        disetujui: { label: 'Disetujui', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
        ditolak: { label: 'Ditolak', cls: 'bg-rose-50 text-rose-700 ring-rose-200', dot: 'bg-rose-500' },
        diajukan: { label: 'Diajukan', cls: 'bg-sky-50 text-sky-700 ring-sky-200', dot: 'bg-sky-500' },
        pdf_dibuat: { label: 'PDF Dibuat', cls: 'bg-indigo-50 text-indigo-700 ring-indigo-200', dot: 'bg-indigo-500' },
    };
    const item = map[status] || { label: status || '—', cls: 'bg-slate-100 text-slate-600 ring-slate-200', dot: 'bg-slate-400' };
    return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${item.cls}"><span class="h-1.5 w-1.5 rounded-full ${item.dot}"></span>${esc(item.label)}</span>`;
}

export function swalAlert(options = {}) {
    return Swal.fire({
        customClass: { popup: 'rounded-2xl' },
        buttonsStyling: false,
        confirmButtonText: 'OK',
        confirmButtonClass: 'rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 focus:outline-none',
        ...options,
    });
}

export function swalToast(title, icon = 'success', timer = 2200) {
    return Swal.fire({
        toast: true,
        position: 'top-end',
        icon,
        title,
        showConfirmButton: false,
        timer,
        timerProgressBar: true,
        customClass: { popup: 'rounded-xl' },
    });
}

export async function swalConfirm({ title = 'Konfirmasi', text = '', confirmButtonText = 'Ya, lanjutkan', icon = 'question' } = {}) {
    const result = await Swal.fire({
        title,
        text,
        icon,
        showCancelButton: true,
        confirmButtonText,
        cancelButtonText: 'Batal',
        buttonsStyling: false,
        customClass: {
            popup: 'rounded-2xl',
            confirmButton: 'rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 mr-2',
            cancelButton: 'rounded-lg bg-slate-100 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200',
        },
    });
    return result.isConfirmed;
}

export async function swalRejectPrompt() {
    const result = await Swal.fire({
        title: 'Tolak Pengajuan',
        input: 'textarea',
        inputLabel: 'Alasan Penolakan',
        inputPlaceholder: 'Tuliskan alasan penolakan secara jelas (wajib diisi)…',
        inputAttributes: { 'aria-label': 'Alasan penolakan' },
        showCancelButton: true,
        confirmButtonText: 'Tolak Pengajuan',
        cancelButtonText: 'Batal',
        icon: 'warning',
        buttonsStyling: false,
        customClass: {
            popup: 'rounded-2xl',
            confirmButton: 'rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700 mr-2',
            cancelButton: 'rounded-lg bg-slate-100 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200',
        },
        inputValidator: (value) => (!value || !value.trim() ? 'Alasan penolakan wajib diisi' : null),
    });
    return result.isConfirmed ? String(result.value).trim() : null;
}

export async function swalError(error, title = 'Terjadi Kesalahan') {
    const message = error instanceof Error ? error.message : String(error || 'Permintaan gagal');
    return swalAlert({ icon: 'error', title, text: message, confirmButtonText: 'Tutup' });
}

export function initTomSelect(element, options = {}) {
    if (!element) {
        return null;
    }
    const instance = new TomSelect(element, {
        create: false,
        allowEmptyOption: true,
        ...options,
    });
    registerCleanup(() => instance.destroy());
    return instance;
}

export function initFlatpickr(element, options = {}) {
    if (!element) {
        return null;
    }
    const instance = flatpickr(element, {
        dateFormat: 'Y-m-d',
        locale: 'id',
        allowInput: false,
        ...options,
    });
    registerCleanup(() => instance.destroy());
    return instance;
}

export function initFlatpickrRange(element, options = {}) {
    return initFlatpickr(element, { mode: 'range', ...options });
}

const DATA_TABLE_LANGUAGE = {
    search: 'Cari:',
    searchPlaceholder: 'Ketik kata kunci…',
    lengthMenu: 'Tampilkan _MENU_ data',
    info: 'Menampilkan _START_–_END_ dari _TOTAL_ data',
    infoEmpty: 'Tidak ada data',
    infoFiltered: '(difilter dari _MAX_ total data)',
    zeroRecords: 'Tidak ditemukan data yang cocok',
    paginate: { first: '«', previous: '‹', next: '›', last: '»' },
};

export function mountDataTable(selector, config = {}) {
    const element = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!element) {
        return null;
    }
    try {
        const existing = DataTable.get(element);
        if (existing) {
            existing.destroy();
        }
    } catch {
        // no existing instance
    }

    const dt = new DataTable(element, {
        data: config.data || [],
        columns: config.columns || [],
        pageLength: config.pageLength || 10,
        lengthMenu: [10, 25, 50, 100],
        order: config.order || [],
        autoWidth: false,
        language: DATA_TABLE_LANGUAGE,
        ...config,
    });

    registerCleanup(() => {
        try {
            dt.destroy();
        } catch {
            // ignore
        }
    });
    return dt;
}

export function statCard({ label, value, sublabel = '', icon = '', tone = 'brand', action = '' }) {
    const tones = {
        brand: 'bg-brand-50 text-brand-600',
        amber: 'bg-amber-50 text-amber-600',
        emerald: 'bg-emerald-50 text-emerald-600',
        rose: 'bg-rose-50 text-rose-600',
        indigo: 'bg-indigo-50 text-indigo-600',
    };
    return `
        <div class="silab-fade rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div class="flex items-start justify-between gap-3">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">${esc(label)}</p>
                    <p class="mt-2 text-3xl font-bold tracking-tight text-slate-900">${esc(value)}</p>
                    ${sublabel ? `<p class="mt-1 text-xs text-slate-500">${esc(sublabel)}</p>` : ''}
                </div>
                <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone] || tones.brand}">
                    ${icon}
                </div>
            </div>
            ${action ? `<div class="mt-4 border-t border-slate-100 pt-3">${action}</div>` : ''}
        </div>
    `;
}

export function pageHeader({ title, subtitle = '', actions = '' }) {
    return `
        <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold tracking-tight text-slate-900">${esc(title)}</h1>
                ${subtitle ? `<p class="mt-1 text-sm text-slate-500">${esc(subtitle)}</p>` : ''}
            </div>
            <div class="flex flex-wrap items-center gap-2">${actions}</div>
        </div>
    `;
}

export function panel(title, body, subtitle = '') {
    return `
        <section class="silab-fade rounded-xl border border-slate-200/80 bg-white shadow-sm">
            ${title ? `
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                <div>
                    <h2 class="text-sm font-semibold text-slate-900">${esc(title)}</h2>
                    ${subtitle ? `<p class="mt-0.5 text-xs text-slate-500">${esc(subtitle)}</p>` : ''}
                </div>
            </div>` : ''}
            <div class="p-5">${body}</div>
        </section>
    `;
}

export function loadingState(message = 'Memuat data…') {
    return `
        <div class="flex flex-col items-center justify-center gap-3 py-14 text-slate-500">
            <span class="h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-brand-600"></span>
            <span class="text-sm">${esc(message)}</span>
        </div>
    `;
}

export function emptyState(message = 'Belum ada data', description = '') {
    return `
        <div class="flex flex-col items-center justify-center py-12 text-center">
            <div class="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/></svg>
            </div>
            <p class="mt-3 text-sm font-semibold text-slate-700">${esc(message)}</p>
            ${description ? `<p class="mt-1 text-xs text-slate-500">${esc(description)}</p>` : ''}
        </div>
    `;
}

export function sourceBadge(source) {
    if (source === 'mock') {
        return '<span class="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200" title="Backend tidak merespons; menampilkan data contoh dari db_silab_2.sql">Mode Contoh (db_silab_2.sql)</span>';
    }
    return '<span class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">Terhubung API</span>';
}

export function openModal({ title, subtitle = '', body, size = 'max-w-2xl', onSubmit }) {
    const backdrop = document.createElement('div');
    backdrop.className = 'fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs';
    backdrop.innerHTML = `
        <div class="silab-fade flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${size}">
            <div class="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
                <div>
                    <h3 class="text-base font-bold text-slate-900">${esc(title)}</h3>
                    ${subtitle ? `<p class="mt-0.5 text-xs text-slate-500">${esc(subtitle)}</p>` : ''}
                </div>
                <button type="button" data-modal-close class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Tutup">
                    <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
            </div>
            <div class="overflow-y-auto px-6 py-5">${body}</div>
            <div class="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
                <button type="button" data-modal-close class="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Batal</button>
                ${onSubmit ? '<button type="submit" form="silab-modal-form" data-modal-submit class="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700">Simpan</button>' : ''}
            </div>
        </div>
    `;

    document.body.appendChild(backdrop);

    const close = () => {
        document.removeEventListener('keydown', onEsc);
        backdrop.remove();
    };
    const onEsc = (event) => {
        if (event.key === 'Escape') {
            close();
        }
    };

    backdrop.querySelectorAll('[data-modal-close]').forEach((btn) => btn.addEventListener('click', close));
    backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) {
            close();
        }
    });
    document.addEventListener('keydown', onEsc);
    registerCleanup(close);

    const form = backdrop.querySelector('#silab-modal-form');
    if (form && typeof onSubmit === 'function') {
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const submitBtn = backdrop.querySelector('[data-modal-submit]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Menyimpan…';
            }
            try {
                const result = await onSubmit(form, close);
                if (result !== false) {
                    close();
                }
            } finally {
                if (submitBtn && backdrop.isConnected) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Simpan';
                }
            }
        });
    }

    return { element: backdrop, close };
}

export function field(label, name, { type = 'text', value = '', required = false, placeholder = '', attrs = '', help = '' } = {}) {
    return `
        <div>
            <label for="field-${esc(name)}" class="mb-1.5 block text-xs font-semibold text-slate-700">${esc(label)} ${required ? '<span class="text-rose-500">*</span>' : ''}</label>
            <input id="field-${esc(name)}" name="${esc(name)}" type="${esc(type)}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${required ? 'required' : ''} ${attrs}
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
            ${help ? `<p class="mt-1 text-[11px] text-slate-500">${esc(help)}</p>` : ''}
        </div>
    `;
}

export function selectField(label, name, options, { value = '', required = false, help = '' } = {}) {
    return `
        <div>
            <label for="field-${esc(name)}" class="mb-1.5 block text-xs font-semibold text-slate-700">${esc(label)} ${required ? '<span class="text-rose-500">*</span>' : ''}</label>
            <select id="field-${esc(name)}" name="${esc(name)}" ${required ? 'required' : ''}
                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                ${options.map((opt) => {
                    const optValue = typeof opt === 'object' ? opt.value : opt;
                    const optLabel = typeof opt === 'object' ? opt.label : opt;
                    return `<option value="${esc(optValue)}" ${String(optValue) === String(value) ? 'selected' : ''}>${esc(optLabel)}</option>`;
                }).join('')}
            </select>
            ${help ? `<p class="mt-1 text-[11px] text-slate-500">${esc(help)}</p>` : ''}
        </div>
    `;
}

export function previewNomorSurat(format = '{nomor}/UNUJA-FT/LAB/{bln_romawi}/{tahun}', nomor = 1, tahun = 2026, tanggal = new Date()) {
    const romawi = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const bulan = romawi[new Date(tanggal).getMonth()] || 'I';
    const padded = String(nomor).padStart(3, '0');
    return String(format)
        .replaceAll('{nomor}', padded)
        .replaceAll('{bln_romawi}', bulan)
        .replaceAll('{tahun}', String(tahun));
}

export function downloadSurat(pengajuan, config = null) {
    const nomor = pengajuan.nomor_surat || 'Belum bernomor';
    const token = pengajuan.verification_token || '-';
    const mhs = pengajuan.mahasiswa || { nama: pengajuan.nim, prodi: pengajuan.prodi?.nama_prodi || '' };
    const lab = pengajuan.laboratorium?.nama_lab || pengajuan.laboratorium?.kode_lab || '-';
    const sesi = pengajuan.sesiJadwal?.nama_sesi || '-';
    const jam = pengajuan.sesiJadwal
        ? `${formatTime(pengajuan.sesiJadwal.jam_mulai)}–${formatTime(pengajuan.sesiJadwal.jam_selesai)} WIB`
        : '-';

    const html = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Surat Izin Lab ${esc(nomor)}</title>
<style>
  body{font-family:Georgia,serif;color:#111;margin:0;padding:40px;font-size:12pt;line-height:1.6}
  .kop{text-align:center;border-bottom:3px double #111;padding-bottom:12px;margin-bottom:24px}
  .kop .univ{font-weight:bold;font-size:15pt;letter-spacing:.5px}
  .kop .fak{font-size:12pt}
  .kop .alamat{font-size:9pt;font-style:italic}
  .judul{text-align:center;font-weight:bold;text-decoration:underline;margin:18px 0}
  .nomor{text-align:center;margin-bottom:20px}
  table.meta{border-collapse:collapse;width:100%;margin-bottom:18px}
  table.meta td{padding:4px 8px;vertical-align:top}
  table.meta td:first-child{width:170px}
  .ttd{float:right;text-align:center;margin-top:36px;min-width:220px}
  .footer{clear:both;margin-top:60px;font-size:9pt;color:#555;border-top:1px solid #ccc;padding-top:8px}
</style></head><body>
<div class="kop">
  <div class="univ">UNIVERSITAS NUJAH AL-ISLAM (UNUJA)</div>
  <div class="fak">FAKULTAS TEKNIK</div>
  <div class="alamat">Jl. Raya Cikarang–Cibarusah, Bekasi, Jawa Barat • ${esc(config?.kop_header_path || 'Kop Resmi FT UNUJA')}</div>
</div>
<div class="judul">SURAT KETERANGAN IZIN PENGGUNAAN LABORATORIUM</div>
<div class="nomor">Nomor: ${esc(nomor)}</div>
<p>Yang bertanda tangan di bawah ini, Pimpinan Fakultas Teknik UNUJA, menerangkan bahwa:</p>
<table class="meta">
  <tr><td>Nama Mahasiswa</td><td>: ${esc(mhs.nama || '-')}</td></tr>
  <tr><td>NIM</td><td>: ${esc(pengajuan.nim || '-')}</td></tr>
  <tr><td>Program Studi</td><td>: ${esc(mhs.prodi || pengajuan.prodi?.nama_prodi || '-')}</td></tr>
  <tr><td>Laboratorium</td><td>: ${esc(lab)}</td></tr>
  <tr><td>Mata Kuliah</td><td>: ${esc(pengajuan.matakuliah?.nama_matkul || '-')}</td></tr>
  <tr><td>Tanggal Pinjam</td><td>: ${esc(formatDate(pengajuan.tanggal_pinjam))}</td></tr>
  <tr><td>Sesi / Jam</td><td>: ${esc(sesi)} (${esc(jam)})</td></tr>
  <tr><td>Jumlah Peserta</td><td>: ${esc(pengajuan.jumlah_peserta ?? '-')} orang</td></tr>
  <tr><td>Keperluan</td><td>: ${esc(pengajuan.keperluan || '-')}</td></tr>
</table>
<p>Dengan ini diberikan izin untuk menggunakan laboratorium tersebut di atas dengan mematuhi tata tertib laboratorium yang berlaku.</p>
<div class="ttd">
  <div>Bekasi, ${esc(formatDate(pengajuan.updated_at || pengajuan.created_at))}</div>
  <div>Pimpinan Fakultas Teknik</div>
  <div style="height:90px"></div>
  <div><u>( ........................................ )</u></div>
  <div style="font-size:9pt">${esc(config?.stempel_path ? 'Stempel: ' + config.stempel_path : 'Stempel Resmi FT UNUJA')}</div>
</div>
<div class="footer">Kode Pengajuan: ${esc(pengajuan.kode_pengajuan || '-')} • Verification Token: ${esc(token)}<br>Dokumen ini diverifikasi melalui portal SI-LAB FT UNUJA.</div>
<script>window.onload=function(){window.print();};</script></body></html>`;

    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) {
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `Surat-${String(nomor).replace(/[^\w-]/g, '_')}.html`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        swalToast('Popup diblokir; surat diunduh sebagai berkas HTML', 'info', 3500);
        return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
}
