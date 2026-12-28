<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePengajuanLabRequest;
use App\Http\Requests\UpdatePengajuanLabRequest;
use App\Models\AuditTrail;
use App\Models\PengajuanLab;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class PengajuanLabController extends Controller
{
    use ApiResponse;

    public function index(Request $request): JsonResponse
    {
        Gate::forUser((object) $request->attributes->get('sso_user', []))->authorize('pengajuan-labs.view');
        $q = PengajuanLab::query()->with(['mahasiswa', 'prodi', 'tahunAjaran', 'matakuliah', 'laboratorium', 'sesiJadwal']);
        $user = $request->attributes->get('sso_user', []);
        if (in_array('mahasiswa', $user['roles'] ?? [], true) && empty($user['is_admin'])) {
            $q->where('nim', $user['identifier']);
        }
        if ($search = $request->query('search', $request->query('q'))) {
            $q->where(fn ($w) => $w->where('kode_pengajuan', 'like', "%{$search}%")->orWhere('nim', 'like', "%{$search}%")->orWhere('nomor_surat', 'like', "%{$search}%")->orWhere('status', 'like', "%{$search}%")->orWhere('keperluan', 'like', "%{$search}%"));
        }
        $sortBy = in_array($request->query('sort_by'), ['id', 'kode_pengajuan', 'nim', 'tanggal_pinjam', 'status', 'created_at'], true) ? $request->query('sort_by') : 'created_at';
        $sortOrder = $request->query('sort_order') === 'asc' ? 'asc' : 'desc';
        $p = $q->orderBy($sortBy, $sortOrder)->paginate(max(1, min((int) $request->query('per_page', 10), 100)));

        return response()->json([
            'draw' => (int) $request->query('draw', 1),
            'recordsTotal' => $p->total(),
            'recordsFiltered' => $p->total(),
            'data' => $p->items(),
            'success' => true,
            'message' => 'Data berhasil diambil',
            'meta' => ['pagination' => ['current_page' => $p->currentPage(), 'per_page' => $p->perPage(), 'total' => $p->total(), 'last_page' => $p->lastPage()]],
            'errors' => null,
        ], 200);
    }

    public function store(StorePengajuanLabRequest $request): JsonResponse
    {
        Gate::forUser((object) $request->attributes->get('sso_user', []))->authorize('pengajuan-labs.create');
        $user = $request->attributes->get('sso_user', []);
        $data = $request->validated();
        if (in_array('mahasiswa', $user['roles'] ?? [], true) && empty($user['is_admin'])) {
            $data['nim'] = $user['identifier'];
        }
        $record = PengajuanLab::create($data);
        $this->audit($request, 'CREATE', 'pengajuan_labs', $record->id, null, $record->toArray());

        return $this->successResponse($record->load(['mahasiswa', 'prodi', 'tahunAjaran', 'matakuliah', 'laboratorium', 'sesiJadwal']), 'Data berhasil dibuat', 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $record = PengajuanLab::with(['mahasiswa', 'prodi', 'tahunAjaran', 'matakuliah', 'laboratorium', 'sesiJadwal'])->findOrFail($id);
        Gate::forUser((object) $request->attributes->get('sso_user', []))->authorize('pengajuan-labs.view');
        $user = $request->attributes->get('sso_user', []);
        if (in_array('mahasiswa', $user['roles'] ?? [], true) && empty($user['is_admin']) && $record->nim !== $user['identifier']) {
            return $this->errorResponse('Forbidden.', 403);
        }

        return $this->successResponse($record, 'Data berhasil diambil');
    }

    public function update(UpdatePengajuanLabRequest $request, int $id): JsonResponse
    {
        $record = PengajuanLab::findOrFail($id);
        Gate::forUser((object) $request->attributes->get('sso_user', []))->authorize('pengajuan-labs.update', $record);
        $user = $request->attributes->get('sso_user', []);
        $data = $request->validated();
        if (in_array('mahasiswa', $user['roles'] ?? [], true) && empty($user['is_admin'])) {
            $data['nim'] = $user['identifier'];
            $data['status'] = $record->status;
            $data['nomor_surat'] = $record->nomor_surat;
            $data['verification_token'] = $record->verification_token;
        }
        $old = $record->toArray();
        $record->fill($data)->save();
        $this->audit($request, 'UPDATE', 'pengajuan_labs', $record->id, $old, $record->fresh()->toArray());

        return $this->successResponse($record->fresh()->load(['mahasiswa', 'prodi', 'tahunAjaran', 'matakuliah', 'laboratorium', 'sesiJadwal']), 'Data berhasil diperbarui');
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $record = PengajuanLab::findOrFail($id);
        Gate::forUser((object) $request->attributes->get('sso_user', []))->authorize('pengajuan-labs.delete', $record);
        $old = $record->toArray();
        $record->delete();
        $this->audit($request, 'DELETE', 'pengajuan_labs', $id, $old, null);

        return $this->successResponse(null, 'Data berhasil dihapus');
    }

    private function audit(Request $request, string $event, string $table, int|string|null $recordId, mixed $old, mixed $new): void
    {
        AuditTrail::create([
            'user_identifier' => $request->attributes->get('sso_user')['identifier'] ?? null,
            'role' => implode(',', $request->attributes->get('sso_user')['roles'] ?? []),
            'event' => $event,
            'table_name' => $table,
            'record_id' => $recordId,
            'old_values' => $old,
            'new_values' => $new,
            'ip_address' => $request->ip(),
            'user_agent' => (string) $request->userAgent(),
        ]);
    }
}
