@extends('layouts.app')

@section('title', 'Verifikasi Pengajuan')
@section('page_title', 'Verifikasi Pengajuan')

@section('content')
<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Verifikasi Pengajuan Lab</h1>
        <p class="mt-1 text-sm text-slate-500">Setujui atau tolak pengajuan mahasiswa beserta catatan disposisi.</p>
    </div>
    <div class="flex flex-wrap gap-1.5">
        @foreach (['menunggu_review' => 'Menunggu', 'disetujui' => 'Disetujui', 'ditolak' => 'Ditolak', 'semua' => 'Semua'] as $key => $label)
            <a href="{{ route('pimpinan.verifikasi', ['status' => $key]) }}"
               class="rounded-lg px-3 py-1.5 text-xs font-semibold {{ $status === $key ? 'bg-brand-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50' }}">{{ $label }}</a>
        @endforeach
    </div>
</div>

<div class="space-y-4">
    @forelse ($items as $item)
        <section class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="font-mono text-sm font-bold text-brand-700">{{ $item->kode_pengajuan }}</span>
                        @include('components.status-badge', ['status' => $item->status])
                    </div>
                    <p class="mt-1 text-sm font-semibold text-slate-800">{{ $item->mahasiswa->nama ?? $item->nim }} ({{ $item->nim }})</p>
                    <p class="text-xs text-slate-500">{{ $item->prodi->nama_prodi ?? ($item->mahasiswa->prodi ?? '-') }} &middot; {{ $item->matakuliah->nama_matkul ?? 'Tanpa mata kuliah' }}</p>
                </div>
                <div class="text-right text-xs text-slate-500">
                    <p>{{ \Illuminate\Support\Carbon::parse($item->tanggal_pinjam)->translatedFormat('d M Y') }} &middot; {{ $item->sesiJadwal->nama_sesi ?? '-' }}</p>
                    <p>{{ $item->laboratorium->kode_lab ?? '-' }} &middot; {{ $item->jumlah_peserta }} peserta</p>
                    @if ($item->nomor_surat)<p class="mt-1 font-semibold text-emerald-700">{{ $item->nomor_surat }}</p>@endif
                </div>
            </div>

            <div class="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                <span class="font-semibold text-slate-700">Keperluan:</span> {{ $item->keperluan }}
            </div>

            @if ($item->status === 'menunggu_review')
                <div class="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <form method="POST" action="{{ route('pimpinan.verifikasi.approve', $item->id) }}" class="space-y-2">
                        @csrf
                        <input type="text" name="catatan" placeholder="Catatan persetujuan (opsional)" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                        <button type="submit" class="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">Setujui &amp; Terbitkan Surat</button>
                    </form>
                    <form method="POST" action="{{ route('pimpinan.verifikasi.reject', $item->id) }}" class="space-y-2">
                        @csrf
                        <input type="text" name="catatan" required placeholder="Alasan penolakan (wajib)" class="w-full rounded-lg border border-rose-300 px-3 py-2 text-xs focus:border-rose-500 focus:outline-none focus:ring-3 focus:ring-rose-500/15">
                        <button type="submit" class="w-full rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700">Tolak Pengajuan</button>
                    </form>
                </div>
            @endif
        </section>
    @empty
        <div class="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500 shadow-sm">Tidak ada data pada filter ini.</div>
    @endforelse
</div>
@endsection
