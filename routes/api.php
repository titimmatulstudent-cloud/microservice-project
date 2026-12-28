<?php

use App\Http\Controllers\Api\AuditTrailController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DisposisiLogController;
use App\Http\Controllers\Api\DosenController;
use App\Http\Controllers\Api\KaryawanController;
use App\Http\Controllers\Api\LaboratoriumController;
use App\Http\Controllers\Api\LembagaController;
use App\Http\Controllers\Api\LoginLogController;
use App\Http\Controllers\Api\MahasiswaController;
use App\Http\Controllers\Api\MatakuliahController;
use App\Http\Controllers\Api\PengajuanLabController;
use App\Http\Controllers\Api\ProdiController;
use App\Http\Controllers\Api\SesiJadwalController;
use App\Http\Controllers\Api\SsoController;
use App\Http\Controllers\Api\SsoRoleMappingController;
use App\Http\Controllers\Api\StrukturController;
use App\Http\Controllers\Api\SystemErrorLogController;
use App\Http\Controllers\Api\TahunAjaranController;
use App\Http\Controllers\Api\TataNaskahConfigController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('auth/login', [AuthController::class, 'login']);
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::get('sso/users/{identifier}', [SsoController::class, 'resolve'])->where('identifier', '.*');
    Route::post('sso/register', [SsoController::class, 'register']);

    Route::middleware('sso.auth')->group(function () {
        Route::apiResource('laboratoriums', LaboratoriumController::class);
        Route::apiResource('pengajuan-labs', PengajuanLabController::class);
    });

    Route::apiResource('prodis', ProdiController::class);
    Route::apiResource('dosens', DosenController::class);
    Route::apiResource('mahasiswas', MahasiswaController::class);
    Route::apiResource('matakuliahs', MatakuliahController::class);
    Route::apiResource('tahun-ajarans', TahunAjaranController::class);
    Route::apiResource('sesi-jadwals', SesiJadwalController::class);
    Route::apiResource('lembagas', LembagaController::class);
    Route::apiResource('strukturs', StrukturController::class);
    Route::apiResource('karyawans', KaryawanController::class);
    Route::apiResource('tata-naskah-configs', TataNaskahConfigController::class);
    Route::apiResource('sso-role-mappings', SsoRoleMappingController::class);
    Route::apiResource('audit-trails', AuditTrailController::class)->only(['index', 'show']);
    Route::apiResource('disposisi-logs', DisposisiLogController::class)->only(['index', 'show']);
    Route::apiResource('login-logs', LoginLogController::class)->only(['index', 'show']);
    Route::apiResource('system-error-logs', SystemErrorLogController::class)->only(['index', 'show']);
});
