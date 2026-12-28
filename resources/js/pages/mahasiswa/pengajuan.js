import { api, unwrapList } from '../../api/endpoints.js';
import { invalidateCollection, loadPengajuanRefs } from '../../core/data.js';
import { currentQuery, navigate } from '../../core/router.js';
import { getSession, getTerm } from '../../core/state.js';
import {
    esc,
    formatTime,
    initFlatpickr,
    initTomSelect,
    loadingState,
    pageHeader,
    panel,
    swalAlert,
    swalError,
    swalToast,
    todayIso,
} from '../../core/ui.js';

function generateKode(nim) {
    const stamp = todayIso().replaceAll('-', '');
    const random = Math.floor(1000 + Math.random() * 9000);
    return `PJ-${nim}-${stamp}-${random}`.slice(0, 50);
}

export async function renderMahasiswaPengajuan(container) {
    const session = getSession();
    const query = currentQuery();
    container.innerHTML = loadingState('Menyiapkan form pengajuan…');

    const [refs, pengajuanRes] = await Promise.all([
        loadPengajuanRefs(),
        fetchExisting(),
    ]);

    async function fetchExisting() {
        try {
            const payload = await api.list('pengajuan-labs', { per_page: 100 });
            return unwrapList(payload);
        } catch {
            return [];
        }
    }

    const labs = refs.laboratoriums.items.filter((x) => Number(x.is_active) !== 0);
    const sesiList = refs['sesi-jadwals'].items.filter((x) => Number(x.is_active) !== 0);
    const prodis = refs.prodis.items;
    const matakuliahs = refs.matakuliahs.items;
    const tahunAjarans = refs['tahun-ajarans'].items;
    const mhs = session.profile?.mahasiswa || {};

    const initialLab = labs.find((x) => String(x.id) === query.get('lab'))?.id || labs[0]?.id || '';
    const initialSesi = sesiList.find((x) => String(x.id) === query.get('sesi'))?.id || sesiList[0]?.id || '';
    const initialDate = query.get('tanggal') || todayIso();

    container.innerHTML = `
        ${pageHeader({
            title: 'Form Pengajuan Laboratorium',
            subtitle: `NIM ${session.identifier} • ${session.name} • Tahun Ajaran ${getTerm()}`,
        })}

        <div class="grid gap-6 lg:grid-cols-3">
            <form id="pengajuan-form" class="space-y-5 lg:col-span-2">
                ${panel('Data Pemohon & Jadwal', `
                    <div class="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label class="mb-1.5 block text-xs font-semibold text-slate-700">NIM <span class="text-rose-500">*</span></label>
                            <input type="text" value="${esc(session.identifier)}" readonly class="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono font-semibold text-slate-700">
                        </div>
                        <div>
                            <label class="mb-1.5 block text-xs font-semibold text-slate-700">Nama Mahasiswa</label>
                            <input type="text" value="${esc(session.name)}" readonly class="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                        </div>
                        <div>
                            <label for="pj-prodi" class="mb-1.5 block text-xs font-semibold text-slate-700">Program Studi <span class="text-rose-500">*</span></label>
                            <select id="pj-prodi" name="id_sms" required>
                                ${prodis.map((p) => `<option value="${esc(p.id_sms)}" ${p.id_sms === mhs.id_sms ? 'selected' : ''}>${esc(p.nama_prodi)}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label for="pj-smt" class="mb-1.5 block text-xs font-semibold text-slate-700">Tahun Ajaran <span class="text-rose-500">*</span></label>
                            <select id="pj-smt" name="id_smt" required>
                                ${tahunAjarans.map((t) => `<option value="${esc(t.id_smt)}" ${t.id_smt === getTerm() ? 'selected' : ''}>${esc(t.id_smt)} — ${esc(t.nm_smt)}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label for="pj-matkul" class="mb-1.5 block text-xs font-semibold text-slate-700">Mata Kuliah</label>
                            <select id="pj-matkul" name="id_matkul" placeholder="Pilih mata kuliah (opsional)">
                                <option value="">— Tidak terkait mata kuliah —</option>
                                ${matakuliahs.map((mk) => `<option value="${esc(mk.id_matkul)}">${esc(mk.kode_matkul)} — ${esc(mk.nama_matkul)}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label for="pj-tanggal" class="mb-1.5 block text-xs font-semibold text-slate-700">Tanggal Pinjam <span class="text-rose-500">*</span></label>
                            <input id="pj-tanggal" name="tanggal_pinjam" type="text" value="${esc(initialDate)}" required class="flatpickr-input" placeholder="Pilih tanggal…">
                        </div>
                        <div>
                            <label for="pj-lab" class="mb-1.5 block text-xs font-semibold text-slate-700">Laboratorium <span class="text-rose-500">*</span></label>
                            <select id="pj-lab" name="laboratorium_id" required>
                                <option value="">Pilih laboratorium…</option>
                                ${labs.map((lab) => `<option value="${lab.id}" ${String(lab.id) === String(initialLab) ? 'selected' : ''}>${esc(lab.kode_lab)} — ${esc(lab.nama_lab)} (Kapasitas ${esc(lab.kapasitas)})</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label for="pj-sesi" class="mb-1.5 block text-xs font-semibold text-slate-700">Sesi Jadwal <span class="text-rose-500">*</span></label>
                            <select id="pj-sesi" name="sesi_jadwal_id" required>
                                <option value="">Pilih sesi…</option>
                                ${sesiList.map((x) => `<option value="${x.id}" ${String(x.id) === String(initialSesi) ? 'selected' : ''}>${esc(x.nama_sesi)} (${esc(formatTime(x.jam_mulai))}–${esc(formatTime(x.jam_selesai))})</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label for="pj-peserta" class="mb-1.5 block text-xs font-semibold text-slate-700">Jumlah Peserta <span class="text-rose-500">*</span></label>
                            <input id="pj-peserta" name="jumlah_peserta" type="number" min="1" value="20" required
                                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                            <p id="pj-kapasitas-hint" class="mt-1 text-[11px] text-slate-500"></p>
                        </div>
                    </div>
                `)}

                ${panel('Keperluan & Berkas Pendukung', `
                    <div class="space-y-4">
                        <div>
                            <label for="pj-keperluan" class="mb-1.5 block text-xs font-semibold text-slate-700">Keperluan Penggunaan Lab <span class="text-rose-500">*</span></label>
                            <textarea id="pj-keperluan" name="keperluan" rows="4" required
                                placeholder="Jelaskan kegiatan praktikum / penelitian yang akan dilaksanakan…"
                                class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15"></textarea>
                        </div>
                        <div>
                            <label for="pj-berkas" class="mb-1.5 block text-xs font-semibold text-slate-700">Unggah Berkas Pendukung (Opsional)</label>
                            <input id="pj-berkas" type="file" accept=".pdf,.jpg,.jpeg,.png"
                                class="block w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-700 hover:file:bg-brand-100">
                            <p class="mt-1 text-[11px] text-slate-500">Format PDF/JPG/PNG, maks. 2 MB. Backend menyimpan path berkas pada kolom <code>berkas_pendukung_path</code>.</p>
                            <p id="pj-berkas-info" class="mt-1 hidden text-xs font-medium text-brand-700"></p>
                        </div>
                    </div>
                `)}

                <div class="flex flex-wrap items-center justify-end gap-3">
                    <a href="#/mahasiswa/jadwal" class="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Lihat Jadwal</a>
                    <button type="submit" id="pj-submit" class="rounded-lg bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60">Kirim Pengajuan</button>
                </div>
            </form>

            <aside class="space-y-5">
                <section class="silab-fade rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div class="flex items-center justify-between">
                        <h2 class="text-sm font-semibold text-slate-900">Cek Bentrok Jadwal</h2>
                        <button type="button" id="pj-check-btn" class="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200">Cek Ulang</button>
                    </div>
                    <div id="pj-conflict-box" class="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                        Pilih lab, sesi, dan tanggal untuk memeriksa ketersediaan slot.
                    </div>
                </section>

                <section class="silab-fade rounded-xl border border-brand-100 bg-brand-50/70 p-5">
                    <h2 class="text-sm font-semibold text-brand-900">Ketentuan Pengajuan</h2>
                    <ul class="mt-3 space-y-2 text-xs leading-relaxed text-brand-800/90 list-disc pl-4">
                        <li>Satu laboratorium hanya dapat dipakai pada satu sesi per tanggal.</li>
                        <li>Jumlah peserta tidak boleh melebihi kapasitas laboratorium.</li>
                        <li>Pengajuan akan diverifikasi oleh pimpinan fakultas/prodi.</li>
                        <li>Surat izin dapat diunduh setelah status <strong>Disetujui</strong>.</li>
                    </ul>
                </section>
            </aside>
        </div>
    `;

    const form = container.querySelector('#pengajuan-form');
    const labSelect = container.querySelector('#pj-lab');
    const sesiSelect = container.querySelector('#pj-sesi');
    const tanggalInput = container.querySelector('#pj-tanggal');
    const pesertaInput = container.querySelector('#pj-peserta');
    const kapasitasHint = container.querySelector('#pj-kapasitas-hint');
    const conflictBox = container.querySelector('#pj-conflict-box');
    const berkasInput = container.querySelector('#pj-berkas');
    const berkasInfo = container.querySelector('#pj-berkas-info');

    initTomSelect(container.querySelector('#pj-prodi'), { create: false });
    initTomSelect(container.querySelector('#pj-smt'), { create: false });
    initTomSelect(container.querySelector('#pj-matkul'), { create: false });
    initTomSelect(labSelect, {
        onChange: () => checkAll(),
    });
    initTomSelect(sesiSelect, {
        onChange: () => checkAll(),
    });
    initFlatpickr(tanggalInput, {
        minDate: 'today',
        onChange: () => checkAll(),
    });

    function selectedLab() {
        return labs.find((x) => Number(x.id) === Number(labSelect.value)) || null;
    }

    function checkConflict() {
        const lab = selectedLab();
        const sesiId = sesiSelect.value;
        const tanggal = tanggalInput.value;
        if (!lab || !sesiId || !tanggal) {
            conflictBox.className = 'mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600';
            conflictBox.textContent = 'Pilih lab, sesi, dan tanggal untuk memeriksa ketersediaan slot.';
            return null;
        }
        const conflict = pengajuanRes.find((x) =>
            Number(x.laboratorium_id) === Number(lab.id) &&
            Number(x.sesi_jadwal_id) === Number(sesiId) &&
            String(x.tanggal_pinjam).slice(0, 10) === tanggal &&
            Number(x.is_slot_booked ?? 1) === 1 &&
            x.status !== 'ditolak'
        );
        if (conflict) {
            conflictBox.className = 'mt-4 rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800';
            conflictBox.innerHTML = `<p class="font-bold">Slot tidak tersedia (Bentrok)</p><p class="mt-1">Sudah dipesan oleh <strong>${esc(conflict.kode_pengajuan)}</strong> (${esc(conflict.status)}). Silakan pilih sesi, tanggal, atau laboratorium lain.</p>`;
            return conflict;
        }
        conflictBox.className = 'mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800';
        conflictBox.innerHTML = `<p class="font-bold">Slot Tersedia</p><p class="mt-1">${esc(lab.kode_lab)} • ${esc(tanggal)} • ${esc(sesiList.find((s) => String(s.id) === String(sesiId))?.nama_sesi || '')} belum dipesan.</p>`;
        return null;
    }

    function checkCapacity() {
        const lab = selectedLab();
        const jumlah = Number(pesertaInput.value || 0);
        if (!lab) {
            kapasitasHint.textContent = '';
            return false;
        }
        const valid = jumlah > 0 && jumlah <= Number(lab.kapasitas);
        kapasitasHint.className = `mt-1 text-[11px] ${valid ? 'text-slate-500' : 'font-semibold text-rose-600'}`;
        kapasitasHint.textContent = valid
            ? `Kapasitas ${esc(lab.kapasitas)} orang • Sisa ${Number(lab.kapasitas) - jumlah} kursi`
            : `Jumlah peserta (${jumlah}) melebihi kapasitas ${lab.kapasitas} orang`;
        return valid;
    }

    function checkAll() {
        checkCapacity();
        checkConflict();
    }

    pesertaInput.addEventListener('input', checkCapacity);
    container.querySelector('#pj-check-btn').addEventListener('click', async () => {
        try {
            const payload = await api.list('pengajuan-labs', { per_page: 100 });
            pengajuanRes.length = 0;
            pengajuanRes.push(...unwrapList(payload));
        } catch {
            // use last known data
        }
        const conflict = checkConflict();
        if (!conflict) {
            swalToast('Slot tersedia, silakan lanjutkan pengajuan', 'success');
        }
    });

    berkasInput.addEventListener('change', () => {
        const file = berkasInput.files?.[0];
        if (!file) {
            berkasInfo.classList.add('hidden');
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            berkasInput.value = '';
            berkasInfo.classList.add('hidden');
            swalAlert({ icon: 'warning', title: 'Berkas Terlalu Besar', text: 'Ukuran maksimal berkas adalah 2 MB.', confirmButtonText: 'OK' });
            return;
        }
        berkasInfo.textContent = `Berkas dipilih: ${file.name} (${(file.size / 1024).toFixed(0)} KB)`;
        berkasInfo.classList.remove('hidden');
    });

    checkAll();

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!checkCapacity()) {
            await swalAlert({ icon: 'warning', title: 'Kapasitas Terlampaui', text: kapasitasHint.textContent, confirmButtonText: 'Perbaiki' });
            pesertaInput.focus();
            return;
        }
        const conflict = checkConflict();
        if (conflict) {
            await swalAlert({
                icon: 'error',
                title: 'Jadwal Bentrok',
                text: `Slot ini sudah dipesan oleh ${conflict.kode_pengajuan}. Pilih jadwal lain.`,
                confirmButtonText: 'OK',
            });
            return;
        }

        const formData = new FormData(form);
        const kode = generateKode(session.identifier);
        const berkasFile = berkasInput.files?.[0];
        const payload = {
            kode_pengajuan: kode,
            nim: session.identifier,
            id_sms: String(formData.get('id_sms')),
            id_smt: String(formData.get('id_smt')),
            id_matkul: formData.get('id_matkul') ? String(formData.get('id_matkul')) : null,
            laboratorium_id: Number(formData.get('laboratorium_id')),
            sesi_jadwal_id: Number(formData.get('sesi_jadwal_id')),
            tanggal_pinjam: String(formData.get('tanggal_pinjam')),
            jumlah_peserta: Number(formData.get('jumlah_peserta')),
            keperluan: String(formData.get('keperluan')).trim(),
            berkas_pendukung_path: berkasFile ? `berkas/${kode}_${berkasFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`.slice(0, 255) : null,
            status: 'menunggu_review',
            is_slot_booked: 1,
        };

        const submitBtn = container.querySelector('#pj-submit');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Mengirim…';
        try {
            await api.create('pengajuan-labs', payload);
            invalidateCollection('pengajuan-labs');
            await swalAlert({
                icon: 'success',
                title: 'Pengajuan Terkirim',
                text: `Kode pengajuan ${kode} sedang menunggu review pimpinan.`,
                confirmButtonText: 'Lihat Tracking',
            });
            navigate('/mahasiswa/tracking', true);
        } catch (error) {
            await swalError(error, 'Gagal Mengirim Pengajuan');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Kirim Pengajuan';
        }
    });

    return null;
}
