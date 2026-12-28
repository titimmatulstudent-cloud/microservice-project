@php
    $map = [
        'menunggu_review' => ['label' => 'Menunggu Review', 'cls' => 'bg-amber-50 text-amber-700 ring-amber-200', 'dot' => 'bg-amber-500'],
        'disetujui' => ['label' => 'Disetujui', 'cls' => 'bg-emerald-50 text-emerald-700 ring-emerald-200', 'dot' => 'bg-emerald-500'],
        'ditolak' => ['label' => 'Ditolak', 'cls' => 'bg-rose-50 text-rose-700 ring-rose-200', 'dot' => 'bg-rose-500'],
        'diajukan' => ['label' => 'Diajukan', 'cls' => 'bg-sky-50 text-sky-700 ring-sky-200', 'dot' => 'bg-sky-500'],
    ];
    $s = $map[$status] ?? ['label' => $status ?? '-', 'cls' => 'bg-slate-100 text-slate-600 ring-slate-200', 'dot' => 'bg-slate-400'];
@endphp
<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset {{ $s['cls'] }}">
    <span class="h-1.5 w-1.5 rounded-full {{ $s['dot'] }}"></span>{{ $s['label'] }}
</span>
