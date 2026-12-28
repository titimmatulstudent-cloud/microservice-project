const LOCAL_KEY = 'silab.local.disposisi_logs';

export function getLocalDisposisiLogs() {
    try {
        const raw = localStorage.getItem(LOCAL_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function addLocalDisposisiLog({ pengajuan_id, actor_identifier, aksi, catatan = '' }) {
    const logs = getLocalDisposisiLogs();
    const entry = {
        id: Date.now(),
        pengajuan_id: Number(pengajuan_id),
        actor_identifier,
        aksi,
        catatan,
        created_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
    };
    logs.push(entry);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(logs));
    return entry;
}

export function mergeDisposisiLogs(apiLogs = []) {
    const local = getLocalDisposisiLogs();
    const seen = new Set(apiLogs.map((log) => `${log.pengajuan_id}:${log.aksi}:${log.created_at}`));
    const extra = local.filter((log) => !seen.has(`${log.pengajuan_id}:${log.aksi}:${log.created_at}`));
    return [...apiLogs, ...extra].sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
}
