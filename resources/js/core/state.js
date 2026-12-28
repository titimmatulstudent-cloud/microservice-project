import {
    clearStoredSession,
    getAcademicTerm,
    loadStoredSession,
    saveStoredSession,
    setAcademicTerm,
    setIdentifier,
} from '../api/client.js';

const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const IDLE_WARN_MS = 2 * 60 * 1000;

let session = loadStoredSession();
let idleTimer = null;
let lastActivityAt = Date.now();
let onIdleWarning = null;
let onIdleLock = null;

export function resolveRole(payload) {
    const mapping = payload?.role_mapping;
    const tipe = Array.isArray(payload?.tipe) ? payload.tipe : [];
    const profile = payload?.profile || {};

    if (mapping?.role === 'admin' || profile.karyawan) {
        return 'admin';
    }
    if (mapping?.role === 'pimpinan' || profile.dosen) {
        return 'pimpinan';
    }
    if (tipe.includes('mahasiswa') || profile.mahasiswa) {
        return 'mahasiswa';
    }
    if (tipe.includes('karyawan')) {
        return 'admin';
    }
    return null;
}

export function getDisplayName(payload) {
    const profile = payload?.profile || {};
    if (profile.mahasiswa?.nama) {
        return profile.mahasiswa.nama;
    }
    if (profile.dosen?.nama_penduduk) {
        return profile.dosen.nama_penduduk;
    }
    if (profile.karyawan?.nama_penduduk) {
        return profile.karyawan.nama_penduduk;
    }
    return payload?.identifier || 'Pengguna SSO';
}

export function getDisplaySubtitle(payload) {
    const profile = payload?.profile || {};
    if (profile.mahasiswa) {
        return [profile.mahasiswa.prodi, `Semester ${profile.mahasiswa.semester ?? '-'}`].filter(Boolean).join(' • ');
    }
    if (profile.dosen) {
        return profile.dosen.jabatan_pimpinan || profile.dosen.prodi || 'Pimpinan Fakultas';
    }
    if (profile.karyawan) {
        return profile.karyawan.struktur || profile.karyawan.lembaga || 'Tata Usaha / Laboratorium';
    }
    return payload?.role_mapping?.role || 'SSO UNUJA';
}

export function getSession() {
    return session;
}

export function isAuthenticated() {
    return Boolean(session?.identifier && session?.role);
}

export function hasAccess(allowedRoles) {
    if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
        return true;
    }
    return Boolean(session && allowedRoles.includes(session.role));
}

export function homeRouteForRole(role) {
    const routes = {
        mahasiswa: '/mahasiswa/beranda',
        pimpinan: '/pimpinan/beranda',
        admin: '/admin/beranda',
    };
    return routes[role] || '/login';
}

export function setSessionFromSso(payload, source = 'api') {
    const role = resolveRole(payload);
    if (!role) {
        throw new Error('Role pengguna tidak dapat ditentukan dari data SSO.');
    }
    session = {
        identifier: payload.identifier,
        role,
        roles: payload.tipe || [],
        tipe: payload.tipe || [],
        role_mapping: payload.role_mapping || null,
        profile: payload.profile || null,
        name: getDisplayName(payload),
        subtitle: getDisplaySubtitle(payload),
        source,
        loginAt: new Date().toISOString(),
        lastActivityAt: Date.now(),
    };
    setIdentifier(payload.identifier);
    saveStoredSession(session);
    return session;
}

export function logout() {
    stopIdleWatcher();
    session = null;
    clearStoredSession();
}

export function getTerm() {
    return getAcademicTerm();
}

export function setTerm(term) {
    setAcademicTerm(term);
}

export function startIdleWatcher(callbacks = {}) {
    stopIdleWatcher();
    onIdleWarning = callbacks.onWarning || null;
    onIdleLock = callbacks.onLock || null;
    lastActivityAt = Date.now();

    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    const touch = () => {
        lastActivityAt = Date.now();
        if (typeof onIdleWarning === 'function') {
            onIdleWarning(false);
        }
    };
    events.forEach((event) => window.addEventListener(event, touch, { passive: true }));

    idleTimer = window.setInterval(() => {
        const elapsed = Date.now() - lastActivityAt;
        const remaining = Math.max(0, IDLE_TIMEOUT_MS - elapsed);
        if (typeof onIdleWarning === 'function') {
            onIdleWarning(remaining <= IDLE_WARN_MS, remaining);
        }
        if (remaining <= 0) {
            stopIdleWatcher();
            if (typeof onIdleLock === 'function') {
                onIdleLock();
            }
        }
    }, 1000);

    callbacks.onTick?.(IDLE_TIMEOUT_MS);
    window.__silabIdleCleanup = () => {
        events.forEach((event) => window.removeEventListener(event, touch));
        window.__silabIdleCleanup = null;
    };
}

export function stopIdleWatcher() {
    if (idleTimer) {
        window.clearInterval(idleTimer);
        idleTimer = null;
    }
    if (typeof window.__silabIdleCleanup === 'function') {
        window.__silabIdleCleanup();
    }
    onIdleWarning = null;
    onIdleLock = null;
}

export function formatRemaining(ms) {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
