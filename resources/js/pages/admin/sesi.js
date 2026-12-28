import { api, diffPayload } from '../../api/endpoints.js';
import { getCollection, invalidateCollection } from '../../core/data.js';
import {
    esc,
    field,
    formatTime,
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

function normalizeTime(value) {
    const time = String(value || '').slice(0, 8);
    return time.length === 5 ? `${time}:00` : time;
}

function formBody(item = null) {
    return `
        <form id="silab-modal-form" class="grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">${field('Nama Sesi', 'nama_sesi', { value: item?.nama_sesi || '', required: true, placeholder: 'Sesi 1 (Pagi)' })}</div>
            ${field('Jam Mulai', 'jam_mulai', { type: 'time', value: formatTime(item?.jam_mulai), required: true })}
            ${field('Jam Selesai', 'jam_selesai', { type: 'time', value: formatTime(item?.jam_selesai), required: true })}
            ${field('Durasi (menit)', 'durasi_menit', { type: 'number', value: item?.durasi_menit || 120, required: true, attrs: 'min="1"' })}
            <div class="flex items-end">
                <label class="inline-flex items-center gap-2 pb-2 text-sm font-medium text-slate-700">
                    <input type="checkbox" name="is_active" value="1" ${Number(item?.is_active ?? 1) !== 0 ? 'checked' : ''} class="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500">
                    Sesi aktif
                </label>
            </div>
        </form>
    `;
}

export async function renderAdminSesi(container) {
    container.innerHTML = loadingState('Memuat pengaturan sesi…');

    const res = await getCollection('sesi-jadwals', { force: true });
    let rows = [...res.items];

    container.innerHTML = `
        ${pageHeader({
            title: 'Pengaturan Sesi Jadwal',
            subtitle: 'Atur nama sesi, jam mulai/selesai, durasi, dan status aktif.',
            actions: '<button type="button" id="sesi-add" class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">+ Tambah Sesi</button>',
        })}

        <div class="mb-4 flex items-center justify-between gap-3">
            <p class="text-xs text-slate-500">${rows.length} sesi jadwal terdaftar</p>
            ${sourceBadge(res.source)}
        </div>

        ${panel('Tabel Sesi Jadwal', '<div class="overflow-x-auto"><table id="sesi-table" class="w-full text-sm"></table></div>')}
    `;

    const table = mountDataTable('#sesi-table', {
        data: rows,
        columns: [
            { title: 'ID', data: 'id' },
            { title: 'Nama Sesi', data: 'nama_sesi', render: (data, type) => type === 'display' ? `<span class="font-semibold text-slate-800">${esc(data)}</span>` : data },
            { title: 'Jam Mulai', data: 'jam_mulai', render: (data, type) => type === 'display' ? `<span class="font-mono text-xs">${esc(formatTime(data))}</span>` : data },
            { title: 'Jam Selesai', data: 'jam_selesai', render: (data, type) => type === 'display' ? `<span class="font-mono text-xs">${esc(formatTime(data))}</span>` : data },
            { title: 'Durasi', data: 'durasi_menit', render: (data, type) => type === 'display' ? `${esc(data)} menit` : data },
            { title: 'Status', data: 'is_active', render: (data, type) => type === 'display' ? (Number(data) !== 0 ? '<span class="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">Aktif</span>' : '<span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">Nonaktif</span>') : data },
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
        order: [[2, 'asc']],
    });

    function openForm(item = null) {
        const isEdit = Boolean(item);
        openModal({
            title: isEdit ? 'Edit Sesi Jadwal' : 'Tambah Sesi Jadwal',
            body: formBody(item),
            onSubmit: async (form) => {
                const fd = new FormData(form);
                const payload = {
                    nama_sesi: String(fd.get('nama_sesi')).trim(),
                    jam_mulai: normalizeTime(fd.get('jam_mulai')),
                    jam_selesai: normalizeTime(fd.get('jam_selesai')),
                    durasi_menit: Number(fd.get('durasi_menit')),
                    is_active: fd.get('is_active') ? 1 : 0,
                };
                try {
                    if (isEdit) {
                        const changes = diffPayload(item, payload);
                        if (!Object.keys(changes).length) {
                            swalToast('Tidak ada perubahan', 'info');
                            return false;
                        }
                        const resUpdate = await api.update('sesi-jadwals', item.id, changes);
                        rows = rows.map((r) => (Number(r.id) === Number(item.id) ? resUpdate.data : r));
                        swalToast('Sesi diperbarui', 'success');
                    } else {
                        const resCreate = await api.create('sesi-jadwals', payload);
                        rows.push(resCreate.data);
                        swalToast('Sesi ditambahkan', 'success');
                    }
                    invalidateCollection('sesi-jadwals');
                    table.clear().rows.add(rows).draw();
                    return true;
                } catch (error) {
                    await swalError(error, 'Gagal Menyimpan Sesi');
                    return false;
                }
            },
        });
    }

    container.querySelector('#sesi-add').addEventListener('click', () => openForm());
    container.querySelector('#sesi-table').addEventListener('click', async (event) => {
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
        const ok = await swalConfirm({ title: 'Hapus Sesi?', text: `${item?.nama_sesi || id} akan dihapus.`, confirmButtonText: 'Ya, hapus', icon: 'warning' });
        if (!ok) {
            return;
        }
        try {
            await api.remove('sesi-jadwals', id);
            rows = rows.filter((r) => Number(r.id) !== Number(id));
            invalidateCollection('sesi-jadwals');
            table.clear().rows.add(rows).draw();
            swalToast('Sesi dihapus', 'success');
        } catch (error) {
            await swalError(error, 'Gagal Menghapus Sesi');
        }
    });

    return null;
}
