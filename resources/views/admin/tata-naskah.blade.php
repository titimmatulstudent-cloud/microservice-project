@extends('layouts.app')

@section('title', 'Tata Naskah')
@section('page_title', 'Tata Naskah')

@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold tracking-tight text-slate-900">Konfigurasi Tata Naskah Surat</h1>
    <p class="mt-1 text-sm text-slate-500">Format penomoran surat izin, kop, dan stempel fakultas.</p>
</div>

<div class="grid gap-6 lg:grid-cols-3">
    <section class="space-y-4 lg:col-span-2">
        @forelse ($items as $item)
            <div class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 class="text-sm font-semibold text-slate-900">Konfigurasi #{{ $item->id }}
                            @if ($item->is_active)
                                <span class="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">Aktif</span>
                            @else
                                <span class="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">Nonaktif</span>
                            @endif
                        </h2>
                        <p class="mt-0.5 text-xs text-slate-500">{{ $item->lembaga->lembaga ?? ('Lembaga #'.$item->id_lembaga) }} &middot; Updated by {{ $item->updated_by ?? '-' }}</p>
                    </div>
                    <div class="font-mono text-xs text-brand-700">{{ $item->format_nomor }}</div>
                </div>
                <form method="POST" action="{{ route('admin.tata-naskah.update', $item->id) }}" class="mt-4 grid gap-3 sm:grid-cols-2">
                    @csrf @method('PUT')
                    <div class="sm:col-span-2"><label class="mb-1 block text-xs font-semibold text-slate-700">Format Nomor</label><input name="format_nomor" value="{{ $item->format_nomor }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
                    <div><label class="mb-1 block text-xs font-semibold text-slate-700">Nomor Urut Terakhir</label><input name="nomor_urut_terakhir" type="number" min="0" value="{{ $item->nomor_urut_terakhir }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
                    <div><label class="mb-1 block text-xs font-semibold text-slate-700">Tahun Aktif</label><input name="tahun_aktif" type="number" min="2000" max="2100" value="{{ $item->tahun_aktif }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
                    <div><label class="mb-1 block text-xs font-semibold text-slate-700">Kop Header Path</label><input name="kop_header_path" value="{{ $item->kop_header_path }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
                    <div><label class="mb-1 block text-xs font-semibold text-slate-700">Stempel Path</label><input name="stempel_path" value="{{ $item->stempel_path }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
                    <div class="flex items-center justify-between sm:col-span-2">
                        <label class="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" name="is_active" value="1" @checked($item->is_active)> Aktif</label>
                        <button class="rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">Simpan Perubahan</button>
                    </div>
                </form>
            </div>
        @empty
            <div class="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm">Belum ada konfigurasi tata naskah.</div>
        @endforelse
    </section>

    <section class="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 class="text-sm font-semibold text-slate-900">Tambah Konfigurasi</h2>
        <form method="POST" action="{{ route('admin.tata-naskah.store') }}" class="mt-4 space-y-3">
            @csrf
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">ID Lembaga <span class="text-rose-500">*</span></label><input name="id_lembaga" type="number" value="{{ old('id_lembaga', 5) }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">Format Nomor <span class="text-rose-500">*</span></label><input name="format_nomor" value="{{ old('format_nomor', '{nomor}/UNUJA-FT/LAB/{bln_romawi}/{tahun}') }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <div class="grid grid-cols-2 gap-2">
                <div><label class="mb-1 block text-xs font-semibold text-slate-700">Urut Terakhir</label><input name="nomor_urut_terakhir" type="number" min="0" value="{{ old('nomor_urut_terakhir', 0) }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
                <div><label class="mb-1 block text-xs font-semibold text-slate-700">Tahun Aktif</label><input name="tahun_aktif" type="number" min="2000" max="2100" value="{{ old('tahun_aktif', date('Y')) }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            </div>
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">Kop Header Path</label><input name="kop_header_path" value="{{ old('kop_header_path') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <div><label class="mb-1 block text-xs font-semibold text-slate-700">Stempel Path</label><input name="stempel_path" value="{{ old('stempel_path') }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"></div>
            <label class="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" name="is_active" value="1" checked> Aktif</label>
            <button class="w-full rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700">Simpan</button>
        </form>
    </section>
</div>
@endsection
