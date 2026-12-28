<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLaboratoriumRequest;
use App\Http\Requests\UpdateLaboratoriumRequest;
use App\Models\AuditTrail;
use App\Models\Laboratorium;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class LaboratoriumController extends Controller
{
    use ApiResponse;

    public function index(Request $request): JsonResponse
    {
        Gate::forUser((object) $request->attributes->get('sso_user', []))->authorize('laboratoriums.view');
        $q = Laboratorium::query();
        if ($search = $request->query('search', $request->query('q'))) {
            $q->where(fn ($w) => $w->where('kode_lab', 'like', "%{$search}%")->orWhere('nama_lab', 'like', "%{$search}%")->orWhere('gedung', 'like', "%{$search}%")->orWhere('lantai', 'like', "%{$search}%"));
        }
        $sortBy = in_array($request->query('sort_by'), ['id', 'kode_lab', 'nama_lab', 'gedung', 'lantai', 'kapasitas', 'is_active', 'created_at'], true) ? $request->query('sort_by') : 'id';
        $sortOrder = $request->query('sort_order') === 'desc' ? 'desc' : 'asc';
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

    public function store(StoreLaboratoriumRequest $request): JsonResponse
    {
        Gate::forUser((object) $request->attributes->get('sso_user', []))->authorize('laboratoriums.manage');
        $record = Laboratorium::create($request->validated());
        $this->audit($request, 'CREATE', 'laboratoriums', $record->id, null, $record->toArray());

        return $this->successResponse($record, 'Data berhasil dibuat', 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        Gate::forUser((object) $request->attributes->get('sso_user', []))->authorize('laboratoriums.view');

        return $this->successResponse(Laboratorium::findOrFail($id), 'Data berhasil diambil');
    }

    public function update(UpdateLaboratoriumRequest $request, int $id): JsonResponse
    {
        Gate::forUser((object) $request->attributes->get('sso_user', []))->authorize('laboratoriums.manage');
        $record = Laboratorium::findOrFail($id);
        $old = $record->toArray();
        $record->fill($request->validated())->save();
        $this->audit($request, 'UPDATE', 'laboratoriums', $record->id, $old, $record->fresh()->toArray());

        return $this->successResponse($record->fresh(), 'Data berhasil diperbarui');
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        Gate::forUser((object) $request->attributes->get('sso_user', []))->authorize('laboratoriums.manage');
        $record = Laboratorium::findOrFail($id);
        $old = $record->toArray();
        $record->delete();
        $this->audit($request, 'DELETE', 'laboratoriums', $id, $old, null);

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
