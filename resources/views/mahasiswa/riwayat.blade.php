@extends('layouts.app')

@section('title', 'Riwayat & Surat')
@section('page_title', 'Riwayat & Surat')

@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold tracking-tight text-slate-900">Riwayat Pengajuan &amp; Surat Izin</h1>
    <p class="mt-1 text-sm text-slate-500">Semua pengajuan laboratorium Anda beserta nomor surat izin.</p>
</div>

<div class="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
    <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
            <thead>
                <tr class="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th class="px-4 py-3">Kode</th>
                    <th class="px-4 py-3">Lab / Sesi</th>
                    <th class="px-4 py-3">Tanggal</th>
                    <th class="px-4 py-3">Peserta</th>
                    <th class="px-4 py-3">Status</th>
                    <th class="px-4 py-3">No. Surat</th>
                    <th class="px-4 py-3">Keperluan</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
                @forelse ($items as $item)
                    <tr class="hover:bg-slate-50/70">
                        <td class="px-4 py-3 font-mono text-xs font-semibold text-brand-700">{{ $item->kode_pengajuan }}</td>
                        <td class="px-4 py-3">
                            <p class="font-medium text-slate-800">{{ $item->laboratorium->kode_lab ?? '-' }}</p>
                            <p class="text-xs text-slate-500">{{ $item->sesiJadwal->nama_sesi ?? '-' }}</p>
                        </td>
                        <td class="px-4 py-3 text-xs text-slate-600">{{ \Illuminate\Support\Carbon::parse($item->tanggal_pinjam)->translatedFormat('d M Y') }}</td>
                        <td class="px-4 py-3 text-xs text-slate-600">{{ $item->jumlah_peserta }}</td>
                        <td class="px-4 py-3">@include('components.status-badge', ['status' => $item->status])</td>
                        <td class="px-4 py-3 font-mono text-xs text-slate-700">{{ $item->nomor_surat ?? '-' }}</td>
                        <td class="max-w-xs truncate px-4 py-3 text-xs text-slate-500" title="{{ $item->keperluan }}">{{ $item->keperluan }}</td>
                    </tr>
                @empty
                    <tr><td colspan="7" class="px-4 py-10 text-center text-sm text-slate-500">Belum ada riwayat pengajuan.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
