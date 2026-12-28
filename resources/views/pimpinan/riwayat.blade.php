@extends('layouts.app')

@section('title', 'Riwayat Disposisi')
@section('page_title', 'Riwayat Disposisi')

@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold tracking-tight text-slate-900">Riwayat Disposisi</h1>
    <p class="mt-1 text-sm text-slate-500">Log aksi verifikasi dan penolakan pengajuan.</p>
</div>

<div class="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
    <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
            <thead>
                <tr class="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th class="px-4 py-3">Waktu</th>
                    <th class="px-4 py-3">Kode Pengajuan</th>
                    <th class="px-4 py-3">Aktor</th>
                    <th class="px-4 py-3">Aksi</th>
                    <th class="px-4 py-3">Catatan</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
                @forelse ($logs as $log)
                    <tr class="hover:bg-slate-50/70">
                        <td class="px-4 py-3 text-xs text-slate-500">{{ \Illuminate\Support\Carbon::parse($log->created_at)->format('d M Y H:i') }}</td>
                        <td class="px-4 py-3 font-mono text-xs font-semibold text-brand-700">{{ $log->pengajuan->kode_pengajuan ?? '#'.$log->pengajuan_id }}</td>
                        <td class="px-4 py-3 font-mono text-xs text-slate-700">{{ $log->actor_identifier }}</td>
                        <td class="px-4 py-3"><span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase text-slate-700">{{ $log->aksi }}</span></td>
                        <td class="px-4 py-3 text-xs text-slate-600">{{ $log->catatan }}</td>
                    </tr>
                @empty
                    <tr><td colspan="5" class="px-4 py-10 text-center text-sm text-slate-500">Belum ada log disposisi.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
