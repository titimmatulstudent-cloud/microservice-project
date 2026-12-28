@extends('layouts.app')

@section('title', 'Beranda Pimpinan')
@section('page_title', 'Beranda')

@section('content')
<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Dasbor Pimpinan - {{ $ssoUser['name'] }}</h1>
        <p class="mt-1 text-sm text-slate-500">Verifikasi pengajuan peminjaman laboratorium fakultas.</p>
    </div>
    <a href="{{ route('pimpinan.verifikasi') }}" class="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">Verifikasi Pengajuan</a>
</div>

<div class="grid gap-4 sm:grid-cols-3">
    <div class="rounded-xl border border-amber-200 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Menunggu Review</p>
        <p class="mt-2 text-3xl font-bold text-amber-600">{{ $counts['menunggu_review'] }}</p>
    </div>
    <div class="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Disetujui</p>
        <p class="mt-2 text-3xl font-bold text-emerald-600">{{ $counts['disetujui'] }}</p>
    </div>
    <div class="rounded-xl border border-rose-200 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Ditolak</p>
        <p class="mt-2 text-3xl font-bold text-rose-600">{{ $counts['ditolak'] }}</p>
    </div>
</div>

<section class="mt-6 rounded-xl border border-slate-200/80 bg-white shadow-sm">
    <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 class="text-sm font-semibold text-slate-900">Pengajuan Menunggu Verifikasi</h2>
        <a href="{{ route('pimpinan.verifikasi') }}" class="text-xs font-semibold text-brand-600 hover:underline">Lihat Semua &rarr;</a>
    </div>
    <div class="divide-y divide-slate-100">
        @forelse ($pending as $item)
            <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50/70">
                <div>
                    <div class="flex items-center gap-2">
                        <span class="font-mono text-xs font-semibold text-brand-700">{{ $item->kode_pengajuan }}</span>
                        @include('components.status-badge', ['status' => $item->status])
                    </div>
                    <p class="mt-1 text-sm font-medium text-slate-800">{{ $item->mahasiswa->nama ?? $item->nim }} &middot; {{ $item->laboratorium->kode_lab ?? '-' }}</p>
                    <p class="mt-0.5 text-xs text-slate-500">{{ \Illuminate\Support\Carbon::parse($item->tanggal_pinjam)->translatedFormat('d M Y') }} &middot; {{ $item->sesiJadwal->nama_sesi ?? '-' }} &middot; {{ $item->jumlah_peserta }} peserta</p>
                </div>
                <a href="{{ route('pimpinan.verifikasi') }}" class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-600">Proses</a>
            </div>
        @empty
            <p class="px-5 py-10 text-center text-sm text-slate-500">Tidak ada pengajuan yang menunggu verifikasi.</p>
        @endforelse
    </div>
</section>
@endsection
