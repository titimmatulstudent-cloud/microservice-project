@extends('layouts.app')

@section('title', 'Beranda Mahasiswa')
@section('page_title', 'Beranda')

@section('content')
<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Selamat datang, {{ $ssoUser['name'] }}</h1>
        <p class="mt-1 text-sm text-slate-500">Portal Mahasiswa - NIM {{ $ssoUser['identifier'] }}{{ isset($ssoUser['profile']['mahasiswa']->prodi) ? ' - '.$ssoUser['profile']['mahasiswa']->prodi : '' }}</p>
    </div>
    <a href="{{ route('mahasiswa.pengajuan') }}" class="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">+ Ajukan Lab</a>
</div>

<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <div class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Menunggu Review</p>
        <p class="mt-2 text-3xl font-bold tracking-tight text-amber-600">{{ $counts['menunggu_review'] }}</p>
        <p class="mt-1 text-xs text-slate-500">Sedang diverifikasi pimpinan</p>
    </div>
    <div class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Disetujui</p>
        <p class="mt-2 text-3xl font-bold tracking-tight text-emerald-600">{{ $counts['disetujui'] }}</p>
        <p class="mt-1 text-xs text-slate-500">Surat izin lab terbit</p>
    </div>
    <div class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Ditolak</p>
        <p class="mt-2 text-3xl font-bold tracking-tight text-rose-600">{{ $counts['ditolak'] }}</p>
        <p class="mt-1 text-xs text-slate-500">Lihat catatan revisi</p>
    </div>
    <div class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Pengajuan</p>
        <p class="mt-2 text-3xl font-bold tracking-tight text-slate-900">{{ $items->count() }}</p>
        <p class="mt-1 text-xs text-slate-500">Semua status</p>
        <div class="mt-4 border-t border-slate-100 pt-3"><a href="{{ route('mahasiswa.tracking') }}" class="text-xs font-semibold text-brand-600 hover:underline">Lihat Tracking &rarr;</a></div>
    </div>
</div>

<div class="mt-6 grid gap-6 lg:grid-cols-3">
    <section class="rounded-xl border border-slate-200/80 bg-white shadow-sm lg:col-span-2">
        <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 class="text-sm font-semibold text-slate-900">Pengajuan Terbaru</h2>
            <a href="{{ route('mahasiswa.riwayat') }}" class="text-xs font-semibold text-brand-600 hover:underline">Lihat Riwayat &rarr;</a>
        </div>
        <div class="divide-y divide-slate-100">
            @forelse ($recent as $item)
                <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50/70">
                    <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="font-mono text-xs font-semibold text-brand-700">{{ $item->kode_pengajuan }}</span>
                            @include('components.status-badge', ['status' => $item->status])
                        </div>
                        <p class="mt-1 text-sm font-medium text-slate-800">{{ $item->laboratorium->kode_lab ?? 'Lab' }} - {{ $item->laboratorium->nama_lab ?? '' }}</p>
                        <p class="mt-0.5 text-xs text-slate-500">{{ \Illuminate\Support\Carbon::parse($item->tanggal_pinjam)->translatedFormat('d M Y') }} - {{ $item->sesiJadwal->nama_sesi ?? '-' }} - {{ $item->jumlah_peserta }} peserta</p>
                    </div>
                    <a href="{{ route('mahasiswa.tracking') }}" class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-600">Detail</a>
                </div>
            @empty
                <p class="px-5 py-10 text-center text-sm text-slate-500">Belum ada pengajuan. Mulai ajukan jadwal laboratorium.</p>
            @endforelse
        </div>
    </section>

    <section class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 class="text-sm font-semibold text-slate-900">Data Profil Mahasiswa</h2>
        <div class="mt-4 space-y-3 text-xs">
            <div class="flex justify-between gap-2 border-b border-slate-100 pb-2"><span class="text-slate-500">Nama</span><span class="text-right font-semibold text-slate-800">{{ $ssoUser['name'] }}</span></div>
            <div class="flex justify-between gap-2 border-b border-slate-100 pb-2"><span class="text-slate-500">NIM</span><span class="font-mono font-semibold text-slate-800">{{ $ssoUser['identifier'] }}</span></div>
            <div class="flex justify-between gap-2 border-b border-slate-100 pb-2"><span class="text-slate-500">Prodi</span><span class="text-right font-semibold text-slate-800">{{ $ssoUser['profile']['mahasiswa']->prodi ?? '-' }}</span></div>
            <div class="flex justify-between gap-2 border-b border-slate-100 pb-2"><span class="text-slate-500">Semester</span><span class="font-semibold text-slate-800">{{ $ssoUser['profile']['mahasiswa']->semester ?? '-' }}</span></div>
            <div class="flex justify-between gap-2"><span class="text-slate-500">Fakultas</span><span class="font-semibold text-slate-800">{{ $ssoUser['profile']['mahasiswa']->fakultas ?? 'Teknik' }}</span></div>
        </div>
        <div class="mt-5 rounded-lg bg-brand-50 p-3 text-xs text-brand-800">
            <p class="font-semibold">Alur Pengajuan</p>
            <p class="mt-1 leading-relaxed">Pilih jadwal &rarr; Ajukan lab &rarr; Verifikasi pimpinan &rarr; Unduh surat izin.</p>
            <a href="{{ route('mahasiswa.jadwal') }}" class="mt-2 inline-block font-semibold text-brand-700 underline">Cek Jadwal Lab &rarr;</a>
        </div>
    </section>
</div>
@endsection
