import { navigate } from '../core/router.js';
import {
    formatRemaining,
    getSession,
    getTerm,
    logout,
    setTerm,
    startIdleWatcher,
    stopIdleWatcher,
} from '../core/state.js';
import { esc, registerCleanup, swalAlert, swalConfirm, swalToast } from '../core/ui.js';
import { mockTahunAjarans } from '../data/mock.js';

const ICONS = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    filePlus: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M12 11v6M9 14h6"/>',
    route: '<circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h5a4 4 0 000-8h-4a4 4 0 010-8h5"/>',
    archive: '<rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v11h16V9M10 13h4"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 7 0 0114 0v2"/><path d="M17 5.1a4 4 0 010 7.8M19 21v-2a5 5 0 00-2-4"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    document: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    stamp: '<path d="M5 21h14M7 17h10v-2a5 5 0 00-10 0zM12 10V7M8 7h8"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4"/>',
    shield: '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/>',
    logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
};

export function icon(name, cls = 'h-5 w-5') {
    return `<svg class="${cls}" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.home}</svg>`;
}

export const NAV_GROUPS = {
    mahasiswa: [
        {
            label: 'MENU MAHASISWA',
            items: [
                { path: '/mahasiswa/beranda', title: 'Beranda', icon: 'home' },
                { path: '/mahasiswa/jadwal', title: 'Jadwal Lab', icon: 'calendar' },
                { path: '/mahasiswa/pengajuan', title: 'Ajukan Lab', icon: 'filePlus' },
                { path: '/mahasiswa/tracking', title: 'Tracking Status', icon: 'route' },
                { path: '/mahasiswa/riwayat', title: 'Riwayat & Surat', icon: 'archive' },
            ],
        },
    ],
    pimpinan: [
        {
            label: 'MENU PIMPINAN',
            items: [
                { path: '/pimpinan/beranda', title: 'Beranda', icon: 'home' },
                { path: '/pimpinan/verifikasi', title: 'Verifikasi Pengajuan', icon: 'clipboard' },
                { path: '/pimpinan/riwayat', title: 'Riwayat Disposisi', icon: 'archive' },
            ],
        },
    ],
    admin: [
        {
            label: 'MENU ADMIN TU / LAB',
            items: [
                { path: '/admin/beranda', title: 'Beranda', icon: 'home' },
                { path: '/admin/karyawan', title: 'Data Karyawan', icon: 'users' },
                { path: '/admin/lab', title: 'Manajemen Lab', icon: 'building' },
                { path: '/admin/sesi', title: 'Pengaturan Sesi', icon: 'clock' },
            ],
        },
        {
            label: 'TATA NASKAH & ARSIP',
            items: [
                { path: '/admin/tata-naskah', title: 'Tata Naskah', icon: 'stamp' },
                { path: '/admin/arsip', title: 'Arsip Surat', icon: 'document' },
                { path: '/admin/audit', title: 'Audit & Log', icon: 'shield' },
            ],
        },
    ],
};

const ROLE_LABELS = {
    mahasiswa: 'Mahasiswa',
    pimpinan: 'Pimpinan',
    admin: 'Admin TU / Lab',
};

function initials(name) {
    return String(name || 'U')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');
}

