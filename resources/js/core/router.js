import { getSession, hasAccess, homeRouteForRole, isAuthenticated } from './state.js';
import { runCleanups, swalAlert } from './ui.js';

const routes = new Map();
let currentCleanup = null;

export function defineRoute(path, config) {
    routes.set(path, config);
}

export function getRoutes() {
    return routes;
}

export function navigate(path, replace = false) {
    const target = path.startsWith('#') ? path : `#${path}`;
    if (replace) {
        window.location.replace(target);
    } else {
        window.location.hash = target;
    }
}

export function currentPath() {
    const raw = window.location.hash.replace(/^#/, '').split('?')[0];
    return raw.startsWith('/') ? raw : `/${raw}`;
}

export function currentQuery() {
    const raw = window.location.hash.replace(/^#/, '');
    const index = raw.indexOf('?');
    return new URLSearchParams(index >= 0 ? raw.slice(index + 1) : '');
}

export function renderRoute(container) {
    let path = currentPath();
    const query = currentQuery();
    if (path === '/' || path === '') {
        path = isAuthenticated() ? homeRouteForRole(getSession().role) : '/login';
    }

    if (runCleanups) {
        runCleanups();
    }

    if (path === '/login') {
        const route = routes.get('/login');
        if (route) {
            currentCleanup = route.render(container, { path, route, query }) || null;
        }
        return;
    }

    if (!isAuthenticated()) {
        navigate('/login', true);
        return;
    }

    const route = routes.get(path);
    if (!route) {
        navigate(homeRouteForRole(getSession().role), true);
        return;
    }

    if (!hasAccess(route.roles)) {
        swalAlert({
            icon: 'warning',
            title: 'Akses Ditolak',
            text: 'Anda tidak memiliki hak akses untuk halaman ini.',
        }).then(() => navigate(homeRouteForRole(getSession().role), true));
        return;
    }

    currentCleanup = route.render(container, { path, route, query }) || null;
}

export function startRouter(container) {
    window.addEventListener('hashchange', () => renderRoute(container));
    renderRoute(container);
}
