<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

abstract class ReadonlyApiController extends BaseApiController
{
    public function store(Request $request): JsonResponse
    {
        return $this->errorResponse('Metode tidak diizinkan untuk tabel log', 405);
    }

    public function update(Request $request, int|string $id): JsonResponse
    {
        return $this->errorResponse('Metode tidak diizinkan untuk tabel log', 405);
    }

    public function destroy(int|string $id): JsonResponse
    {
        return $this->errorResponse('Metode tidak diizinkan untuk tabel log', 405);
    }
}
