@extends('layouts.app')

@section('title', 'Jadwal Lab')
@section('page_title', 'Jadwal Lab')

@section('content')
<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Jadwal Ketersediaan Lab</h1>
        <p class="mt-1 text-sm text-slate-500">Pilih slot kosong untuk mengajukan peminjaman laboratorium.</p>
    </div>
    <form method="GET" action="{{ route('mahasiswa.jadwal') }}" class="flex items-center gap-2">
        <label class="text-xs font-semibold text-slate-600">Tanggal</label>
        <input type="date" name="tanggal" value="{{ $tanggal }}" class="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
        <button class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">Tampilkan</button>
    </form>
</div>

<div class="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
    <div class="border-b border-slate-100 px-5 py-4">
        <h2 class="text-sm font-semibold text-slate-900">Slot {{ \Illuminate\Support\Carbon::parse($tanggal)->translatedFormat('l, d F Y') }}</h2>
        <p class="mt-0.5 text-xs text-slate-500">Hijau = tersedia, abu = sudah diajukan/disetujui.</p>
    </div>
    <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
            <thead>
                <tr class="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th class="px-4 py-3">Sesi / Jam</th>
                    @foreach ($labs as $lab)
                        <th class="px-4 py-3">{{ $lab->kode_lab }}<div class="font-normal normal-case text-slate-400">{{ $lab->nama_lab }}</div></th>
                    @endforeach
                </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
                @forelse ($sesi as $s)
                    <tr>
                        <td class="px-4 py-3 align-top">
                            <p class="font-semibold text-slate-800">{{ $s->nama_sesi }}</p>
                            <p class="text-xs text-slate-500">{{ \Illuminate\Support\Str::of($s->jam_mulai)->substr(0,5) }} - {{ \Illuminate\Support\Str::of($s->jam_selesai)->substr(0,5) }} WIB</p>
                        </td>
                        @foreach ($labs as $lab)
                            @php $key = $lab->id.'-'.$s->id; $p = $booked[$key] ?? null; @endphp
                            <td class="px-4 py-3 align-top">
                                @if ($p)
                                    <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                                        <p class="text-xs font-semibold text-slate-600">Terisi</p>
                                        <p class="mt-0.5 text-[11px] text-slate-500">{{ $p->nim }} &middot; {{ str_replace('_', ' ', $p->status) }}</p>
                                    </div>
                                @else
                                    <a href="{{ route('mahasiswa.pengajuan', ['laboratorium_id' => $lab->id, 'sesi_jadwal_id' => $s->id, 'tanggal_pinjam' => $tanggal]) }}"
                                       class="block rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 transition hover:bg-emerald-100">
                                        <p class="text-xs font-semibold text-emerald-700">Tersedia</p>
                                        <p class="mt-0.5 text-[11px] text-emerald-600">Klik untuk ajukan</p>
                                    </a>
                                @endif
                            </td>
                        @endforeach
                    </tr>
                @empty
                    <tr><td colspan="{{ $labs->count() + 1 }}" class="px-4 py-10 text-center text-sm text-slate-500">Belum ada sesi aktif.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
