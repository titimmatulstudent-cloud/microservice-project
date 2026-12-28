import { getCollection } from '../../core/data.js';
import { mergeDisposisiLogs } from '../../core/disposisi.js';
import {
    esc,
    formatDateTime,
    loadingState,
    mountDataTable,
    pageHeader,
    panel,
    sourceBadge,
    statusBadge,
} from '../../core/ui.js';

export async function renderAdminAudit(container) {
    container.innerHTML = loadingState('Memuat log audit & disposisi…');

    const [auditRes, disposisiRes, loginRes] = await Promise.all([
        getCollection('audit-trails', { force: true }),
        getCollection('disposisi-logs', { force: true }),
        getCollection('login-logs', { force: true }),
    ]);
    const auditRows = auditRes.items;
    const disposisiRows = mergeDisposisiLogs(disposisiRes.items);
    const loginRows = loginRes.items;

    container.innerHTML = `
        ${pageHeader({
            title: 'Audit Trail & Log Disposisi',
            subtitle: 'Pantau aktivitas perubahan data, disposisi pengajuan, dan riwayat login SSO.',
        })}

        <div class="mb-4 flex flex-wrap items-center gap-3">
            ${sourceBadge(auditRes.source)}
            <span class="text-xs text-slate-500">${auditRows.length} audit trail • ${disposisiRows.length} disposisi • ${loginRows.length} login</span>
        </div>

        <div class="space-y-6">
            ${panel('Tabel Disposisi Logs', `
                <div class="overflow-x-auto"><table id="audit-disposisi-table" class="w-full text-sm"></table></div>
            `, 'Catatan proses pengajuan (diajukan / disetujui / ditolak / pdf_dibuat)')}

            ${panel('Tabel Audit Trail', `
                <div class="overflow-x-auto"><table id="audit-trail-table" class="w-full text-sm"></table></div>
            `, 'Perubahan data pada API (CREATE / UPDATE / DELETE)')}

            ${panel('Tabel Login Logs', `
                <div class="overflow-x-auto"><table id="audit-login-table" class="w-full text-sm"></table></div>
            `, 'Aktivitas autentikasi SSO')}
        </div>
    `;

    mountDataTable('#audit-disposisi-table', {
        data: disposisiRows,
        pageLength: 10,
        columns: [
            { title: 'ID', data: 'id' },
            { title: 'Pengajuan ID', data: 'pengajuan_id' },
            { title: 'Aktor (SSO)', data: 'actor_identifier', render: (data, type) => type === 'display' ? `<span class="font-mono text-xs font-semibold text-brand-700">${esc(data)}</span>` : data },
            { title: 'Aksi', data: 'aksi', render: (data, type) => type === 'display' ? statusBadge(data) : data },
            { title: 'Catatan', data: 'catatan', render: (data, type) => type === 'display' ? `<span class="text-xs text-slate-600">${esc(data || '—')}</span>` : data || '' },
            { title: 'Waktu', data: 'created_at', render: (data, type) => type === 'display' ? `<span class="text-xs">${esc(formatDateTime(data))}</span>` : data || '' },
        ],
        order: [[0, 'desc']],
    });

    mountDataTable('#audit-trail-table', {
        data: auditRows,
        pageLength: 10,
        columns: [
            { title: 'ID', data: 'id' },
            { title: 'User Identifier', data: 'user_identifier', render: (data, type) => type === 'display' ? `<span class="font-mono text-xs">${esc(data || '-')}</span>` : data || '' },
            { title: 'Role', data: 'role' },
            {
                title: 'Event',
                data: 'event',
                render: (data, type) => type === 'display'
                    ? `<span class="rounded-full px-2 py-0.5 text-[11px] font-semibold ${data === 'DELETE' ? 'bg-rose-50 text-rose-700' : data === 'UPDATE' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}">${esc(data)}</span>`
                    : data,
            },
            { title: 'Tabel', data: 'table_name', render: (data, type) => type === 'display' ? `<span class="font-mono text-xs">${esc(data)}</span>` : data },
            { title: 'Record ID', data: 'record_id' },
            { title: 'IP', data: 'ip_address', render: (data, type) => type === 'display' ? `<span class="font-mono text-[11px] text-slate-500">${esc(data || '-')}</span>` : data || '' },
            { title: 'Waktu', data: 'created_at', render: (data, type) => type === 'display' ? `<span class="text-xs">${esc(formatDateTime(data))}</span>` : data || '' },
        ],
        order: [[0, 'desc']],
    });

    mountDataTable('#audit-login-table', {
        data: loginRows,
        pageLength: 10,
        columns: [
            { title: 'ID', data: 'id' },
            { title: 'User Identifier', data: 'user_identifier', render: (data, type) => type === 'display' ? `<span class="font-mono text-xs font-semibold">${esc(data)}</span>` : data },
            { title: 'Metode', data: 'metode_login' },
            {
                title: 'Status',
                data: 'status',
                render: (data, type) => type === 'display'
                    ? `<span class="rounded-full px-2 py-0.5 text-[11px] font-semibold ${data === 'berhasil' ? 'bg-emerald-50 text-emerald-700' : data === 'gagal' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}">${esc(data)}</span>`
                    : data,
            },
            { title: 'IP', data: 'ip_address', render: (data, type) => type === 'display' ? `<span class="font-mono text-[11px] text-slate-500">${esc(data || '-')}</span>` : data || '' },
            { title: 'Waktu', data: 'created_at', render: (data, type) => type === 'display' ? `<span class="text-xs">${esc(formatDateTime(data))}</span>` : data || '' },
        ],
        order: [[0, 'desc']],
    });

    return null;
}
