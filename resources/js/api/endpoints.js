import { apiRequest } from './client.js';
import { mockCollections, mockResolveSso } from '../data/mock.js';

export function unwrapList(payload) {
    if (!payload) {
        return [];
    }
    if (Array.isArray(payload.data)) {
        return payload.data;
    }
    if (Array.isArray(payload)) {
        return payload;
    }
    return [];
}

export const api = {
    login(identifier, metodeLogin = 'sso') {
        return apiRequest('/auth/login', {
            method: 'POST',
            body: { identifier, metode_login: metodeLogin },
            auth: false,
        });
    },
    me(identifier) {
        return apiRequest('/auth/me', { query: { identifier }, auth: false });
    },
    resolveSso(identifier) {
        return apiRequest(`/sso/users/${encodeURIComponent(identifier)}`, { auth: false });
    },
    registerSso(payload) {
        return apiRequest('/sso/register', { method: 'POST', body: payload, auth: false });
    },
    list(resource, params = {}) {
        return apiRequest(`/${resource}`, { query: params });
    },
    show(resource, id) {
        return apiRequest(`/${resource}/${encodeURIComponent(id)}`);
    },
    create(resource, body) {
        return apiRequest(`/${resource}`, { method: 'POST', body });
    },
    update(resource, id, body) {
        return apiRequest(`/${resource}/${encodeURIComponent(id)}`, { method: 'PUT', body });
    },
    remove(resource, id) {
        return apiRequest(`/${resource}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
};

export async function fetchCollection(resource, params = {}) {
    try {
        const payload = await api.list(resource, { per_page: 100, ...params });
        const items = unwrapList(payload);
        return {
            items: items.length ? items : mockCollections[resource] || [],
            meta: payload.meta || null,
            source: items.length ? 'api' : 'mock',
            error: null,
        };
    } catch (error) {
        return {
            items: mockCollections[resource] || [],
            meta: null,
            source: 'mock',
            error,
        };
    }
}

export async function loginWithSso(identifier) {
    try {
        const payload = await api.login(identifier, 'sso');
        return { ...payload.data, source: 'api', error: null };
    } catch (error) {
        const fallback = mockResolveSso(identifier);
        if (!fallback) {
            throw error;
        }
        return { ...fallback, source: 'mock', error };
    }
}

export function diffPayload(original = {}, edited = {}) {
    const changes = {};
    Object.keys(edited).forEach((key) => {
        const before = original[key];
        const after = edited[key];
        const normalize = (value) => {
            if (value === null || value === undefined || value === '') {
                return null;
            }
            if (typeof value === 'boolean') {
                return value ? 1 : 0;
            }
            if (typeof value === 'number') {
                return value;
            }
            if (typeof value === 'string' && /^\d+$/.test(value) && key !== 'id_penduduk' && key !== 'nim' && key !== 'id_sms' && key !== 'id_struktur' && key !== 'id_matkul' && !key.includes('path')) {
                return Number(value);
            }
            return String(value);
        };
        if (normalize(before) !== normalize(after)) {
            changes[key] = after === '' ? null : after;
        }
    });
    return changes;
}
