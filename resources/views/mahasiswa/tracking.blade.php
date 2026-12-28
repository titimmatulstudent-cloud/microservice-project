@extends('layouts.app')

@section('title', 'Tracking Status')
@section('page_title', 'Tracking Status')

@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold tracking-tight text-slate-900">Tracking Status Pengajuan</h1>
    <p class="mt-1 text-sm text-slate-500">Pantau progres verifikasi pengajuan laboratorium Anda.</p>
</div>

<div class="space-y-4">
    @forelse ($items as $item)
        @php
            $steps = ['diajukan' => true, 'menunggu_review' => true, 'disetujui' => $item->status === 'disetujui', 'ditolak' => $item->status === 'ditolak'];
            $itemLogs = $logs[$item->id] ?? collect();
        @endphp
        <section class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="font-mono text-sm font-bold text-brand-700">{{ $item->kode_pengajuan }}</span>
                        @include('components.status-badge', ['status' => $item->status])
                    </div>
                    <p class="mt-1 text-sm text-slate-700">{{ $item->laboratorium->nama_lab ?? '-' }} ({{ $item->laboratorium->kode_lab ?? '-' }})</p>
                    <p class="mt-0.5 text-xs text-slate-500">{{ \Illuminate\Support\Carbon::parse($item->tanggal_pinjam)->translatedFormat('d M Y') }} - {{ $item->sesiJadwal->nama_sesi ?? '-' }} - {{ $item->jumlah_peserta }} peserta</p>
                </div>
                <div class="text-right text-xs text-slate-500">
                    <p>Diajukan: {{ $item->created_at?->format('d M Y H:i') }}</p>
                    @if ($item->nomor_surat)
                        <p class="mt-1 font-semibold text-emerald-700">No. Surat: {{ $item->nomor_surat }}</p>
                    @endif
                </div>
            </div>

            <div class="mt-5 grid gap-3 sm:grid-cols-4">
                <div class="rounded-lg border {{ $steps['diajukan'] ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50' }} p-3">
                    <p class="text-[11px] font-semibold uppercase tracking-wide {{ $steps['diajukan'] ? 'text-emerald-700' : 'text-slate-400' }}">1. Diajukan</p>
                    <p class="mt-1 text-xs text-slate-600">Pengajuan diterima sistem.</p>
                </div>
                <div class="rounded-lg border {{ $item->status === 'menunggu_review' ? 'border-amber-200 bg-amber-50' : ($item->status !== 'menunggu_review' ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50') }} p-3">
                    <p class="text-[11px] font-semibold uppercase tracking-wide {{ $item->status === 'menunggu_review' ? 'text-amber-700' : 'text-emerald-700' }}">2. Review</p>
                    <p class="mt-1 text-xs text-slate-600">Diperiksa pimpinan.</p>
                </div>
                <div class="rounded-lg border {{ $item->status === 'disetujui' ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50' }} p-3">
                    <p class="text-[11px] font-semibold uppercase tracking-wide {{ $item->status === 'disetujui' ? 'text-emerald-700' : 'text-slate-400' }}">3. Disetujui</p>
                    <p class="mt-1 text-xs text-slate-600">Surat izin diterbitkan.</p>
                </div>
                <div class="rounded-lg border {{ $item->status === 'ditolak' ? 'border-rose-200 bg-rose-50' : 'border-slate-200 bg-slate-50' }} p-3">
                    <p class="text-[11px] font-semibold uppercase tracking-wide {{ $item->status === 'ditolak' ? 'text-rose-700' : 'text-slate-400' }}">4. Ditolak</p>
                    <p class="mt-1 text-xs text-slate-600">Perlu perbaikan/ajukan ulang.</p>
                </div>
            </div>

            @if ($itemLogs->isNotEmpty())
                <div class="mt-4 border-t border-slate-100 pt-4">
                    <p class="mb-2 text-xs font-semibold text-slate-700">Riwayat Disposisi</p>
                    <div class="space-y-2">
                        @foreach ($itemLogs as $log)
                            <div class="flex gap-3 text-xs">
                                <span class="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-brand-400"></span>
                                <div>
                                    <span class="font-semibold text-slate-700">{{ strtoupper($log->aksi) }}</span>
                                    <span class="text-slate-400">&middot; {{ $log->actor_identifier }} &middot; {{ \Illuminate\Support\Carbon::parse($log->created_at)->format('d M Y H:i') }}</span>
                                    @if ($log->catatan)<p class="mt-0.5 text-slate-500">{{ $log->catatan }}</p>@endif
                                </div>
                            </div>
                        @endforeach
                    </div>
                </div>
            @endif
        </section>
    @empty
        <div class="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500 shadow-sm">
            Belum ada pengajuan untuk dilacak. <a href="{{ route('mahasiswa.pengajuan') }}" class="font-semibold text-brand-600 hover:underline">Buat pengajuan</a>
        </div>
    @endforelse
</div>
@endsection
