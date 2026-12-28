<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'SI-LAB FT UNUJA') - SI-LAB FT UNUJA</title>
    @vite(['resources/css/app.css'])
</head>
<body class="antialiased text-slate-800">
@php
    $sso = $ssoUser ?? [];
    $role = $sso['role'] ?? 'mahasiswa';
    $name = $sso['name'] ?? 'Pengguna';
    $subtitle = $sso['subtitle'] ?? 'SSO UNUJA';
    $identifier = $sso['identifier'] ?? '-';
    $initials = collect(explode(' ', trim($name)))->filter()->take(2)->map(fn ($p) => mb_strtoupper(mb_substr($p, 0, 1)))->implode('');
    $nav = [
        'mahasiswa' => [
            ['label' => 'MENU MAHASISWA', 'items' => [
                ['route' => 'mahasiswa.dashboard', 'title' => 'Beranda', 'icon' => 'home'],
                ['route' => 'mahasiswa.jadwal', 'title' => 'Jadwal Lab', 'icon' => 'calendar'],
                ['route' => 'mahasiswa.pengajuan', 'title' => 'Ajukan Lab', 'icon' => 'file-plus'],
                ['route' => 'mahasiswa.tracking', 'title' => 'Tracking Status', 'icon' => 'route'],
                ['route' => 'mahasiswa.riwayat', 'title' => 'Riwayat & Surat', 'icon' => 'archive'],
            ]],
        ],
        'pimpinan' => [
            ['label' => 'MENU PIMPINAN', 'items' => [
                ['route' => 'pimpinan.dashboard', 'title' => 'Beranda', 'icon' => 'home'],
                ['route' => 'pimpinan.verifikasi', 'title' => 'Verifikasi Pengajuan', 'icon' => 'clipboard'],
                ['route' => 'pimpinan.riwayat', 'title' => 'Riwayat Disposisi', 'icon' => 'archive'],
            ]],
        ],
        'admin' => [
            ['label' => 'MENU ADMIN TU / LAB', 'items' => [
                ['route' => 'admin.dashboard', 'title' => 'Beranda', 'icon' => 'home'],
                ['route' => 'admin.karyawan', 'title' => 'Data Karyawan', 'icon' => 'users'],
                ['route' => 'admin.lab', 'title' => 'Manajemen Lab', 'icon' => 'building'],
                ['route' => 'admin.sesi', 'title' => 'Pengaturan Sesi', 'icon' => 'clock'],
            ]],
            ['label' => 'TATA NASKAH & ARSIP', 'items' => [
                ['route' => 'admin.tata-naskah', 'title' => 'Tata Naskah', 'icon' => 'stamp'],
                ['route' => 'admin.arsip', 'title' => 'Arsip Surat', 'icon' => 'document'],
                ['route' => 'admin.audit', 'title' => 'Audit & Log', 'icon' => 'shield'],
            ]],
        ],
    ][$role] ?? [];
    $roleLabels = ['mahasiswa' => 'Mahasiswa', 'pimpinan' => 'Pimpinan', 'admin' => 'Admin TU / Lab'];
    $icons = [
        'home' => '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
        'calendar' => '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
        'file-plus' => '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M12 11v6M9 14h6"/>',
        'route' => '<circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h5a4 4 0 000-8h-4a4 4 0 010-8h5"/>',
        'archive' => '<rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v11h16V9M10 13h4"/>',
        'users' => '<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 7 0 0114 0v2"/><path d="M17 5.1a4 4 0 010 7.8M19 21v-2a5 5 0 00-2-4"/>',
        'building' => '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
        'clock' => '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        'document' => '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
        'stamp' => '<path d="M5 21h14M7 17h10v-2a5 5 0 00-10 0zM12 10V7M8 7h8"/>',
        'clipboard' => '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4"/>',
        'shield' => '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/>',
    ];
@endphp