export function renderAppShell(container, { path, route }) {
    const session = getSession();
    const groups = NAV_GROUPS[session.role] || [];
    const activeTerm = getTerm();
    const termOptions = mockTahunAjarans.map((term) => ({
        ...term,
        selected: term.id_smt === activeTerm,
    }));

    const navHtml = groups.map((group) => `
        <div class="px-3 pt-5">
            <p class="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400/80">${esc(group.label)}</p>
            <div class="mt-2 space-y-1">
                ${group.items.map((item) => {
                    const active = path === item.path;
                    return `
                        <a href="#${item.path}" data-nav="${item.path}"
                           class="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active
                               ? 'bg-brand-600 text-white shadow-sm shadow-brand-900/30'
                               : 'text-slate-300 hover:bg-white/8 hover:text-white'}">
                            <span class="${active ? 'text-white' : 'text-slate-400 group-hover:text-white'}">${icon(item.icon, 'h-[18px] w-[18px]')}</span>
                            <span>${esc(item.title)}</span>
                        </a>`;
                }).join('')}
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="flex min-h-screen bg-slate-100">
            <aside id="silab-sidebar" class="fixed inset-y-0 left-0 z-40 flex w-64 -translate-x-full flex-col bg-brand-900 text-white transition-transform duration-200 lg:translate-x-0">
                <div class="flex items-center gap-3 border-b border-white/10 px-5 py-5">
                    <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-lg font-bold ring-1 ring-white/20">FT</div>
                    <div>
                        <p class="text-sm font-bold tracking-wide">SI-LAB FT UNUJA</p>
                        <p class="text-[11px] text-slate-300">Sistem Informasi Laboratorium</p>
                    </div>
                </div>
                <nav class="flex-1 overflow-y-auto pb-6">${navHtml}</nav>
                <div class="border-t border-white/10 p-4">
                    <div class="flex items-center gap-3 rounded-xl bg-white/7 p-3">
                        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold">${esc(initials(session.name))}</div>
                        <div class="min-w-0 flex-1">
                            <p class="truncate text-xs font-semibold">${esc(session.name)}</p>
                            <p class="truncate text-[11px] text-slate-300">${esc(session.identifier)}</p>
                        </div>
                    </div>
                    <p class="mt-3 text-center text-[10px] text-slate-400">© 2026 FT UNUJA • SI-LAB</p>
                </div>
            </aside>

            <div id="silab-backdrop" class="fixed inset-0 z-30 hidden bg-slate-900/50 lg:hidden"></div>

            <div class="flex min-w-0 flex-1 flex-col lg:pl-64">
                <header class="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
                    <div class="flex items-center gap-3">
                        <button id="silab-menu-btn" type="button" class="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Buka menu">${icon('menu')}</button>
                        <div>
                            <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">${esc(ROLE_LABELS[session.role] || session.role)}</p>
                            <p class="text-sm font-bold text-slate-900">${esc(route?.title || 'SI-LAB')}</p>
                        </div>
                    </div>

                    <div class="flex items-center gap-2 sm:gap-3">
                        <div class="hidden items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600 md:flex" title="Sesi otomatis terkunci setelah 15 menit tidak aktif">
                            ${icon('lock', 'h-3.5 w-3.5 text-slate-400')}
                            <span>Kunci:</span>
                            <span id="silab-idle-countdown" class="font-semibold tabular-nums text-slate-800">15:00</span>
                        </div>

                        <label class="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700">
                            <span class="hidden sm:inline text-slate-500">T.A.</span>
                            <select id="silab-term" class="bg-transparent font-semibold text-brand-700 focus:outline-none">
                                ${termOptions.map((term) => `<option value="${esc(term.id_smt)}" ${term.selected ? 'selected' : ''}>${esc(term.id_smt)} · ${esc(term.nm_smt)}</option>`).join('')}
                            </select>
                        </label>

                        <div class="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
                            <div class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">${esc(initials(session.name))}</div>
                            <div class="max-w-[150px] leading-tight">
                                <p class="truncate text-xs font-semibold text-slate-800">${esc(session.name)}</p>
                                <p class="truncate text-[10px] text-slate-500">${esc(session.subtitle)}</p>
                            </div>
                        </div>

                        <button id="silab-logout" type="button" class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700">
                            ${icon('logout', 'h-4 w-4')}
                            <span class="hidden sm:inline">Keluar</span>
                        </button>
                    </div>
                </header>

                <main id="silab-page" class="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8"></main>
            </div>
        </div>
    `;

    const sidebar = container.querySelector('#silab-sidebar');
    const backdrop = container.querySelector('#silab-backdrop');
    const toggleSidebar = (open) => {
        sidebar.classList.toggle('-translate-x-full', !open);
        backdrop.classList.toggle('hidden', !open);
    };
    container.querySelector('#silab-menu-btn').addEventListener('click', () => toggleSidebar(sidebar.classList.contains('-translate-x-full')));
    backdrop.addEventListener('click', () => toggleSidebar(false));
    sidebar.querySelectorAll('[data-nav]').forEach((link) => {
        link.addEventListener('click', () => toggleSidebar(false));
    });
    registerCleanup(() => toggleSidebar(false));

    const termSelect = container.querySelector('#silab-term');
    termSelect.addEventListener('change', () => {
        setTerm(termSelect.value);
        swalToast(`Tahun ajaran diatur ke ${termSelect.value}`, 'info');
    });

    container.querySelector('#silab-logout').addEventListener('click', async () => {
        const ok = await swalConfirm({ title: 'Keluar dari SI-LAB?', text: 'Sesi SSO Anda akan diakhiri.', confirmButtonText: 'Ya, keluar', icon: 'question' });
        if (ok) {
            logout();
            navigate('/login');
        }
    });

    const countdownEl = container.querySelector('#silab-idle-countdown');
    let warned = false;
    startIdleWatcher({
        onWarning: (isWarning, remaining) => {
            if (countdownEl && remaining !== undefined) {
                countdownEl.textContent = formatRemaining(remaining);
            }
            if (isWarning && !warned) {
                warned = true;
                swalToast('Sesi akan dikunci dalam 2 menit', 'warning', 3500);
            } else if (!isWarning) {
                warned = false;
            }
        },
        onLock: () => {
            logout();
            navigate('/login?idle=1', true);
            swalAlert({
                icon: 'info',
                title: 'Sesi Dikunci',
                text: 'Sesi Anda terkunci otomatis karena tidak ada aktivitas selama 15 menit. Silakan masuk kembali dengan NIM/ID SSO.',
            });
        },
    });
    registerCleanup(() => stopIdleWatcher());

    const pageEl = container.querySelector('#silab-page');
    return route.render(pageEl, { path, route }) || null;
}
