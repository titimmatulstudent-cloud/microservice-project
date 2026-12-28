@extends('layouts.app')

@section('title', 'Pengaturan Sesi')
@section('page_title', 'Pengaturan Sesi')

@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold tracking-tight text-slate-900">Pengaturan Sesi Jadwal</h1>
    <p class="mt-1 text-sm text-slate-500">Atur sesi waktu peminjaman laboratorium per hari.</p>
</div>

<div class="grid gap-6 lg:grid-cols-3">
    <section class="rounded-xl border border-slate-200/80 bg-white shadow-sm lg:col-span-2">
        <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
                <thead>
                    <tr class="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th class="px-4 py-3">Nama Sesi</th>
                        <th class="px-4 py-3">Jam</th>
                        <th class="px-4 py-3">Durasi</th>
                        <th class="px-4 py-3">Status</th>
                        <th class="px-4 py-3 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    @forelse ($items as $item)
                        <tr>
                            <td class="px-4 py-3 font-medium text-slate-800">{{ $item->nama_sesi }}</td>
                            <td class="px-4 py-3 font-mono text-xs text-slate-600">{{ \Illuminate\Support\Str::of($item->jam_mulai)->substr(0,5) }} - {{ \Illuminate\Support\Str::of($item->jam_selesai)->substr(0,5) }}</td>
                            <td class="px-4 py-3 text-xs text-slate-600">{{ $item->durasi_menit }} menit</td>
                            <td class="px-4 py-3">
                                <span class="rounded-full px-2 py-1 text-[11px] font-semibold {{ $item->is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500' }}">{{ $item->is_active ? 'Aktif' : 'Nonaktif' }}</span>
                            </td>
                            <td class="px-4 py-3 text-right">
                                <div class="flex items-center justify-end gap-1">
                                    <details class="relative">
                                        <summary class="cursor-pointer rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50">Ubah</summary>
                                        <form method="POST" action="{{ route('admin.sesi.update', $item->id) }}" class="absolute right-0 z-10 mt-2 w-72 space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                                            @csrf @method('PUT')
                                            <input name="nama_sesi" value="{{ $item->nama_sesi }}" required placeholder="Nama sesi" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            <div class="grid grid-cols-2 gap-2">
                                                <input name="jam_mulai" type="time" value="{{ \Illuminate\Support\Str::of($item->jam_mulai)->substr(0,5) }}" required class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                                <input name="jam_selesai" type="time" value="{{ \Illuminate\Support\Str::of($item->jam_selesai)->substr(0,5) }}" required class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            </div>
                                            <input name="durasi_menit" type="number" min="1" value="{{ $item->durasi_menit }}" placeholder="Durasi (menit)" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            <label class="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" name="is_active" value="1" @checked($item->is_active)> Aktif</label>
                                            <button class="w-full rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white">Simpan</button>
                                        </form>
                                    </details>
                                    <form method="POST" action="{{ route('admin.sesi.destroy', $item->id) }}" onsubmit="return confirm('Hapus sesi ini?')">
                                        @csrf @method('DELETE')
                                        <button class="rounded-md border border-rose-200 px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50">Hapus</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="5" class="px-4 py-10 text-center text-sm text-slate-500">Belum ada sesi jadwal.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </section>

    <section class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 class="text-sm font-semibold text-slate-900">Tambah Sesi</h2>
        <form method="POST" action="{{ route('admin.sesi.store') }}" class="mt-4 space-y-3">
            @csrf
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">Nama Sesi <span class="text-rose-500">*</span></label><input name="nama_sesi" value="{{ old('nama_sesi') }}" required placeholder="Sesi 1 (Pagi)" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <div class="grid grid-cols-2 gap-2">
                <div><label class="mb-1 block text-xs font-semibold text-slate-700">Jam Mulai <span class="text-rose-500">*</span></label><input name="jam_mulai" type="time" value="{{ old('jam_mulai') }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
                <div><label class="mb-1 block text-xs font-semibold text-slate-700">Jam Selesai <span class="text-rose-500">*</span></label><input name="jam_selesai" type="time" value="{{ old('jam_selesai') }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            </div>
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">Durasi (menit)</label><input name="durasi_menit" type="number" min="1" value="{{ old('durasi_menit', 120) }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <label class="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" name="is_active" value="1" checked> Aktif</label>
            <button class="w-full rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">Simpan Sesi</button>
        </form>
    </section>
</div>
@endsection
