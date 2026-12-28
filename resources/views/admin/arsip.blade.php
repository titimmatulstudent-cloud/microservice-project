@extends('layouts.app')

@section('title', 'Arsip Surat')
@section('page_title', 'Arsip Surat')

@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold tracking-tight text-slate-900">Arsip Surat Izin</h1>
    <p class="mt-1 text-sm text-slate-500">Daftar surat izin laboratorium yang telah diterbitkan.</p>
</div>

<div class="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
    <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
            <thead>
                <tr class="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th class="px-4 py-3">No. Surat</th>
                    <th class="px-4 py-3">Kode Pengajuan</th>
                    <th class="px-4 py-3">Mahasiswa</th>
                    <th class="px-4 py-3">Lab / Tanggal</th>
                    <th class="px-4 py-3">Token Verifikasi</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
                @forelse ($items as $item)
                    <tr class="hover:bg-slate-50/70">
                        <td class="px-4 py-3 font-mono text-xs font-bold text-brand-700">{{ $item->nomor_surat }}</td>
                        <td class="px-4 py-3 font-mono text-xs text-slate-600">{{ $item->kode_pengajuan }}</td>
                        <td class="px-4 py-3 text-xs text-slate-700">{{ $item->mahasiswa->nama ?? $item->nim }} <span class="text-slate-400">({{ $item->nim }})</span></td>
                        <td class="px-4 py-3 text-xs text-slate-600">{{ $item->laboratorium->kode_lab ?? '-' }} &middot; {{ \Illuminate\Support\Carbon::parse($item->tanggal_pinjam)->translatedFormat('d M Y') }}</td>
                        <td class="max-w-[200px] truncate px-4 py-3 font-mono text-[11px] text-slate-500" title="{{ $item->verification_token }}">{{ $item->verification_token ?? '-' }}</td>
                    </tr>
                @empty
                    <tr><td colspan="5" class="px-4 py-10 text-center text-sm text-slate-500">Belum ada surat yang diterbitkan.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
