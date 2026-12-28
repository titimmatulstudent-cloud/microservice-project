import { getCollection, loadPengajuanRefs, enrichPengajuan } from '../../core/data.js';
import { navigate } from '../../core/router.js';
import { esc, formatTime, initFlatpickr, initTomSelect, loadingState, localIso, pageHeader, panel, todayIso } from '../../core/ui.js';

function weekDates(iso) {
    const base = new Date(`${iso}T00:00:00`);
    const day = base.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    const monday = new Date(base);
    monday.setDate(base.getDate() + mondayOffset);
    return Array.from({ length: 7 }, (_, index) => {
        const d = new Date(monday);
        d.setDate(monday.getDate() + index);
        return localIso(d);
    });
}

export async function renderMahasiswaJadwal(container) {
    container.innerHTML = loadingState('Memuat jadwal laboratorium…');

    const [pengajuan, refs] = await Promise.all([
        getCollection('pengajuan-labs', { force: true }),
        loadPengajuanRefs(),
    ]);
    const allPengajuan = pengajuan.items.map((item) => enrichPengajuan(item, refs));
    const labs = refs.laboratoriums.items.filter((x) => Number(x.is_active) !== 0);
    const sesiList = refs['sesi-jadwals'].items.filter((x) => Number(x.is_active) !== 0);
    const activeBookings = allPengajuan.filter((x) => Number(x.is_slot_booked) === 1 && x.status !== 'ditolak');

    const state = {
        tanggal: todayIso(),
        laboratorium_id: '',
        sesi_jadwal_id: '',
    };

    container.innerHTML = `
        ${pageHeader({
            title: 'Jadwal & Ketersediaan Lab',
            subtitle: 'Lihat ketersediaan slot laboratorium berdasarkan tanggal, lab, dan sesi.',
        })}

        <section class="silab-fade rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div class="grid gap-4 md:grid-cols-3">
                <div>
                    <label for="jadwal-tanggal" class="mb-1.5 block text-xs font-semibold text-slate-700">Pilih Tanggal</label>
                    <input id="jadwal-tanggal" type="text" value="${esc(state.tanggal)}" class="flatpickr-input" placeholder="Pilih tanggal…">
                </div>
                <div>
                    <label for="jadwal-lab" class="mb-1.5 block text-xs font-semibold text-slate-700">Filter Laboratorium</label>
                    <select id="jadwal-lab" class="w-full">
                        <option value="">Semua laboratorium</option>
                        ${labs.map((lab) => `<option value="${lab.id}">${esc(lab.kode_lab)} — ${esc(lab.nama_lab)}</option>`).join('')}
                    </select>
                </div>
                <div>
                    <label for="jadwal-sesi" class="mb-1.5 block text-xs font-semibold text-slate-700">Filter Sesi</label>
                    <select id="jadwal-sesi" class="w-full">
                        <option value="">Semua sesi</option>
                        ${sesiList.map((x) => `<option value="${x.id}">${esc(x.nama_sesi)} (${esc(formatTime(x.jam_mulai))}–${esc(formatTime(x.jam_selesai))})</option>`).join('')}
                    </select>
                </div>
            </div>
        </section>

        <div class="mt-6 flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span class="font-semibold text-slate-700">Keterangan:</span>
            <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> Tersedia</span>
            <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-amber-500"></span> Menunggu Review</span>
            <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-sky-500"></span> Disetujui / Terisi</span>
            <span class="inline-flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-rose-500"></span> Ditolak</span>
        </div>

        <section id="jadwal-calendar" class="mt-3"></section>
        <section id="jadwal-list" class="mt-6"></section>
    `;

    initFlatpickr(container.querySelector('#jadwal-tanggal'), {
        onChange: (selected) => {
            if (selected[0]) {
                state.tanggal = localIso(selected[0]);
                render();
            }
        },
    });
    initTomSelect(container.querySelector('#jadwal-lab'), {
        onChange: (value) => { state.laboratorium_id = value; render(); },
    });
    initTomSelect(container.querySelector('#jadwal-sesi'), {
        onChange: (value) => { state.sesi_jadwal_id = value; render(); },
    });

    function slotInfo(labId, sesiId, date) {
        return activeBookings.find((x) =>
            Number(x.laboratorium_id) === Number(labId) &&
            Number(x.sesi_jadwal_id) === Number(sesiId) &&
            String(x.tanggal_pinjam).slice(0, 10) === date
        ) || null;
    }

    function slotBadge(booking, labId, sesiId, date) {
        const query = `?lab=${labId}&sesi=${sesiId}&tanggal=${date}`;
        if (!booking) {
            return `<a href="#/mahasiswa/pengajuan${query}" class="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100">Tersedia</a>`;
        }
        if (booking.status === 'menunggu_review') {
            return `<span class="inline-flex items-center rounded-md bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">Menunggu</span>`;
        }
        if (booking.status === 'disetujui') {
            return `<span class="inline-flex items-center rounded-md bg-sky-50 px-2 py-1 text-[11px] font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">Terisi</span>`;
        }
        return `<span class="inline-flex items-center rounded-md bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">Ditolak</span>`;
    }

    function render() {
        const days = weekDates(state.tanggal);
        const visibleLabs = state.laboratorium_id
            ? labs.filter((x) => Number(x.id) === Number(state.laboratorium_id))
            : labs;
        const visibleSesi = state.sesi_jadwal_id
            ? sesiList.filter((x) => Number(x.id) === Number(state.sesi_jadwal_id))
            : sesiList;

        const calendar = container.querySelector('#jadwal-calendar');
        calendar.innerHTML = panel('Kalender Ketersediaan (Mingguan)', `
            <div class="overflow-x-auto">
                <table class="w-full min-w-[760px] border-separate border-spacing-0 text-xs">
                    <thead>
                        <tr>
                            <th class="sticky left-0 z-10 bg-slate-50 px-3 py-3 text-left text-[11px] font-bold uppercase text-slate-500">Lab / Sesi</th>
                            ${days.map((date) => {
                                const d = new Date(`${date}T00:00:00`);
                                const isSelected = date === state.tanggal;
                                return `<th class="px-2 py-3 text-center ${isSelected ? 'bg-brand-50 text-brand-700' : 'text-slate-600'}">
                                    <div class="font-semibold">${esc(d.toLocaleDateString('id-ID', { weekday: 'short' }))}</div>
                                    <div class="text-[15px] font-bold">${d.getDate()}</div>
                                    <div class="text-[10px] font-normal">${esc(d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }))}</div>
                                </th>`;
                            }).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${visibleLabs.map((lab) => visibleSesi.map((sesi, idx) => `
                            <tr class="border-t border-slate-100">
                                ${idx === 0 ? `<td rowspan="${visibleSesi.length}" class="sticky left-0 z-10 border-r border-slate-100 bg-white px-3 py-3 align-top">
                                    <p class="font-mono text-xs font-bold text-brand-700">${esc(lab.kode_lab)}</p>
                                    <p class="mt-0.5 max-w-[160px] text-[11px] text-slate-600">${esc(lab.nama_lab)}</p>
                                    <p class="mt-1 text-[10px] text-slate-400">Kapasitas ${esc(lab.kapasitas)}</p>
                                </td>` : ''}
                                ${days.map((date) => {
                                    const booking = slotInfo(lab.id, sesi.id, date);
                                    return `<td class="border-r border-slate-50 px-1.5 py-2 text-center ${date === state.tanggal ? 'bg-brand-50/30' : ''}">
                                        <div class="text-[10px] text-slate-400">${esc(formatTime(sesi.jam_mulai))}</div>
                                        <div class="mt-1">${slotBadge(booking, lab.id, sesi.id, date)}</div>
                                    </td>`;
                                }).join('')}
                            </tr>
                        `).join('')).join('')}
                    </tbody>
                </table>
            </div>
        `, `Klik "Tersedia" untuk langsung mengisi form pengajuan • Fokus tanggal ${state.tanggal}`);

        const rows = visibleLabs.flatMap((lab) => visibleSesi.map((sesi) => ({
            lab,
            sesi,
            booking: slotInfo(lab.id, sesi.id, state.tanggal),
        })));

        container.querySelector('#jadwal-list').innerHTML = panel('Slot Tanggal ' + state.tanggal, `
            <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                ${rows.map(({ lab, sesi, booking }) => `
                    <div class="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3.5">
                        <div class="min-w-0">
                            <p class="font-mono text-xs font-bold text-slate-900">${esc(lab.kode_lab)}</p>
                            <p class="truncate text-xs text-slate-500">${esc(sesi.nama_sesi)} • ${esc(formatTime(sesi.jam_mulai))}–${esc(formatTime(sesi.jam_selesai))}</p>
                            <p class="mt-1 text-[11px] text-slate-400">Kapasitas ${esc(lab.kapasitas)} orang</p>
                        </div>
                        ${slotBadge(booking, lab.id, sesi.id, state.tanggal)}
                    </div>
                `).join('')}
            </div>
        `);
    }

    render();
    return null;
}
