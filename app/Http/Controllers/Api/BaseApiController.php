<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Traits\ApiResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

abstract class BaseApiController extends Controller
{
    use ApiResponse;

    protected string $modelClass;

    protected array $searchable = [];

    protected array $filterable = [];

    protected array $sortable = [];

    protected array $rules = [];

    protected array $updateRules = [];

    protected array $relations = [];

    protected string $defaultSort = 'id';

    protected int $maxPerPage = 100;

    protected function query(): Builder
    {
        return $this->modelClass::query();
    }

    protected function model(): Model
    {
        return new $this->modelClass;
    }

    public function index(Request $request): JsonResponse
    {
        $query = $this->query();

        if ($this->relations !== []) {
            $query->with($this->relations);
        }

        $this->applySearch($query, $request);
        $this->applyFilters($query, $request);
        $this->applySort($query, $request);

        $perPage = (int) $request->integer('per_page', 15);
        $perPage = max(1, min($perPage, $this->maxPerPage));

        return $this->paginatedResponse($query->paginate($perPage), 'Data berhasil diambil');
    }

    public function show(int|string $id): JsonResponse
    {
        $query = $this->query();

        if ($this->relations !== []) {
            $query->with($this->relations);
        }

        $record = $query->findOrFail($id);

        return $this->successResponse($record, 'Data berhasil diambil');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules);
        $record = $this->modelClass::create($validated);

        if ($this->relations !== []) {
            $record->load($this->relations);
        }

        return $this->successResponse($record, 'Data berhasil dibuat', 201);
    }

    public function update(Request $request, int|string $id): JsonResponse
    {
        $record = $this->query()->findOrFail($id);
        $rules = $this->updateRules !== [] ? $this->updateRules : $this->rules;

        if ($rules !== []) {
            $rules = collect($rules)->map(function ($rule) {
                $parts = is_array($rule) ? $rule : explode('|', $rule);
                array_unshift($parts, 'sometimes');

                return $parts;
            })->all();
        }

        $validated = $request->validate($rules);
        $record->fill($validated)->save();

        if ($this->relations !== []) {
            $record->load($this->relations);
        }

        return $this->successResponse($record, 'Data berhasil diperbarui');
    }

    public function destroy(int|string $id): JsonResponse
    {
        $record = $this->query()->findOrFail($id);
        $record->delete();

        return $this->successResponse(null, 'Data berhasil dihapus');
    }

    protected function applySearch(Builder $query, Request $request): void
    {
        $search = $request->query('search') ?? $request->query('q');

        if (! is_string($search) || trim($search) === '' || $this->searchable === []) {
            return;
        }

        $search = trim($search);
        $columns = $this->searchable;

        $query->where(function (Builder $q) use ($columns, $search) {
            foreach ($columns as $column) {
                $q->orWhere($column, 'LIKE', '%'.$search.'%');
            }
        });
    }

    protected function applyFilters(Builder $query, Request $request): void
    {
        $filters = $request->query('filter', []);
        $filters = is_array($filters) ? $filters : [];

        foreach ($this->filterable as $column) {
            if ($request->filled($column)) {
                $filters[$column] = $request->query($column);
            }
        }

        if ($request->filled('created_from')) {
            $filters['created_at']['gte'] = $request->query('created_from');
        }

        if ($request->filled('created_to')) {
            $filters['created_at']['lte'] = $request->query('created_to');
        }

        foreach ($filters as $column => $value) {
            if (! in_array($column, $this->filterable, true)) {
                continue;
            }

            if (is_array($value)) {
                $this->applyOperatorFilter($query, $column, $value);

                continue;
            }

            if (! is_scalar($value) || trim((string) $value) === '') {
                continue;
            }

            $value = trim((string) $value);

            if (str_contains($value, ',')) {
                $values = array_filter(array_map('trim', explode(',', $value)), fn ($item) => $item !== '');

                if ($values !== []) {
                    $query->whereIn($column, $values);
                }

                continue;
            }

            $query->where($column, $value);
        }
    }

    protected function applyOperatorFilter(Builder $query, string $column, array $operators): void
    {
        foreach ($operators as $operator => $value) {
            if (! is_scalar($value) || trim((string) $value) === '') {
                continue;
            }

            $value = trim((string) $value);

            match (Str::lower((string) $operator)) {
                'gte', 'min', 'from' => $query->where($column, '>=', $value),
                'lte', 'max', 'to' => $query->where($column, '<=', $value),
                'gt' => $query->where($column, '>', $value),
                'lt' => $query->where($column, '<', $value),
                'like' => $query->where($column, 'LIKE', '%'.$value.'%'),
                'in' => $query->whereIn($column, array_filter(array_map('trim', explode(',', $value)))),
                default => $query->where($column, $value),
            };
        }
    }

    protected function applySort(Builder $query, Request $request): void
    {
        $sortable = $this->sortable !== [] ? $this->sortable : [$this->defaultSort];
        $sortBy = $request->query('sort_by', $this->defaultSort);
        $sortOrder = Str::lower((string) $request->query('sort_order', 'asc'));

        if (! is_string($sortBy) || ! in_array($sortBy, $sortable, true)) {
            $sortBy = in_array($this->defaultSort, $sortable, true) ? $this->defaultSort : $sortable[0];
        }

        $query->orderBy($sortBy, in_array($sortOrder, ['asc', 'desc'], true) ? $sortOrder : 'asc');
    }
}
