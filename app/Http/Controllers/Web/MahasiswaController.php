<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\DisposisiLog;
use App\Models\Laboratorium;
use App\Models\Matakuliah;
use App\Models\PengajuanLab;
use App\Models\SesiJadwal;
use App\Models\TahunAjaran;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\View\View;

class MahasiswaController extends Controller
{
    public function dashboard(Request $request): View
    {
        $user = $request->attributes->get('sso_user');
        $nim = $user['identifier'];
        $items = PengajuanLab::query()->with(['laboratorium', 'sesiJadwal'])
            ->where('nim', $nim)->latest()->get();

        return view('mahasiswa.dashboard', [
            'items' => $items,
            'counts' => [
                'menunggu_review' => $items->where('status', 'menunggu_review')->count(),
                'disetujui' => $items->where('status', 'disetujui')->count(),
                'ditolak' => $items->where('status', 'ditolak')->count(),
            ],
            'recent' => $items->take(5),
        ]);
    }

    public function jadwal(Request $request): View
    {
        $labs = Laboratorium::query()->where('is_active', true)->orderBy('kode_lab')->get();
        $sesi = SesiJadwal::query()->where('is_active', true)->orderBy('jam_mulai')->get();
        $tanggal = $request->query('tanggal', now()->toDateString());
        $booked = PengajuanLab::query()
            ->where('tanggal_pinjam', $tanggal)
            ->where('status', '!=', 'ditolak')
            ->get()
            ->keyBy(fn ($p) => $p->laboratorium_id.'-'.$p->sesi_jadwal_id);

        return view('mahasiswa.jadwal', compact('labs', 'sesi', 'tanggal', 'booked'));
    }

    public function pengajuan(Request $request): View
    {
        $user = $request->attributes->get('sso_user');
        $mhs = $user['profile']['mahasiswa'] ?? null;
        $labs = Laboratorium::query()->where('is_active', true)->orderBy('kode_lab')->get();
        $sesi = SesiJadwal::query()->where('is_active', true)->orderBy('jam_mulai')->get();
        $tahunAjarans = TahunAjaran::query()->orderByDesc('id_smt')->get();
        $matakuliahs = Matakuliah::query()->orderBy('nama_matkul')->limit(200)->get();

        return view('mahasiswa.pengajuan', compact('labs', 'sesi', 'tahunAjarans', 'matakuliahs', 'mhs'));
    }

    public function storePengajuan(Request $request): RedirectResponse
    {
        $user = $request->attributes->get('sso_user');
        $mhs = $user['profile']['mahasiswa'] ?? null;

        $validated = $request->validate([
            'laboratorium_id' => ['required', 'integer', 'exists:laboratoriums,id'],
            'sesi_jadwal_id' => ['required', 'integer', 'exists:sesi_jadwals,id'],
            'tanggal_pinjam' => ['required', 'date', 'after_or_equal:today'],
            'jumlah_peserta' => ['required', 'integer', 'min:1'],
            'keperluan' => ['required', 'string', 'max:1000'],
            'id_matkul' => ['nullable', 'string', 'max:30', 'exists:matakuliahs,id_matkul'],
            'id_smt' => ['required', 'string', 'max:10', 'exists:tahun_ajarans,id_smt'],
            'berkas_pendukung_path' => ['nullable', 'string', 'max:255'],
        ]);

        $conflict = PengajuanLab::query()
            ->where('laboratorium_id', $validated['laboratorium_id'])
            ->where('sesi_jadwal_id', $validated['sesi_jadwal_id'])
            ->whereDate('tanggal_pinjam', $validated['tanggal_pinjam'])
            ->where('status', '!=', 'ditolak')
            ->exists();

        if ($conflict) {
            return back()->withInput()->withErrors(['tanggal_pinjam' => 'Slot lab pada tanggal & sesi tersebut sudah terpakai. Silakan pilih slot lain.']);
        }

        $nim = $user['identifier'];
        $idSms = $mhs->id_sms ?? $request->input('id_sms');
        $kode = 'PJ-'.$nim.'-'.now()->format('Ymd').'-'.strtoupper(Str::random(4));

        $pengajuan = PengajuanLab::query()->create([
            'kode_pengajuan' => $kode,
            'nim' => $nim,
            'id_sms' => $idSms,
            'id_smt' => $validated['id_smt'],
            'id_matkul' => $validated['id_matkul'] ?? null,
            'laboratorium_id' => $validated['laboratorium_id'],
            'sesi_jadwal_id' => $validated['sesi_jadwal_id'],
            'tanggal_pinjam' => $validated['tanggal_pinjam'],
            'jumlah_peserta' => $validated['jumlah_peserta'],
            'keperluan' => $validated['keperluan'],
            'berkas_pendukung_path' => $validated['berkas_pendukung_path'] ?? null,
            'status' => 'menunggu_review',
            'is_slot_booked' => true,
        ]);

        DisposisiLog::query()->create([
            'pengajuan_id' => $pengajuan->id,
            'actor_identifier' => $nim,
            'aksi' => 'diajukan',
            'catatan' => 'Pengajuan dibuat melalui portal mahasiswa',
            'created_at' => now(),
        ]);

        return redirect()->route('mahasiswa.tracking')->with('success', 'Pengajuan berhasil dikirim. Kode: '.$kode);
    }

    public function tracking(Request $request): View
    {
        $nim = $request->attributes->get('sso_user')['identifier'];
        $items = PengajuanLab::query()
            ->with(['laboratorium', 'sesiJadwal', 'matakuliah', 'prodi'])
            ->where('nim', $nim)
            ->latest()
            ->get();
        $logs = DisposisiLog::query()->whereIn('pengajuan_id', $items->pluck('id'))->orderBy('created_at')->get()->groupBy('pengajuan_id');

        return view('mahasiswa.tracking', compact('items', 'logs'));
    }

    public function riwayat(Request $request): View
    {
        $nim = $request->attributes->get('sso_user')['identifier'];
        $items = PengajuanLab::query()
            ->with(['laboratorium', 'sesiJadwal', 'matakuliah', 'prodi', 'tahunAjaran'])
            ->where('nim', $nim)
            ->latest()
            ->get();

        return view('mahasiswa.riwayat', compact('items'));
    }
}
