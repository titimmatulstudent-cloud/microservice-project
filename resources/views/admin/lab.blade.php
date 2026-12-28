@extends('layouts.app')

@section('title', 'Manajemen Lab')
@section('page_title', 'Manajemen Lab')

@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold tracking-tight text-slate-900">Manajemen Laboratorium</h1>
    <p class="mt-1 text-sm text-slate-500">Kelola data laboratorium fakultas.</p>
</div>

<div class="grid gap-6 lg:grid-cols-3">
    <section class="rounded-xl border border-slate-200/80 bg-white shadow-sm lg:col-span-2">
        <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
                <thead>
                    <tr class="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th class="px-4 py-3">Kode</th>
                        <th class="px-4 py-3">Nama Lab</th>
                        <th class="px-4 py-3">Gedung / Lantai</th>
                        <th class="px-4 py-3">Kapasitas</th>
                        <th class="px-4 py-3">Status</th>
                        <th class="px-4 py-3 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    @forelse ($items as $item)
                        <tr>
                            <td class="px-4 py-3 font-mono text-xs font-semibold text-brand-700">{{ $item->kode_lab }}</td>
                            <td class="px-4 py-3 font-medium text-slate-800">{{ $item->nama_lab }}</td>
                            <td class="px-4 py-3 text-xs text-slate-500">{{ $item->gedung ?? '-' }} / {{ $item->lantai ?? '-' }}</td>
                            <td class="px-4 py-3 text-xs text-slate-600">{{ $item->kapasitas }} orang</td>
                            <td class="px-4 py-3">
                                <span class="rounded-full px-2 py-1 text-[11px] font-semibold {{ $item->is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500' }}">{{ $item->is_active ? 'Aktif' : 'Nonaktif' }}</span>
                            </td>
                            <td class="px-4 py-3 text-right">
                                <div class="flex items-center justify-end gap-1">
                                    <details class="relative">
                                        <summary class="cursor-pointer rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50">Ubah</summary>
                                        <form method="POST" action="{{ route('admin.lab.update', $item->id) }}" class="absolute right-0 z-10 mt-2 w-72 space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                                            @csrf @method('PUT')
                                            <input name="nama_lab" value="{{ $item->nama_lab }}" required placeholder="Nama lab" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            <div class="grid grid-cols-2 gap-2">
                                                <input name="gedung" value="{{ $item->gedung }}" placeholder="Gedung" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                                <input name="lantai" value="{{ $item->lantai }}" placeholder="Lantai" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            </div>
                                            <input name="kapasitas" type="number" min="1" value="{{ $item->kapasitas }}" required placeholder="Kapasitas" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            <label class="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" name="is_active" value="1" @checked($item->is_active)> Aktif</label>
                                            <button class="w-full rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white">Simpan</button>
                                        </form>
                                    </details>
                                    <form method="POST" action="{{ route('admin.lab.destroy', $item->id) }}" onsubmit="return confirm('Hapus laboratorium ini?')">
                                        @csrf @method('DELETE')
                                        <button class="rounded-md border border-rose-200 px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50">Hapus</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="6" class="px-4 py-10 text-center text-sm text-slate-500">Belum ada laboratorium.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </section>

    <section class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 class="text-sm font-semibold text-slate-900">Tambah Laboratorium</h2>
        <form method="POST" action="{{ route('admin.lab.store') }}" class="mt-4 space-y-3">
            @csrf
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">Kode Lab <span class="text-rose-500">*</span></label><input name="kode_lab" value="{{ old('kode_lab') }}" required placeholder="LAB-TI-01" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">Nama Lab <span class="text-rose-500">*</span></label><input name="nama_lab" value="{{ old('nama_lab') }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <div class="grid grid-cols-2 gap-2">
                <div><label class="mb-1 block text-xs font-semibold text-slate-700">Gedung</label><input name="gedung" value="{{ old('gedung') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
                <div><label class="mb-1 block text-xs font-semibold text-slate-700">Lantai</label><input name="lantai" value="{{ old('lantai') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            </div>
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">Kapasitas <span class="text-rose-500">*</span></label><input name="kapasitas" type="number" min="1" value="{{ old('kapasitas') }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <label class="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" name="is_active" value="1" checked> Aktif</label>
            <button class="w-full rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">Simpan Lab</button>
        </form>
    </section>
</div>
@endsection