<div class="flex min-h-screen bg-slate-100">
    <aside id="silab-sidebar" class="fixed inset-y-0 left-0 z-40 flex w-64 -translate-x-full flex-col bg-brand-900 text-white transition-transform duration-200 lg:translate-x-0">
        <div class="flex items-center gap-3 border-b border-white/10 px-5 py-5">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-lg font-bold ring-1 ring-white/20">FT</div>
            <div>
                <p class="text-sm font-bold tracking-wide">SI-LAB FT UNUJA</p>
                <p class="text-[11px] text-slate-300">Sistem Informasi Laboratorium</p>
            </div>
        </div>
        <nav class="flex-1 overflow-y-auto pb-6">
            @foreach ($nav as $group)
                <div class="px-3 pt-5">
                    <p class="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400/80">{{ $group['label'] }}</p>
                    <div class="mt-2 space-y-1">
                        @foreach ($group['items'] as $item)
                            @php $active = request()->routeIs($item['route']); @endphp
                            <a href="{{ route($item['route']) }}"
                               class="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition {{ $active ? 'bg-brand-600 text-white shadow-sm shadow-brand-900/30' : 'text-slate-300 hover:bg-white/8 hover:text-white' }}">
                                <span class="{{ $active ? 'text-white' : 'text-slate-400 group-hover:text-white' }}">
                                    <svg class="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{!! $icons[$item['icon']] ?? '' !!}</svg>
                                </span>
                                <span>{{ $item['title'] }}</span>
                            </a>
                        @endforeach
                    </div>
                </div>
            @endforeach
        </nav>
        <div class="border-t border-white/10 p-4">
            <div class="flex items-center gap-3 rounded-xl bg-white/7 p-3">
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold">{{ $initials }}</div>
                <div class="min-w-0 flex-1">
                    <p class="truncate text-xs font-semibold">{{ $name }}</p>
                    <p class="truncate text-[11px] text-slate-300">{{ $identifier }}</p>
                </div>
            </div>
            <p class="mt-3 text-center text-[10px] text-slate-400">&copy; 2026 FT UNUJA - SI-LAB</p>
        </div>
    </aside>

    <div id="silab-backdrop" class="fixed inset-0 z-30 hidden bg-slate-900/50 lg:hidden"></div>

    <div class="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header class="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
            <div class="flex items-center gap-3">
                <button id="silab-menu-btn" type="button" class="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Buka menu">
                    <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M3 12h18M3 18h18"/></svg>
                </button>
                <div>
                    <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{{ $roleLabels[$role] ?? $role }}</p>
                    <p class="text-sm font-bold text-slate-900">@yield('page_title', 'SI-LAB')</p>
                </div>
            </div>
            <div class="flex items-center gap-2 sm:gap-3">
                <div class="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
                    <div class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">{{ $initials }}</div>
                    <div class="max-w-[180px] leading-tight">
                        <p class="truncate text-xs font-semibold text-slate-800">{{ $name }}</p>
                        <p class="truncate text-[10px] text-slate-500">{{ $subtitle }}</p>
                    </div>
                </div>
                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button type="submit" class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700">
                        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
                        <span class="hidden sm:inline">Keluar</span>
                    </button>
                </form>
            </div>
        </header>

        <main class="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            @if (session('success'))
                <div class="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{{ session('success') }}</div>
            @endif
            @if (session('error'))
                <div class="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{{ session('error') }}</div>
            @endif
            @if ($errors->any())
                <div class="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                    <p class="font-semibold">Periksa kembali input Anda:</p>
                    <ul class="mt-1 list-inside list-disc">
                        @foreach ($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                </div>
            @endif
            @yield('content')
        </main>
    </div>
</div>

<script>
(function () {
    const sidebar = document.getElementById('silab-sidebar');
    const backdrop = document.getElementById('silab-backdrop');
    const btn = document.getElementById('silab-menu-btn');
    if (!sidebar || !backdrop || !btn) return;
    const toggle = (open) => { sidebar.classList.toggle('-translate-x-full', !open); backdrop.classList.toggle('hidden', !open); };
    btn.addEventListener('click', () => toggle(sidebar.classList.contains('-translate-x-full')));
    backdrop.addEventListener('click', () => toggle(false));
})();
</script>
@stack('scripts')
</body>
</html>
