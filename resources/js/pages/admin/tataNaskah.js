import { api, diffPayload } from '../../api/endpoints.js';
import { getCollection, invalidateCollection } from '../../core/data.js';
import { getSession } from '../../core/state.js';
import {
    esc,
    field,
    loadingState,
    pageHeader,
    panel,
    previewNomorSurat,
    sourceBadge,
    swalError,
    swalToast,
} from '../../core/ui.js';

export async function renderAdminTataNaskah(container) {
    const session = getSession();
    container.innerHTML = loadingState('Memuat konfigurasi tata naskah…');

    const [configRes, lembagaRes] = await Promise.all([
        getCollection('tata-naskah-configs', { force: true }),
        getCollection('lembagas'),
    ]);
    const config = configRes.items.find((x) => Number(x.is_active) !== 0) || configRes.items[0] || {};
    const lembagas = lembagaRes.items;

    const nomorPreview = previewNomorSurat(config.format_nomor, Number(config.nomor_urut_terakhir || 0) + 1, config.tahun_aktif || 2026);

    container.innerHTML = `
        ${pageHeader({
            title: 'Tata Naskah & Penomoran Surat',
            subtitle: 'Atur format nomor surat, tahun aktif, kop surat, dan stempel resmi fakultas.',
        })}

        <div class="mb-4 flex items-center justify-between gap-3">
            <p class="text-xs text-slate-500">Tersimpan pada tabel <code>tata_naskah_configs</code></p>
            ${sourceBadge(configRes.source)}
        </div>

        <div class="grid gap-6 lg:grid-cols-3">
            <form id="tn-form" class="space-y-5 lg:col-span-2">
                ${panel('Konfigurasi Penomoran', `
                    <div class="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label for="tn-lembaga" class="mb-1.5 block text-xs font-semibold text-slate-700">Lembaga</label>
                            <select id="tn-lembaga" name="id_lembaga" class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                                ${lembagas.map((l) => `<option value="${l.id_lembaga}" ${Number(config.id_lembaga) === Number(l.id_lembaga) ? 'selected' : ''}>${esc(l.id_lembaga)} — ${esc(l.lembaga)}</option>`).join('')}
                            </select>
                        </div>
                        ${field('Tahun Aktif', 'tahun_aktif', { type: 'number', value: config.tahun_aktif || 2026, required: true, attrs: 'min="2000" max="2100"' })}
                        <div class="sm:col-span-2">
                            ${field('Format Nomor', 'format_nomor', {
                                value: config.format_nomor || '{nomor}/UNUJA-FT/LAB/{bln_romawi}/{tahun}',
                                required: true,
                                help: 'Placeholder tersedia: {nomor}, {bln_romawi}, {tahun}',
                            })}
                        </div>
                        ${field('Nomor Urut Terakhir', 'nomor_urut_terakhir', { type: 'number', value: config.nomor_urut_terakhir ?? 0, required: true, attrs: 'min="0"' })}
                        <div class="flex items-end">
                            <label class="inline-flex items-center gap-2 pb-2 text-sm font-medium text-slate-700">
                                <input type="checkbox" name="is_active" value="1" ${Number(config.is_active ?? 1) !== 0 ? 'checked' : ''} class="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500">
                                Konfigurasi aktif
                            </label>
                        </div>
                    </div>
                `)}

                ${panel('Kop & Stempel', `
                    <div class="grid gap-4 sm:grid-cols-2">
                        ${field('Path Kop Header', 'kop_header_path', { value: config.kop_header_path || '', placeholder: 'assets/tata_naskah/kop_ft_unuja.png' })}
                        ${field('Path Stempel', 'stempel_path', { value: config.stempel_path || '', placeholder: 'assets/tata_naskah/stempel_ft_unuja.png' })}
                    </div>
                `)}

                <div class="flex justify-end">
                    <button type="submit" id="tn-submit" class="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">Simpan Konfigurasi</button>
                </div>
            </form>

            <aside class="space-y-5">
                ${panel('Preview Nomor Berikutnya', `
                    <div class="rounded-xl border border-brand-100 bg-brand-50/70 p-5 text-center">
                        <p class="text-[11px] font-semibold uppercase tracking-wide text-brand-700">Nomor Surat Berikutnya</p>
                        <p id="tn-preview" class="mt-2 font-mono text-lg font-bold text-brand-900">${esc(nomorPreview)}</p>
                        <p id="tn-preview-note" class="mt-2 text-[11px] text-brand-700/80">Urut ${Number(config.nomor_urut_terakhir || 0) + 1} • Tahun ${esc(config.tahun_aktif || 2026)}</p>
                    </div>
                    <p class="mt-3 text-[11px] leading-relaxed text-slate-500">
                        Nomor urut otomatis bertambah ketika pimpinan menyetujui pengajuan pada halaman Verifikasi.
                    </p>
                `)}

                ${panel('Pratinjau Kop & Stempel', `
                    <div class="space-y-3 text-xs">
                        <div>
                            <p class="font-semibold text-slate-600">Kop Header</p>
                            <div id="tn-kop-box" class="mt-1 flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-[11px] text-slate-500">Belum ada berkas kop</div>
                        </div>
                        <div>
                            <p class="font-semibold text-slate-600">Stempel</p>
                            <div id="tn-stempel-box" class="mt-1 flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-[11px] text-slate-500">Belum ada berkas stempel</div>
                        </div>
                    </div>
                `)}
            </aside>
        </div>
    `;

    const form = container.querySelector('#tn-form');
    const formatInput = form.querySelector('[name="format_nomor"]');
    const urutInput = form.querySelector('[name="nomor_urut_terakhir"]');
    const tahunInput = form.querySelector('[name="tahun_aktif"]');
    const kopInput = form.querySelector('[name="kop_header_path"]');
    const stempelInput = form.querySelector('[name="stempel_path"]');
    const previewEl = container.querySelector('#tn-preview');
    const noteEl = container.querySelector('#tn-preview-note');

    function updatePreview() {
        previewEl.textContent = previewNomorSurat(formatInput.value, Number(urutInput.value || 0) + 1, tahunInput.value || 2026);
        noteEl.textContent = `Urut ${Number(urutInput.value || 0) + 1} • Tahun ${tahunInput.value || 2026}`;
    }

    function renderAssetBox(box, path, label) {
        if (!path) {
            box.innerHTML = `Belum ada berkas ${label}`;
            return;
        }
        const safe = esc(path);
        box.innerHTML = `<img src="${safe}" alt="${esc(label)}" class="max-h-20 max-w-full object-contain" onerror="this.parentElement.textContent='Berkas tidak tersedia di path: ${safe}'">`;
    }

    [formatInput, urutInput, tahunInput].forEach((input) => input.addEventListener('input', updatePreview));
    kopInput.addEventListener('input', () => renderAssetBox(container.querySelector('#tn-kop-box'), kopInput.value, 'kop'));
    stempelInput.addEventListener('input', () => renderAssetBox(container.querySelector('#tn-stempel-box'), stempelInput.value, 'stempel'));
    renderAssetBox(container.querySelector('#tn-kop-box'), config.kop_header_path, 'kop');
    renderAssetBox(container.querySelector('#tn-stempel-box'), config.stempel_path, 'stempel');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const fd = new FormData(form);
        const payload = {
            id_lembaga: Number(fd.get('id_lembaga')),
            format_nomor: String(fd.get('format_nomor')).trim(),
            nomor_urut_terakhir: Number(fd.get('nomor_urut_terakhir')),
            tahun_aktif: Number(fd.get('tahun_aktif')),
            kop_header_path: fd.get('kop_header_path') ? String(fd.get('kop_header_path')).trim() : null,
            stempel_path: fd.get('stempel_path') ? String(fd.get('stempel_path')).trim() : null,
            is_active: fd.get('is_active') ? 1 : 0,
            updated_by: session.identifier,
        };
        const submitBtn = container.querySelector('#tn-submit');
        submitBtn.disabled = true;
        try {
            if (config.id) {
                const changes = diffPayload(config, payload);
                if (Object.keys(changes).length) {
                    await api.update('tata-naskah-configs', config.id, changes);
                }
            } else {
                await api.create('tata-naskah-configs', payload);
            }
            invalidateCollection('tata-naskah-configs');
            swalToast('Konfigurasi tata naskah disimpan', 'success');
        } catch (error) {
            await swalError(error, 'Gagal Menyimpan Konfigurasi');
        } finally {
            submitBtn.disabled = false;
        }
    });

    return null;
}
