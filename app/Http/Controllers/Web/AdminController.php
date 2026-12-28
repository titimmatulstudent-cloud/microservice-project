<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\AuditTrail;
use App\Models\Karyawan;
use App\Models\Laboratorium;
use App\Models\LoginLog;
use App\Models\PengajuanLab;
use App\Models\SesiJadwal;
use App\Models\TataNaskahConfig;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AdminController extends Controller
{
    public function dashboard(): View
    {
        $items = PengajuanLab::query()->with(['mahasiswa', 'laboratorium'])->latest()->get();
        $approved = $items->filter(fn ($p) => $p->status === 'disetujui' && $p->nomor_surat);
        $labs = Laboratorium::query()->orderBy('kode_lab')->get();
        $sesi = SesiJadwal::query()->orderBy('jam_mulai')->get();
        $karyawanCount = Karyawan::query()->count();
        $maxUsage = max(1, ...$labs->map(fn ($lab) => $items->where('laboratorium_id', $lab->id)->count())->all());

        return view('admin.dashboard', compact('items', 'approved', 'labs', 'sesi', 'karyawanCount', 'maxUsage'));
    }

    public function karyawan(): View
    {
        $items = Karyawan::query()->orderBy('nama_penduduk')->get();

        return view('admin.karyawan', compact('items'));
    }

    public function storeKaryawan(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'id_penduduk' => ['required', 'string', 'max:50', 'unique:karyawans,id_penduduk'],
            'nama_penduduk' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:100'],
            'no_hp' => ['nullable', 'string', 'max:30'],
            'id_lembaga' => ['nullable', 'integer'],
            'lembaga' => ['nullable', 'string', 'max:100'],
            'id_struktur' => ['nullable', 'string', 'max:50'],
            'struktur' => ['nullable', 'string', 'max:100'],
        ]);
        Karyawan::query()->create($data);

        return back()->with('success', 'Data karyawan ditambahkan.');
    }

    public function updateKaryawan(Request $request, string $karyawan): RedirectResponse
    {
        $record = Karyawan::query()->findOrFail($karyawan);
        $data = $request->validate([
            'nama_penduduk' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:100'],
            'no_hp' => ['nullable', 'string', 'max:30'],
            'id_lembaga' => ['nullable', 'integer'],
            'lembaga' => ['nullable', 'string', 'max:100'],
            'id_struktur' => ['nullable', 'string', 'max:50'],
            'struktur' => ['nullable', 'string', 'max:100'],
        ]);
        $record->update($data);

        return back()->with('success', 'Data karyawan diperbarui.');
    }

    public function destroyKaryawan(string $karyawan): RedirectResponse
    {
        Karyawan::query()->findOrFail($karyawan)->delete();

        return back()->with('success', 'Data karyawan dihapus.');
    }

    public function lab(): View
    {
        $items = Laboratorium::query()->orderBy('kode_lab')->get();

        return view('admin.lab', compact('items'));
    }

    public function storeLab(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'kode_lab' => ['required', 'string', 'max:20', 'unique:laboratoriums,kode_lab'],
            'nama_lab' => ['required', 'string', 'max:150'],
            'gedung' => ['nullable', 'string', 'max:50'],
            'lantai' => ['nullable', 'string', 'max:20'],
            'kapasitas' => ['required', 'integer', 'min:1'],
            'is_active' => ['boolean'],
        ]);
        $data['gedung'] ??= '';
        $data['lantai'] ??= '';
        $data['is_active'] = $request->boolean('is_active', true);
        Laboratorium::query()->create($data);

        return back()->with('success', 'Laboratorium ditambahkan.');
    }

    public function updateLab(Request $request, int $laboratorium): RedirectResponse
    {
        $record = Laboratorium::query()->findOrFail($laboratorium);
        $data = $request->validate([
            'nama_lab' => ['required', 'string', 'max:150'],
            'gedung' => ['nullable', 'string', 'max:50'],
            'lantai' => ['nullable', 'string', 'max:20'],
            'kapasitas' => ['required', 'integer', 'min:1'],
            'is_active' => ['boolean'],
        ]);
        $data['gedung'] ??= '';
        $data['lantai'] ??= '';
        $data['is_active'] = $request->boolean('is_active');
        $record->update($data);

        return back()->with('success', 'Laboratorium diperbarui.');
    }

    public function destroyLab(int $laboratorium): RedirectResponse
    {
        Laboratorium::query()->findOrFail($laboratorium)->delete();

        return back()->with('success', 'Laboratorium dihapus.');
    }

    public function sesi(): View
    {
        $items = SesiJadwal::query()->orderBy('jam_mulai')->get();

        return view('admin.sesi', compact('items'));
    }

    public function storeSesi(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'nama_sesi' => ['required', 'string', 'max:50'],
            'jam_mulai' => ['required', 'date_format:H:i'],
            'jam_selesai' => ['required', 'date_format:H:i', 'after:jam_mulai'],
            'durasi_menit' => ['nullable', 'integer', 'min:1'],
            'is_active' => ['boolean'],
        ]);
        $data['jam_mulai'] .= ':00';
        $data['jam_selesai'] .= ':00';
        $data['durasi_menit'] = $data['durasi_menit'] ?? 120;
        $data['is_active'] = $request->boolean('is_active', true);
        SesiJadwal::query()->create($data);

        return back()->with('success', 'Sesi jadwal ditambahkan.');
    }

    public function updateSesi(Request $request, int $sesiJadwal): RedirectResponse
    {
        $record = SesiJadwal::query()->findOrFail($sesiJadwal);
        $data = $request->validate([
            'nama_sesi' => ['required', 'string', 'max:50'],
            'jam_mulai' => ['required', 'date_format:H:i'],
            'jam_selesai' => ['required', 'date_format:H:i', 'after:jam_mulai'],
            'durasi_menit' => ['nullable', 'integer', 'min:1'],
            'is_active' => ['boolean'],
        ]);
        $data['jam_mulai'] .= ':00';
        $data['jam_selesai'] .= ':00';
        $data['durasi_menit'] ??= 120;
        $data['is_active'] = $request->boolean('is_active');
        $record->update($data);

        return back()->with('success', 'Sesi jadwal diperbarui.');
    }

    public function destroySesi(int $sesiJadwal): RedirectResponse
    {
        SesiJadwal::query()->findOrFail($sesiJadwal)->delete();

        return back()->with('success', 'Sesi jadwal dihapus.');
    }

    public function tataNaskah(): View
    {
        $items = TataNaskahConfig::query()->with('lembaga')->orderByDesc('id')->get();

        return view('admin.tata-naskah', compact('items'));
    }

    public function storeTataNaskah(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'id_lembaga' => ['required', 'integer', 'exists:lembagas,id_lembaga'],
            'format_nomor' => ['required', 'string', 'max:100'],
            'nomor_urut_terakhir' => ['required', 'integer', 'min:0'],
            'tahun_aktif' => ['required', 'integer', 'min:2000', 'max:2100'],
            'kop_header_path' => ['nullable', 'string', 'max:255'],
            'stempel_path' => ['nullable', 'string', 'max:255'],
            'is_active' => ['boolean'],
        ]);
        $data['is_active'] = $request->boolean('is_active', true);
        $data['updated_by'] = $request->attributes->get('sso_user')['identifier'];
        TataNaskahConfig::query()->create($data);

        return back()->with('success', 'Konfigurasi tata naskah ditambahkan.');
    }

    public function updateTataNaskah(Request $request, int $tataNaskahConfig): RedirectResponse
    {
        $record = TataNaskahConfig::query()->findOrFail($tataNaskahConfig);
        $data = $request->validate([
            'format_nomor' => ['required', 'string', 'max:100'],
            'nomor_urut_terakhir' => ['required', 'integer', 'min:0'],
            'tahun_aktif' => ['required', 'integer', 'min:2000', 'max:2100'],
            'kop_header_path' => ['nullable', 'string', 'max:255'],
            'stempel_path' => ['nullable', 'string', 'max:255'],
            'is_active' => ['boolean'],
        ]);
        $data['is_active'] = $request->boolean('is_active');
        $data['updated_by'] = $request->attributes->get('sso_user')['identifier'];
        $record->update($data);

        return back()->with('success', 'Konfigurasi tata naskah diperbarui.');
    }

    public function arsip(): View
    {
        $items = PengajuanLab::query()->with(['mahasiswa', 'laboratorium', 'sesiJadwal'])
            ->whereNotNull('nomor_surat')->latest('updated_at')->get();

        return view('admin.arsip', compact('items'));
    }

    public function audit(): View
    {
        $audits = AuditTrail::query()->latest('created_at')->limit(100)->get();
        $logins = LoginLog::query()->latest('created_at')->limit(100)->get();

        return view('admin.audit', compact('audits', 'logins'));
    }
}
