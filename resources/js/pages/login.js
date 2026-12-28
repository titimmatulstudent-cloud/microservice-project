import { loginWithSso } from '../api/endpoints.js';
import { navigate } from '../core/router.js';
import { homeRouteForRole, isAuthenticated, setSessionFromSso } from '../core/state.js';
import { esc, swalAlert, swalToast } from '../core/ui.js';
import { QUICK_LOGINS } from '../data/mock.js';

export function renderLogin(container, { query } = {}) {
    if (isAuthenticated()) {
        navigate(homeRouteForRole(), true);
        return null;
    }

    container.innerHTML = `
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
                        <div class="rounded-xl bg-white/8 p-4 ring-1 ring-white/10">
                            <p class="text-2xl font-bold">3</p>
                            <p class="mt-1 text-xs text-slate-300">Laboratorium Aktif</p>
                        </div>
                        <div class="rounded-xl bg-white/8 p-4 ring-1 ring-white/10">
                            <p class="text-2xl font-bold">4</p>
                            <p class="mt-1 text-xs text-slate-300">Sesi Per Hari</p>
                        </div>
                        <div class="rounded-xl bg-white/8 p-4 ring-1 ring-white/10">
                            <p class="text-2xl font-bold">2026/27</p>
                            <p class="mt-1 text-xs text-slate-300">Tahun Ajaran</p>
                        </div>
                    </div>
                </div>

                <div class="relative flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
                    <span>Universitas Nujah Al-Islam • Fakultas Teknik</span>
                    <span>20261 / 20262</span>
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
                        <p class="mt-1.5 text-sm text-slate-500">
                            Masukkan NIM mahasiswa atau ID penduduk SSO Anda. Sistem akan mengarahkan otomatis sesuai peran.
                        </p>

                        <form id="silab-login-form" class="mt-7 space-y-5" novalidate>
                            <div>
                                <label for="login-nim" class="mb-1.5 block text-xs font-semibold text-slate-700">
                                    NIM Mahasiswa / Identifier SSO <span class="text-rose-500">*</span>
                                </label>
                                <div class="relative">
                                    <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                                        <svg class="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                                    </span>
                                    <input id="login-nim" name="nim" type="text" autocomplete="username" required
                                        placeholder="Contoh: 2321500008"
                                        class="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm font-medium tracking-wide text-slate-900 placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/15">
                                </div>
                                <p class="mt-1.5 text-[11px] text-slate-500">
                                    Diverifikasi ke <code class="rounded bg-slate-100 px-1 py-0.5 text-[10px]">POST /api/v1/auth/login</code> (identifier SSO, tanpa kata sandi lokal).
                                </p>
                            </div>

                            <button id="login-submit" type="submit"
                                class="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-3 focus:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-70">
                                <span id="login-spinner" class="hidden h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
                                <span id="login-btn-text">Masuk ke Portal</span>
                            </button>
                        </form>

                        <div class="my-6 flex items-center gap-3">
                            <span class="h-px flex-1 bg-slate-200"></span>
                            <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Akses Cepat Uji UI</span>
                            <span class="h-px flex-1 bg-slate-200"></span>
                        </div>

                        <div class="grid grid-cols-2 gap-2.5">
                            ${QUICK_LOGINS.map((item) => `
                                <button type="button" data-quick-login="${esc(item.identifier)}"
                                    class="group rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/60">
                                    <div class="flex items-center justify-between gap-1">
                                        <span class="font-mono text-xs font-bold text-slate-800 group-hover:text-brand-700">${esc(item.label)}</span>
                                        <span class="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">${esc(item.role)}</span>
                                    </div>
                                    <p class="mt-1 truncate text-[11px] text-slate-500">${esc(item.name)}</p>
                                </button>
                            `).join('')}
                        </div>
                        <p class="mt-4 text-center text-[11px] text-slate-400">
                            Akun contoh bersumber dari <code class="text-slate-500">db_silab_2.sql</code>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    `;

    const form = container.querySelector('#silab-login-form');
    const input = container.querySelector('#login-nim');
    const submitBtn = container.querySelector('#login-submit');
    const spinner = container.querySelector('#login-spinner');
    const btnText = container.querySelector('#login-btn-text');

    const setLoading = (loading) => {
        submitBtn.disabled = loading;
        spinner.classList.toggle('hidden', !loading);
        btnText.textContent = loading ? 'Memverifikasi SSO…' : 'Masuk ke Portal';
        input.disabled = loading;
    };

    const performLogin = async (identifier) => {
        const nim = String(identifier || '').trim();
        if (!nim) {
            await swalAlert({ icon: 'warning', title: 'NIM wajib diisi', text: 'Masukkan NIM mahasiswa atau identifier SSO terlebih dahulu.', confirmButtonText: 'OK' });
            input.focus();
            return;
        }
        input.value = nim;
        setLoading(true);
        try {
            const payload = await loginWithSso(nim);
            const session = setSessionFromSso(payload, payload.source);
            if (payload.source === 'mock') {
                swalToast('Mode contoh (db_silab_2.sql) — backend tidak merespons', 'info', 3200);
            } else {
                swalToast(`Selamat datang, ${session.name}`, 'success');
            }
            await swalAlert({
                icon: 'success',
                title: 'Login SSO Berhasil',
                text: `${session.name} • Masuk sebagai ${session.role.toUpperCase()}`,
                timer: 1100,
                showConfirmButton: false,
            });
            navigate(homeRouteForRole(session.role), true);
        } catch (error) {
            let title = 'Login Gagal';
            if (error.status === 401 || error.status === 404) {
                title = 'Identifier Tidak Ditemukan';
            } else if (error.status === 403) {
                title = 'Akun SSO Nonaktif';
            } else if (error.status === 0) {
                title = 'Server Tidak Tersedia';
            }
            await swalAlert({ icon: 'error', title, text: error.message, confirmButtonText: 'Coba Lagi' });
            input.focus();
        } finally {
            setLoading(false);
        }
    };

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        performLogin(input.value);
    });

    container.querySelectorAll('[data-quick-login]').forEach((btn) => {
        btn.addEventListener('click', () => performLogin(btn.dataset.quickLogin));
    });

    if (query?.get('idle') === '1') {
        // handled by appShell onLock alert before navigation
    }

    return null;
}
