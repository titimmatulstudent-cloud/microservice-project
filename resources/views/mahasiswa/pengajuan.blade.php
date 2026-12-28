@extends('layouts.app')

@section('title', 'Ajukan Lab')
@section('page_title', 'Ajukan Lab')

@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold tracking-tight text-slate-900">Form Pengajuan Peminjaman Lab</h1>
    <p class="mt-1 text-sm text-slate-500">Isi detail kebutuhan praktikum. Pengajuan akan dikirim ke pimpinan untuk verifikasi.</p>
</div>

<div class="grid gap-6 lg:grid-cols-3">
    <section class="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-2">
        <form method="POST" action="{{ route('mahasiswa.pengajuan.store') }}" class="space-y-5">
            @csrf
            <div class="grid gap-4 sm:grid-cols-2">
                <div>
                    <label class="mb-1.5 block text-xs font-semibold text-slate-700">Mahasiswa</label>
                    <input type="text" value="{{ $ssoUser['name'] }} ({{ $ssoUser['identifier'] }})" disabled class="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                </div>
                <div>
                    <label class="mb-1.5 block text-xs font-semibold text-slate-700">Tahun Ajaran <span class="text-rose-500">*</span></label>
                    <select name="id_smt" required class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                        <option value="">Pilih tahun ajaran</option>
                        @foreach ($tahunAjarans as $ta)
                            <option value="{{ $ta->id_smt }}" @selected(old('id_smt', $tahunAjarans->firstWhere('aktif', 'y')->id_smt ?? '') == $ta->id_smt)>{{ $ta->id_smt }} - {{ $ta->nm_smt }}</option>
                        @endforeach
                    </select>
                </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
                <div>
                    <label class="mb-1.5 block text-xs font-semibold text-slate-700">Laboratorium <span class="text-rose-500">*</span></label>
                    <select name="laboratorium_id" required class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                        <option value="">Pilih laboratorium</option>
                        @foreach ($labs as $lab)
                            <option value="{{ $lab->id }}" @selected(old('laboratorium_id', request('laboratorium_id')) == $lab->id)>{{ $lab->kode_lab }} - {{ $lab->nama_lab }} ({{ $lab->kapasitas }} org)</option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="mb-1.5 block text-xs font-semibold text-slate-700">Mata Kuliah (opsional)</label>
                    <select name="id_matkul" class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                        <option value="">- Pilih mata kuliah -</option>
                        @foreach ($matakuliahs as $mk)
                            <option value="{{ $mk->id_matkul }}" @selected(old('id_matkul') == $mk->id_matkul)>{{ $mk->kode_matkul }} - {{ $mk->nama_matkul }}</option>
                        @endforeach
                    </select>
                </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
                <div>
                    <label class="mb-1.5 block text-xs font-semibold text-slate-700">Tanggal Pinjam <span class="text-rose-500">*</span></label>
                    <input type="date" name="tanggal_pinjam" value="{{ old('tanggal_pinjam', request('tanggal_pinjam', now()->toDateString())) }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                </div>
                <div>
                    <label class="mb-1.5 block text-xs font-semibold text-slate-700">Sesi <span class="text-rose-500">*</span></label>
                    <select name="sesi_jadwal_id" required class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                        <option value="">Pilih sesi</option>
                        @foreach ($sesi as $s)
                            <option value="{{ $s->id }}" @selected(old('sesi_jadwal_id', request('sesi_jadwal_id')) == $s->id)>{{ $s->nama_sesi }} ({{ \Illuminate\Support\Str::of($s->jam_mulai)->substr(0,5) }}-{{ \Illuminate\Support\Str::of($s->jam_selesai)->substr(0,5) }})</option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="mb-1.5 block text-xs font-semibold text-slate-700">Jumlah Peserta <span class="text-rose-500">*</span></label>
                    <input type="number" name="jumlah_peserta" min="1" value="{{ old('jumlah_peserta') }}" required placeholder="Contoh: 25" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                </div>
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-semibold text-slate-700">Keperluan / Kegiatan <span class="text-rose-500">*</span></label>
                <textarea name="keperluan" rows="4" required placeholder="Jelaskan kegiatan praktikum yang akan dilakukan..." class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">{{ old('keperluan') }}</textarea>
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-semibold text-slate-700">Berkas Pendukung (path/tautan opsional)</label>
                <input type="text" name="berkas_pendukung_path" value="{{ old('berkas_pendukung_path') }}" placeholder="Contoh: berkas/pengajuan.pdf" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                <p class="mt-1 text-[11px] text-slate-500">Disimpan sebagai path referensi (sesuai skema `berkas_pendukung_path`).</p>
            </div>

            <div class="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <a href="{{ route('mahasiswa.dashboard') }}" class="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Batal</a>
                <button type="submit" class="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700">Kirim Pengajuan</button>
            </div>
        </form>
    </section>

    <aside class="space-y-4">
        <div class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <h3 class="text-sm font-semibold text-slate-900">Panduan Pengajuan</h3>
            <ul class="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                <li class="flex gap-2"><span class="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500"></span>Pastikan slot lab & sesi masih tersedia di menu Jadwal Lab.</li>
                <li class="flex gap-2"><span class="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500"></span>Satu slot = 1 lab + 1 sesi + 1 tanggal (tidak boleh bentrok).</li>
                <li class="flex gap-2"><span class="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500"></span>Setelah disetujui pimpinan, nomor surat & token verifikasi akan terbit.</li>
            </ul>
        </div>
        <div class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
            <p class="font-semibold">Data mahasiswa</p>
            <p class="mt-1">{{ $ssoUser['name'] }} / {{ $ssoUser['identifier'] }}</p>
            <p class="mt-0.5">{{ $mhs->prodi ?? '-' }}</p>
        </div>
    </aside>
</div>
@endsection
