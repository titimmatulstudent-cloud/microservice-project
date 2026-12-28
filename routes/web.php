<?php

use App\Http\Controllers\Web\AdminController;
use App\Http\Controllers\Web\AuthWebController;
use App\Http\Controllers\Web\MahasiswaController;
use App\Http\Controllers\Web\PimpinanController;
use Illuminate\Support\Facades\Route;

Route::get('/', [AuthWebController::class, 'showLogin']);

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthWebController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthWebController::class, 'login'])->name('login.submit');
});

Route::post('/logout', [AuthWebController::class, 'logout'])->name('logout');

Route::middleware('sso.web:mahasiswa')->prefix('mahasiswa')->name('mahasiswa.')->group(function () {
    Route::get('/beranda', [MahasiswaController::class, 'dashboard'])->name('dashboard');
    Route::get('/jadwal', [MahasiswaController::class, 'jadwal'])->name('jadwal');
    Route::get('/pengajuan', [MahasiswaController::class, 'pengajuan'])->name('pengajuan');
    Route::post('/pengajuan', [MahasiswaController::class, 'storePengajuan'])->name('pengajuan.store');
    Route::get('/tracking', [MahasiswaController::class, 'tracking'])->name('tracking');
    Route::get('/riwayat', [MahasiswaController::class, 'riwayat'])->name('riwayat');
});

Route::middleware('sso.web:pimpinan')->prefix('pimpinan')->name('pimpinan.')->group(function () {
    Route::get('/beranda', [PimpinanController::class, 'dashboard'])->name('dashboard');
    Route::get('/verifikasi', [PimpinanController::class, 'verifikasi'])->name('verifikasi');
    Route::post('/verifikasi/{pengajuan}/setujui', [PimpinanController::class, 'approve'])->name('verifikasi.approve');
    Route::post('/verifikasi/{pengajuan}/tolak', [PimpinanController::class, 'reject'])->name('verifikasi.reject');
    Route::get('/riwayat', [PimpinanController::class, 'riwayat'])->name('riwayat');
});

Route::middleware('sso.web:admin')->prefix('admin')->name('admin.')->group(function () {
    Route::get('/beranda', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/karyawan', [AdminController::class, 'karyawan'])->name('karyawan');
    Route::post('/karyawan', [AdminController::class, 'storeKaryawan'])->name('karyawan.store');
    Route::put('/karyawan/{karyawan}', [AdminController::class, 'updateKaryawan'])->name('karyawan.update');
    Route::delete('/karyawan/{karyawan}', [AdminController::class, 'destroyKaryawan'])->name('karyawan.destroy');

    Route::get('/lab', [AdminController::class, 'lab'])->name('lab');
    Route::post('/lab', [AdminController::class, 'storeLab'])->name('lab.store');
    Route::put('/lab/{laboratorium}', [AdminController::class, 'updateLab'])->name('lab.update');
    Route::delete('/lab/{laboratorium}', [AdminController::class, 'destroyLab'])->name('lab.destroy');

    Route::get('/sesi', [AdminController::class, 'sesi'])->name('sesi');
    Route::post('/sesi', [AdminController::class, 'storeSesi'])->name('sesi.store');
    Route::put('/sesi/{sesiJadwal}', [AdminController::class, 'updateSesi'])->name('sesi.update');
    Route::delete('/sesi/{sesiJadwal}', [AdminController::class, 'destroySesi'])->name('sesi.destroy');

    Route::get('/tata-naskah', [AdminController::class, 'tataNaskah'])->name('tata-naskah');
    Route::post('/tata-naskah', [AdminController::class, 'storeTataNaskah'])->name('tata-naskah.store');
    Route::put('/tata-naskah/{tataNaskahConfig}', [AdminController::class, 'updateTataNaskah'])->name('tata-naskah.update');

    Route::get('/arsip', [AdminController::class, 'arsip'])->name('arsip');
    Route::get('/audit', [AdminController::class, 'audit'])->name('audit');
});
