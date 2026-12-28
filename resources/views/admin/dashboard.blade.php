@extends('layouts.app')

@section('title', 'Beranda Admin')
@section('page_title', 'Beranda')

@section('content')
<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Dasbor Admin TU / Lab - {{ $ssoUser['name'] }}</h1>
        <p class="mt-1 text-sm text-slate-500">Statistik pemakaian laboratorium &amp; volume surat keluar.</p>
    </div>
    <a href="{{ route('admin.karyawan') }}" class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">Kelola Karyawan &rarr;</a>
</div>

<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <div class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Pemakaian Lab</p>
        <p class="mt-2 text-3xl font-bold text-slate-900">{{ $items->count() }}</p>
        <p class="mt-1 text-xs text-slate-500">Total pengajuan tercatat</p>
    </div>
    <div class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Surat Keluar</p>
        <p class="mt-2 text-3xl font-bold text-emerald-600">{{ $approved->count() }}</p>
        <p class="mt-1 text-xs text-slate-500">Surat izin bernomor</p>
    </div>
    <div class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Laboratorium</p>
        <p class="mt-2 text-3xl font-bold text-brand-600">{{ $labs->where('is_active', true)->count() }}</p>
        <p class="mt-1 text-xs text-slate-500">Dari {{ $labs->count() }} lab terdaftar</p>
    </div>
    <div class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Data Karyawan</p>
        <p class="mt-2 text-3xl font-bold text-amber-600">{{ $karyawanCount }}</p>
        <p class="mt-1 text-xs text-slate-500">Tata Usaha &amp; Laboratorium</p>
    </div>
</div>

<div class="mt-6 grid gap-6 lg:grid-cols-2">
    <section class="rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div class="border-b border-slate-100 px-5 py-4">
            <h2 class="text-sm font-semibold text-slate-900">Statistik Pemakaian per Laboratorium</h2>
            <p class="mt-0.5 text-xs text-slate-500">{{ $sesi->count() }} sesi jadwal terdaftar</p>
        </div>
        <div class="space-y-4 p-5">
            @foreach ($labs as $lab)
                @php
                    $total = $items->where('laboratorium_id', $lab->id)->count();
                    $ok = $items->where('laboratorium_id', $lab->id)->where('status', 'disetujui')->count();
                @endphp
                <div>
                    <div class="flex items-center justify-between text-xs">
                        <span class="font-mono font-bold text-slate-800">{{ $lab->kode_lab }} <span class="font-sans font-normal text-slate-500">&middot; {{ $lab->nama_lab }}</span></span>
                        <span class="font-semibold text-slate-700">{{ $total }} <span class="font-normal text-slate-400">({{ $ok }} disetujui)</span></span>
                    </div>
                    <div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div class="h-full rounded-full bg-brand-500" style="width: {{ round(($total / $maxUsage) * 100) }}%"></div>
                    </div>
                </div>
            @endforeach
        </div>
    </section>

    <section class="rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div class="border-b border-slate-100 px-5 py-4">
            <h2 class="text-sm font-semibold text-slate-900">Surat Keluar Terbaru</h2>
        </div>
        <div class="divide-y divide-slate-100 px-5">
            @forelse ($approved->take(5) as $item)
                <div class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div class="min-w-0">
                        <p class="font-mono text-xs font-bold text-brand-700">{{ $item->nomor_surat }}</p>
                        <p class="mt-0.5 truncate text-xs text-slate-500">{{ $item->mahasiswa->nama ?? $item->nim }} &middot; {{ $item->laboratorium->kode_lab ?? '-' }} &middot; {{ \Illuminate\Support\Carbon::parse($item->tanggal_pinjam)->translatedFormat('d M Y') }}</p>
                    </div>
                    @include('components.status-badge', ['status' => $item->status])
                </div>
            @empty
                <p class="py-8 text-center text-sm text-slate-500">Belum ada surat keluar.</p>
            @endforelse
        </div>
        <div class="border-t border-slate-100 px-5 py-3">
            <a href="{{ route('admin.arsip') }}" class="text-xs font-semibold text-brand-600 hover:underline">Buka Arsip Surat &rarr;</a>
        </div>
    </section>
</div>
@endsection
