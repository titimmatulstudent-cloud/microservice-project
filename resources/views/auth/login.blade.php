@extends('layouts.guest')

@section('title', 'Login SSO')

@section('content')
<div class="grid min-h-screen lg:grid-cols-12">
    <div class="relative hidden flex-col justify-between overflow-hidden bg-brand-900 p-10 text-white lg:col-span-6 lg:flex xl:p-14">
        <div class="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl"></div>
        <div class="pointer-events-none absolute -bottom-28 -left-20 h-96 w-96 rounded-full bg-sky-400/10 blur-3xl"></div>

        <div class="relative flex items-center gap-4">
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/12 text-lg font-extrabold ring-1 ring-white/20">FT</div>
            <div>
                <p class="text-lg font-bold tracking-wide">SI-LAB FT UNUJA</p>
                <p class="text-xs text-slate-300">Sistem Informasi Peminjaman Laboratorium</p>
            </div>
        </div>

        <div class="relative max-w-lg">
            <span class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-brand-100 ring-1 ring-white/15">
                <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> Terintegrasi SSO UNUJA
            </span>
            <h1 class="mt-6 text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                Kelola jadwal &amp; izin laboratorium Fakultas Teknik dengan teratur.
            </h1>
            <p class="mt-5 text-sm leading-relaxed text-slate-300">
                Satu pintu untuk pengajuan mahasiswa, verifikasi pimpinan, hingga tata naskah surat dan arsip administrasi laboratorium.
            </p>
            <div class="mt-9 grid grid-cols-3 gap-3">
                <div class="rounded-xl bg-white/8 p-4 ring-1 ring-white/10"><p class="text-2xl font-bold">3</p><p class="mt-1 text-xs text-slate-300">Laboratorium Aktif</p></div>
                <div class="rounded-xl bg-white/8 p-4 ring-1 ring-white/10"><p class="text-2xl font-bold">4</p><p class="mt-1 text-xs text-slate-300">Sesi Per Hari</p></div>
                <div class="rounded-xl bg-white/8 p-4 ring-1 ring-white/10"><p class="text-2xl font-bold">2026/27</p><p class="mt-1 text-xs text-slate-300">Tahun Ajaran</p></div>
            </div>
        </div>

        <div class="relative flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
            <span>Universitas Nurul Jadid - Fakultas Teknik</span>
            <span>SI-LAB</span>
        </div>
    </div>

    <div class="flex items-center justify-center bg-slate-50 px-5 py-10 sm:px-10 lg:col-span-6">
        <div class="w-full max-w-md">
            <div class="mb-8 flex items-center gap-3 lg:hidden">
                <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-900 text-sm font-bold text-white">FT</div>
                <div>
                    <p class="text-base font-bold text-slate-900">SI-LAB FT UNUJA</p>
                    <p class="text-xs text-slate-500">Sistem Informasi Laboratorium</p>
                </div>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
                <h2 class="text-2xl font-bold tracking-tight text-slate-900">Masuk dengan SSO</h2>
                <p class="mt-1.5 text-sm text-slate-500">Masukkan NIM mahasiswa atau ID penduduk SSO Anda. Sistem akan mengarahkan otomatis sesuai peran.</p>

                @if (session('success'))
                    <div class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{{ session('success') }}</div>
                @endif
                @if (session('error'))
                    <div class="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{{ session('error') }}</div>
                @endif
                @if ($errors->any())
                    <div class="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                        {{ $errors->first() }}
                    </div>
                @endif

                <form method="POST" action="{{ route('login.submit') }}" class="mt-7 space-y-5">
                    @csrf
                    <div>
                        <label for="identifier" class="mb-1.5 block text-xs font-semibold text-slate-700">NIM Mahasiswa / Identifier SSO <span class="text-rose-500">*</span></label>
                        <div class="relative">
                            <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                                <svg class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                            </span>
                            <input id="identifier" name="identifier" type="text" value="{{ old('identifier') }}" autocomplete="username" required
                                placeholder="Contoh: 2321500008"
                                class="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm font-medium tracking-wide text-slate-900 placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                        </div>
                        <p class="mt-1.5 text-[11px] text-slate-500">Diverifikasi langsung ke data SSO lokal (mahasiswa/karyawan/dosen + mapping role).</p>
                    </div>
                    <button type="submit" class="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-3 focus:ring-brand-500/30">
                        Masuk ke Portal
                    </button>
                </form>

                <div class="my-6 flex items-center gap-3">
                    <span class="h-px flex-1 bg-slate-200"></span>
                    <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Akses Cepat Uji</span>
                    <span class="h-px flex-1 bg-slate-200"></span>
                </div>

                <div class="grid grid-cols-2 gap-2.5">
                    @foreach ($quickLogins as $item)
                        <form method="POST" action="{{ route('login.submit') }}">
                            @csrf
                            <input type="hidden" name="identifier" value="{{ $item['identifier'] }}">
                            <button type="submit" class="group w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/60">
                                <div class="flex items-center justify-between gap-1">
                                    <span class="font-mono text-xs font-bold text-slate-800 group-hover:text-brand-700">{{ $item['label'] }}</span>
                                    <span class="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">{{ $item['role'] }}</span>
                                </div>
                                <p class="mt-1 truncate text-[11px] text-slate-500">{{ $item['name'] }}</p>
                            </button>
                        </form>
                    @endforeach
                </div>
                <p class="mt-4 text-center text-[11px] text-slate-400">Akun contoh mengikuti data referensi <code class="text-slate-500">db_silab_2.sql</code></p>
            </div>
        </div>
    </div>
</div>
@endsection
