@extends('layouts.app')

@section('title', 'Data Karyawan')
@section('page_title', 'Data Karyawan')

@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold tracking-tight text-slate-900">Data Karyawan</h1>
    <p class="mt-1 text-sm text-slate-500">Kelola data tata usaha &amp; laboratorium fakultas.</p>
</div>

<div class="grid gap-6 lg:grid-cols-3">
    <section class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
        <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
                <thead>
                    <tr class="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th class="px-3 py-3">ID Penduduk</th>
                        <th class="px-3 py-3">Nama</th>
                        <th class="px-3 py-3">Email / HP</th>
                        <th class="px-3 py-3">Struktur / Lembaga</th>
                        <th class="px-3 py-3 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    @forelse ($items as $item)
                        <tr>
                            <td class="px-3 py-3 font-mono text-xs font-semibold text-brand-700">{{ $item->id_penduduk }}</td>
                            <td class="px-3 py-3 font-medium text-slate-800">{{ $item->nama_penduduk }}</td>
                            <td class="px-3 py-3 text-xs text-slate-500">{{ $item->email ?? '-' }}<br>{{ $item->no_hp ?? '' }}</td>
                            <td class="px-3 py-3 text-xs text-slate-600">{{ $item->struktur ?? '-' }}<br><span class="text-slate-400">{{ $item->lembaga ?? '' }}</span></td>
                            <td class="px-3 py-3 text-right">
                                <div class="flex items-center justify-end gap-1">
                                    <details class="relative">
                                        <summary class="cursor-pointer rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50">Ubah</summary>
                                        <form method="POST" action="{{ route('admin.karyawan.update', $item->id_penduduk) }}" class="absolute right-0 z-10 mt-2 w-72 space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                                            @csrf @method('PUT')
                                            <input name="nama_penduduk" value="{{ $item->nama_penduduk }}" required placeholder="Nama" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            <input name="email" value="{{ $item->email }}" placeholder="Email" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            <input name="no_hp" value="{{ $item->no_hp }}" placeholder="No HP" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            <input name="struktur" value="{{ $item->struktur }}" placeholder="Struktur" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            <input name="lembaga" value="{{ $item->lembaga }}" placeholder="Lembaga" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs">
                                            <button class="w-full rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white">Simpan</button>
                                        </form>
                                    </details>
                                    <form method="POST" action="{{ route('admin.karyawan.destroy', $item->id_penduduk) }}" onsubmit="return confirm('Hapus data karyawan ini?')">
                                        @csrf @method('DELETE')
                                        <button class="rounded-md border border-rose-200 px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50">Hapus</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="5" class="px-3 py-10 text-center text-sm text-slate-500">Belum ada data karyawan.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </section>

    <section class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 class="text-sm font-semibold text-slate-900">Tambah Karyawan</h2>
        <form method="POST" action="{{ route('admin.karyawan.store') }}" class="mt-4 space-y-3">
            @csrf
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">ID Penduduk <span class="text-rose-500">*</span></label><input name="id_penduduk" value="{{ old('id_penduduk') }}" required placeholder="Contoh: admin_ft" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">Nama <span class="text-rose-500">*</span></label><input name="nama_penduduk" value="{{ old('nama_penduduk') }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">Email</label><input name="email" type="email" value="{{ old('email') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">No HP</label><input name="no_hp" value="{{ old('no_hp') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <div class="grid grid-cols-2 gap-2">
                <div><label class="mb-1 block text-xs font-semibold text-slate-700">ID Lembaga</label><input name="id_lembaga" type="number" value="{{ old('id_lembaga') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
                <div><label class="mb-1 block text-xs font-semibold text-slate-700">Lembaga</label><input name="lembaga" value="{{ old('lembaga') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            </div>
            <div class="grid grid-cols-2 gap-2">
                <div><label class="mb-1 block text-xs font-semibold text-slate-700">ID Struktur</label><input name="id_struktur" value="{{ old('id_struktur') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
                <div><label class="mb-1 block text-xs font-semibold text-slate-700">Struktur</label><input name="struktur" value="{{ old('struktur') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            </div>
            <button class="w-full rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">Simpan Karyawan</button>
        </form>
    </section>
</div>
@endsection
