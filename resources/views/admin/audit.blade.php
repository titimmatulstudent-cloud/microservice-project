@extends('layouts.app')

@section('title', 'Audit & Log')
@section('page_title', 'Audit & Log')

@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold tracking-tight text-slate-900">Audit &amp; Log Sistem</h1>
    <p class="mt-1 text-sm text-slate-500">Jejak perubahan data (audit trail) dan riwayat login SSO.</p>
</div>

<div class="grid gap-6 lg:grid-cols-2">
    <section class="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div class="border-b border-slate-100 px-5 py-4">
            <h2 class="text-sm font-semibold text-slate-900">Audit Trail</h2>
            <p class="mt-0.5 text-xs text-slate-500">100 aktivitas terbaru</p>
        </div>
        <div class="max-h-[520px] overflow-auto">
            <table class="min-w-full text-xs">
                <thead class="sticky top-0 bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr><th class="px-4 py-3">Waktu</th><th class="px-4 py-3">Aktor</th><th class="px-4 py-3">Event</th><th class="px-4 py-3">Tabel</th></tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    @forelse ($audits as $log)
                        <tr>
                            <td class="px-4 py-3 text-slate-500">{{ \Illuminate\Support\Carbon::parse($log->created_at)->format('d M Y H:i') }}</td>
                            <td class="px-4 py-3 font-mono text-slate-700">{{ $log->user_identifier ?? '-' }}</td>
                            <td class="px-4 py-3"><span class="rounded-full bg-brand-50 px-2 py-0.5 font-semibold text-brand-700">{{ $log->event }}</span></td>
                            <td class="px-4 py-3 text-slate-600">{{ $log->table_name }} #{{ $log->record_id }}</td>
                        </tr>
                    @empty
                        <tr><td colspan="4" class="px-4 py-10 text-center text-slate-500">Belum ada audit trail.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div class="border-b border-slate-100 px-5 py-4">
            <h2 class="text-sm font-semibold text-slate-900">Log Login</h2>
            <p class="mt-0.5 text-xs text-slate-500">100 percobaan login terbaru</p>
        </div>
        <div class="max-h-[520px] overflow-auto">
            <table class="min-w-full text-xs">
                <thead class="sticky top-0 bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr><th class="px-4 py-3">Waktu</th><th class="px-4 py-3">Identifier</th><th class="px-4 py-3">Metode</th><th class="px-4 py-3">Status</th><th class="px-4 py-3">IP</th></tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    @forelse ($logins as $log)
                        <tr>
                            <td class="px-4 py-3 text-slate-500">{{ \Illuminate\Support\Carbon::parse($log->created_at)->format('d M Y H:i') }}</td>
                            <td class="px-4 py-3 font-mono text-slate-700">{{ $log->user_identifier }}</td>
                            <td class="px-4 py-3 text-slate-600">{{ $log->metode_login }}</td>
                            <td class="px-4 py-3">
                                <span class="rounded-full px-2 py-0.5 font-semibold {{ $log->status === 'berhasil' ? 'bg-emerald-50 text-emerald-700' : ($log->status === 'gagal' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700') }}">{{ $log->status }}</span>
                            </td>
                            <td class="px-4 py-3 font-mono text-slate-500">{{ $log->ip_address ?? '-' }}</td>
                        </tr>
                    @empty
                        <tr><td colspan="5" class="px-4 py-10 text-center text-slate-500">Belum ada log login.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </section>
</div>
@endsection
