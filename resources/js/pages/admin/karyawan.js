import { api, diffPayload } from '../../api/endpoints.js';
import { getCollection, invalidateCollection } from '../../core/data.js';
import {
    esc,
    field,
    initTomSelect,
    loadingState,
    mountDataTable,
    openModal,
    pageHeader,
    panel,
    sourceBadge,
    swalConfirm,
    swalError,
    swalToast,
} from '../../core/ui.js';

function fullName(row) {
    return [row.gelar_depan, row.nama_penduduk, row.gelar_belakang].filter(Boolean).join(' ');
}

function formBody(item = null, lembagas = [], strukturs = []) {
    const isEdit = Boolean(item);
    return `
        <form id="silab-modal-form" class="grid gap-4 sm:grid-cols-2">
            ${field('ID Penduduk', 'id_penduduk', {
                value: item?.id_penduduk || '',
                required: !isEdit,
                placeholder: 'Contoh: admin_ft',
                attrs: isEdit ? 'readonly' : '',
                help: isEdit ? 'ID penduduk tidak dapat diubah' : 'Primary key dari API SSO',
            })}
            ${field('Nama Penduduk', 'nama_penduduk', { value: item?.nama_penduduk || '', required: true, placeholder: 'Nama lengkap karyawan' })}
            ${field('Gelar Depan', 'gelar_depan', { value: item?.gelar_depan || '', placeholder: 'Contoh: Drs.' })}
            ${field('Gelar Belakang', 'gelar_belakang', { value: item?.gelar_belakang || '', placeholder: 'Contoh: S.Kom., M.Kom.' })}
            ${field('Email', 'email', { type: 'email', value: item?.email || '', placeholder: 'nama@unuja.ac.id' })}
            ${field('No. HP', 'no_hp', { value: item?.no_hp || '', placeholder: '08xxxxxxxxxx' })}
            ${field('Telegram ID', 'telegram_id', { value: item?.telegram_id || '', placeholder: 'Opsional' })}
            <div></div>
            <div>
                <label for="field-id_lembaga" class="mb-1.5 block text-xs font-semibold text-slate-700">ID Lembaga</label>
                <select id="field-id_lembaga" name="id_lembaga" placeholder="Pilih lembaga…">
                    <option value="">— Pilih lembaga —</option>
                    ${lembagas.map((l) => `<option value="${l.id_lembaga}" ${String(item?.id_lembaga) === String(l.id_lembaga) ? 'selected' : ''}>${esc(l.id_lembaga)} — ${esc(l.lembaga)}</option>`).join('')}
                </select>
            </div>
            ${field('Lembaga', 'lembaga', { value: item?.lembaga || '', placeholder: 'Nama lembaga (terisi otomatis)' })}
            <div>
                <label for="field-id_struktur" class="mb-1.5 block text-xs font-semibold text-slate-700">ID Struktur</label>
                <select id="field-id_struktur" name="id_struktur" placeholder="Pilih struktur…">
                    <option value="">— Pilih struktur —</option>
                    ${strukturs.map((s) => `<option value="${esc(s.id_struktur)}" ${item?.id_struktur === s.id_struktur ? 'selected' : ''}>${esc(s.id_struktur)} — ${esc(s.struktur)}</option>`).join('')}
                </select>
            </div>
            ${field('Struktur', 'struktur', { value: item?.struktur || '', placeholder: 'Nama struktur (terisi otomatis)' })}
        </form>
    `;
}

