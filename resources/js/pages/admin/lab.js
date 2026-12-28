import { api, diffPayload } from '../../api/endpoints.js';
import { getCollection, invalidateCollection } from '../../core/data.js';
import {
    esc,
    field,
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

function activeBadge(value) {
    return Number(value) !== 0
        ? '<span class="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">Aktif</span>'
        : '<span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">Nonaktif</span>';
}

function formBody(item = null) {
    return `
        <form id="silab-modal-form" class="grid gap-4 sm:grid-cols-2">
            ${field('Kode Lab', 'kode_lab', { value: item?.kode_lab || '', required: true, placeholder: 'LAB-TI-03', help: 'Unik, maks. 20 karakter' })}
            ${field('Kapasitas', 'kapasitas', { type: 'number', value: item?.kapasitas || 30, required: true, attrs: 'min="1"' })}
            <div class="sm:col-span-2">${field('Nama Lab', 'nama_lab', { value: item?.nama_lab || '', required: true, placeholder: 'Lab Pemrograman & RPL' })}</div>
            ${field('Gedung', 'gedung', { value: item?.gedung || 'Gedung FT', required: true })}
            ${field('Lantai', 'lantai', { value: item?.lantai || 'Lantai 2', required: true })}
            <div class="sm:col-span-2">
                <label class="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                    <input type="checkbox" name="is_active" value="1" ${Number(item?.is_active ?? 1) !== 0 ? 'checked' : ''} class="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500">
                    Laboratorium aktif digunakan
                </label>
            </div>
        </form>
    `;
}

export async function renderAdminLab(container) {
    container.innerHTML = loadingState('Memuat data laboratorium…');

    const res = await getCollection('laboratoriums', { force: true });
    let rows = [...res.items];

    container.innerHTML = `
        ${pageHeader({
            title: 'Manajemen Laboratorium',
            subtitle: 'CRUD master laboratorium (kode_lab, nama_lab, gedung, lantai, kapasitas, is_active).',
            actions: '<button type="button" id="lab-add" class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">+ Tambah Lab</button>',
        })}

        <div class="mb-4 flex items-center justify-between gap-3">
            <p class="text-xs text-slate-500">${rows.filter((x) => Number(x.is_active) !== 0).length} aktif dari ${rows.length} laboratorium</p>
            ${sourceBadge(res.source)}
        </div>

        ${panel('Tabel Laboratorium', '<div class="overflow-x-auto"><table id="lab-table" class="w-full text-sm"></table></div>')}
    `;

    const table = mountDataTable('#lab-table', {
        data: rows,
        columns: [
            { title: 'ID', data: 'id' },
            { title: 'Kode Lab', data: 'kode_lab', render: (data, type) => type === 'display' ? `<span class="font-mono text-xs font-bold text-brand-700">${esc(data)}</span>` : data },
            { title: 'Nama Lab', data: 'nama_lab', render: (data, type) => type === 'display' ? `<span class="font-semibold text-slate-800">${esc(data)}</span>` : data },
            { title: 'Gedung', data: 'gedung' },
            { title: 'Lantai', data: 'lantai' },
            { title: 'Kapasitas', data: 'kapasitas', render: (data, type) => type === 'display' ? `${esc(data)} orang` : data },
            { title: 'Status', data: 'is_active', render: (data, type) => type === 'display' ? activeBadge(data) : data },
            {
                title: 'Aksi',
                data: null,
                orderable: false,
                searchable: false,
                render: (data, type, row) => type !== 'display' ? '' : `
                    <div class="flex gap-1.5">
                        <button type="button" data-edit="${row.id}" class="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:border-brand-300 hover:bg-brand-50">Edit</button>
                        <button type="button" data-delete="${row.id}" class="rounded-md border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50">Hapus</button>
                    </div>
                `,
            },
        ],
        order: [[1, 'asc']],
    });

    function openForm(item = null) {
        const isEdit = Boolean(item);
        openModal({
            title: isEdit ? 'Edit Laboratorium' : 'Tambah Laboratorium',
            body: formBody(item),
            onSubmit: async (form) => {
                const fd = new FormData(form);
                const payload = {
                    kode_lab: String(fd.get('kode_lab')).trim(),
                    nama_lab: String(fd.get('nama_lab')).trim(),
                    gedung: String(fd.get('gedung')).trim(),
                    lantai: String(fd.get('lantai')).trim(),
                    kapasitas: Number(fd.get('kapasitas')),
                    is_active: fd.get('is_active') ? 1 : 0,
                };
                try {
                    if (isEdit) {
                        const changes = diffPayload(item, payload);
                        if (!Object.keys(changes).length) {
                            swalToast('Tidak ada perubahan', 'info');
                            return false;
                        }
                        const resUpdate = await api.update('laboratoriums', item.id, changes);
                        rows = rows.map((r) => (Number(r.id) === Number(item.id) ? resUpdate.data : r));
                        swalToast('Laboratorium diperbarui', 'success');
                    } else {
                        const resCreate = await api.create('laboratoriums', payload);
                        rows.push(resCreate.data);
                        swalToast('Laboratorium ditambahkan', 'success');
                    }
                    invalidateCollection('laboratoriums');
                    table.clear().rows.add(rows).draw();
                    return true;
                } catch (error) {
                    await swalError(error, 'Gagal Menyimpan Laboratorium');
                    return false;
                }
            },
        });
    }

    container.querySelector('#lab-add').addEventListener('click', () => openForm());
    container.querySelector('#lab-table').addEventListener('click', async (event) => {
        const editBtn = event.target.closest('[data-edit]');
        if (editBtn) {
            const item = rows.find((r) => Number(r.id) === Number(editBtn.dataset.edit));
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
        const item = rows.find((r) => Number(r.id) === Number(id));
        const ok = await swalConfirm({ title: 'Hapus Laboratorium?', text: `${item?.kode_lab || id} akan dihapus.`, confirmButtonText: 'Ya, hapus', icon: 'warning' });
        if (!ok) {
            return;
        }
        try {
            await api.remove('laboratoriums', id);
            rows = rows.filter((r) => Number(r.id) !== Number(id));
            invalidateCollection('laboratoriums');
            table.clear().rows.add(rows).draw();
            swalToast('Laboratorium dihapus', 'success');
        } catch (error) {
            await swalError(error, 'Gagal Menghapus Laboratorium');
        }
    });

    return null;
}
