const API_BASE = '/api/v1';
const IDENTIFIER_KEY = 'silab.sso.identifier';
const SESSION_KEY = 'silab.session';
const ACADEMIC_KEY = 'silab.tahun_ajaran';

export class ApiError extends Error {
    constructor(message, status = 0, errors = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

export function getIdentifier() {
    return localStorage.getItem(IDENTIFIER_KEY) || '';
}

export function setIdentifier(identifier) {
    localStorage.setItem(IDENTIFIER_KEY, identifier);
}

export function clearIdentifier() {
    localStorage.removeItem(IDENTIFIER_KEY);
}

export function loadStoredSession() {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function saveStoredSession(session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearStoredSession() {
    localStorage.removeItem(SESSION_KEY);
    clearIdentifier();
}

export function getAcademicTerm() {
    return localStorage.getItem(ACADEMIC_KEY) || '20261';
}

export function setAcademicTerm(term) {
    localStorage.setItem(ACADEMIC_KEY, term);
}

export function formatValidationErrors(errors) {
    if (!errors || typeof errors !== 'object') {
        return '';
    }
    return Object.entries(errors)
        .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
        .join('\n');
}

export async function apiRequest(path, options = {}) {
    const { method = 'GET', body, query = {}, auth = true, signal } = options;
    const url = new URL(API_BASE + path, window.location.origin);

    Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            url.searchParams.set(key, String(value));
        }
    });

    const headers = { Accept: 'application/json' };
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    const identifier = getIdentifier();
    if (auth && identifier) {
        headers['Authorization'] = `Bearer ${identifier}`;
        headers['X-SSO-Identifier'] = identifier;
    }

    let response;
    try {
        response = await fetch(url.toString(), {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal,
        });
    } catch (error) {
        if (error.name === 'AbortError') {
            throw error;
        }
        throw new ApiError('Tidak dapat terhubung ke server API. Periksa koneksi atau server backend.', 0);
    }

    let payload = null;
    try {
        payload = await response.json();
    } catch {
        payload = null;
    }

    if (!response.ok || payload?.success === false) {
        const detail = formatValidationErrors(payload?.errors);
        const message = detail
            ? `${payload?.message || 'Validasi gagal'}\n${detail}`
            : payload?.message || `Permintaan gagal (HTTP ${response.status})`;
        throw new ApiError(message, response.status, payload?.errors || null);
    }

    return payload;
}