export async function renderAdminKaryawan(container) {
    container.innerHTML = loadingState('Memuat data karyawan…');

    const [karyawanRes, lembagaRes, strukturRes] = await Promise.all([
        getCollection('karyawans', { force: true }),
        getCollection('lembagas'),
        getCollection('strukturs'),
    ]);
    const lembagas = lembagaRes.items;
    const strukturs = strukturRes.items;
    let rows = [...karyawanRes.items];

    container.innerHTML = `
        ${pageHeader({
            title: 'Data Karyawan',
            subtitle: 'Kelola data karyawan Tata Usaha & Laboratorium sesuai skema db_silab_2.sql.',
            actions: '<button type="button" id="kar-add" class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">+ Tambah Karyawan</button>',
        })}

        <div class="mb-4 flex items-center justify-between gap-3">
            <p class="text-xs text-slate-500">${rows.length} karyawan terdaftar</p>
            ${sourceBadge(karyawanRes.source)}
        </div>

        ${panel('Tabel Karyawan', '<div class="overflow-x-auto"><table id="karyawan-table" class="w-full text-sm"></table></div>')}
    `;

    const table = mountDataTable('#karyawan-table', {
        data: rows,
        columns: [
            {
                title: 'ID Penduduk',
                data: 'id_penduduk',
                render: (data, type) => type === 'display' ? `<span class="font-mono text-xs font-bold text-brand-700">${esc(data)}</span>` : data,
            },
            {
                title: 'Nama Lengkap',
                data: 'nama_penduduk',
                render: (data, type, row) => type === 'display'
                    ? `<p class="font-semibold text-slate-800">${esc(fullName(row))}</p><p class="text-[11px] text-slate-500">${esc(row.email || '—')}</p>`
                    : fullName(row),
            },
            { title: 'Gelar Depan', data: 'gelar_depan', render: (data, type) => type === 'display' ? (data ? esc(data) : '<span class="text-slate-400">—</span>') : data || '' },
            { title: 'Gelar Belakang', data: 'gelar_belakang', render: (data, type) => type === 'display' ? (data ? esc(data) : '<span class="text-slate-400">—</span>') : data || '' },
            { title: 'Email', data: 'email', render: (data, type) => type === 'display' ? (data ? esc(data) : '<span class="text-slate-400">—</span>') : data || '' },
            { title: 'No. HP', data: 'no_hp', render: (data, type) => type === 'display' ? (data ? esc(data) : '<span class="text-slate-400">—</span>') : data || '' },
            { title: 'ID Lembaga', data: 'id_lembaga', render: (data, type) => type === 'display' ? (data != null ? esc(data) : '—') : data || '' },
            { title: 'Lembaga', data: 'lembaga', render: (data, type) => type === 'display' ? (data ? esc(data) : '—') : data || '' },
            { title: 'ID Struktur', data: 'id_struktur', render: (data, type) => type === 'display' ? (data ? `<span class="font-mono text-xs">${esc(data)}</span>` : '—') : data || '' },
            { title: 'Struktur', data: 'struktur', render: (data, type) => type === 'display' ? (data ? esc(data) : '—') : data || '' },
            {
                title: 'Aksi',
                data: null,
                orderable: false,
                searchable: false,
                render: (data, type, row) => type !== 'display' ? '' : `
                    <div class="flex gap-1.5">
                        <button type="button" data-edit="${esc(row.id_penduduk)}" class="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:border-brand-300 hover:bg-brand-50">Edit</button>
                        <button type="button" data-delete="${esc(row.id_penduduk)}" class="rounded-md border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50">Hapus</button>
                    </div>
                `,
            },
        ],
        order: [[1, 'asc']],
    });

    function openForm(item = null) {
        const isEdit = Boolean(item);
        const { element } = openModal({
            title: isEdit ? 'Edit Data Karyawan' : 'Tambah Karyawan Baru',
            subtitle: 'Kolom bertanda * wajib diisi',
            body: formBody(item, lembagas, strukturs),
            onSubmit: async (form) => {
                const fd = new FormData(form);
                const payload = Object.fromEntries(fd.entries());
                ['id_lembaga', 'telegram_id', 'gelar_depan', 'gelar_belakang', 'email', 'no_hp', 'lembaga', 'id_struktur', 'struktur'].forEach((key) => {
                    if (payload[key] === '') {
                        payload[key] = null;
                    }
                });
                if (payload.id_lembaga) {
                    payload.id_lembaga = Number(payload.id_lembaga);
                }

                try {
                    if (isEdit) {
                        const changes = diffPayload(item, payload);
                        delete changes.id_penduduk;
                        if (Object.keys(changes).length === 0) {
                            swalToast('Tidak ada perubahan untuk disimpan', 'info');
                            return false;
                        }
                        const res = await api.update('karyawans', item.id_penduduk, changes);
                        const idx = rows.findIndex((r) => r.id_penduduk === item.id_penduduk);
                        if (idx >= 0) {
                            rows[idx] = res.data;
                        }
                        swalToast('Data karyawan diperbarui', 'success');
                    } else {
                        const res = await api.create('karyawans', payload);
                        rows.push(res.data);
                        swalToast('Karyawan baru ditambahkan', 'success');
                    }
                    invalidateCollection('karyawans');
                    table.clear().rows.add(rows).draw();
                    return true;
                } catch (error) {
                    await swalError(error, 'Gagal Menyimpan Karyawan');
                    return false;
                }
            },
        });

        initTomSelect(element.querySelector('#field-id_lembaga'), {
            onChange: (value) => {
                const matched = lembagas.find((l) => String(l.id_lembaga) === String(value));
                const input = element.querySelector('[name="lembaga"]');
                if (matched && input) {
                    input.value = matched.lembaga;
                }
            },
        });
        initTomSelect(element.querySelector('#field-id_struktur'), {
            onChange: (value) => {
                const matched = strukturs.find((s) => s.id_struktur === value);
                const input = element.querySelector('[name="struktur"]');
                if (matched && input) {
                    input.value = matched.struktur;
                }
            },
        });
    }

    container.querySelector('#kar-add').addEventListener('click', () => openForm());
    container.querySelector('#karyawan-table').addEventListener('click', async (event) => {
        const editBtn = event.target.closest('[data-edit]');
        if (editBtn) {
            const item = rows.find((r) => r.id_penduduk === editBtn.dataset.edit);
            if (item) {
                openForm(item);
            }
            return;
        }
        const deleteBtn = event.target.closest('[data-delete]');
        if (!deleteBtn) {
            return;
        }
        const id = deleteBtn.dataset.delete;
        const ok = await swalConfirm({ title: 'Hapus Karyawan?', text: `Data ${id} akan dihapus dari tabel karyawans.`, confirmButtonText: 'Ya, hapus', icon: 'warning' });
        if (!ok) {
            return;
        }
        try {
            await api.remove('karyawans', id);
            rows = rows.filter((r) => r.id_penduduk !== id);
            invalidateCollection('karyawans');
            table.clear().rows.add(rows).draw();
            swalToast('Data karyawan dihapus', 'success');
        } catch (error) {
            await swalError(error, 'Gagal Menghapus Karyawan');
        }
    });

    return null;
}
