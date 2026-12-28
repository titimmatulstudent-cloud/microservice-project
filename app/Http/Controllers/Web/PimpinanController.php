<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\DisposisiLog;
use App\Models\PengajuanLab;
use App\Models\TataNaskahConfig;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\View\View;

class PimpinanController extends Controller
{
    public function dashboard(): View
    {
        $items = PengajuanLab::query()->with(['mahasiswa', 'laboratorium', 'sesiJadwal'])->latest()->get();

        return view('pimpinan.dashboard', [
            'items' => $items,
            'counts' => [
                'menunggu_review' => $items->where('status', 'menunggu_review')->count(),
                'disetujui' => $items->where('status', 'disetujui')->count(),
                'ditolak' => $items->where('status', 'ditolak')->count(),
            ],
            'pending' => $items->where('status', 'menunggu_review')->take(5),
        ]);
    }

    public function verifikasi(Request $request): View
    {
        $status = $request->query('status', 'menunggu_review');
        $items = PengajuanLab::query()
            ->with(['mahasiswa', 'prodi', 'laboratorium', 'sesiJadwal', 'matakuliah', 'tahunAjaran'])
            ->when($status && $status !== 'semua', fn ($q) => $q->where('status', $status))
            ->latest()
            ->get();

        return view('pimpinan.verifikasi', compact('items', 'status'));
    }

    public function approve(Request $request, int $pengajuan): RedirectResponse
    {
        $record = PengajuanLab::query()->findOrFail($pengajuan);
        if ($record->status !== 'menunggu_review') {
            return back()->with('error', 'Hanya pengajuan berstatus Menunggu Review yang dapat disetujui.');
        }

        $config = TataNaskahConfig::query()->where('is_active', true)->first();
        $nomor = $record->nomor_surat ?: $this->generateNomorSurat($config, $record);
        $token = $record->verification_token ?: (string) Str::uuid();

        $record->update([
            'status' => 'disetujui',
            'is_slot_booked' => true,
            'nomor_surat' => $nomor,
            'verification_token' => $token,
        ]);

        if ($config) {
            $config->increment('nomor_urut_terakhir');
        }

        $this->writeDisposisi($record->id, $request->attributes->get('sso_user')['identifier'], 'disetujui', $request->input('catatan') ?: 'Disetujui oleh pimpinan fakultas');

        return back()->with('success', 'Pengajuan disetujui. Nomor surat: '.$nomor);
    }

    public function reject(Request $request, int $pengajuan): RedirectResponse
    {
        $record = PengajuanLab::query()->findOrFail($pengajuan);
        if ($record->status !== 'menunggu_review') {
            return back()->with('error', 'Hanya pengajuan berstatus Menunggu Review yang dapat ditolak.');
        }

        $validated = $request->validate([
            'catatan' => ['required', 'string', 'max:1000'],
        ], [
            'catatan.required' => 'Alasan penolakan wajib diisi.',
        ]);

        $record->update([
            'status' => 'ditolak',
            'is_slot_booked' => false,
        ]);

        $this->writeDisposisi($record->id, $request->attributes->get('sso_user')['identifier'], 'ditolak', $validated['catatan']);

        return back()->with('success', 'Pengajuan ditolak.');
    }

    public function riwayat(): View
    {
        $logs = DisposisiLog::query()->with('pengajuan.laboratorium', 'pengajuan.mahasiswa')->latest('created_at')->limit(200)->get();

        return view('pimpinan.riwayat', compact('logs'));
    }

    private function generateNomorSurat(?TataNaskahConfig $config, PengajuanLab $record): string
    {
        $format = $config?->format_nomor ?: '{nomor}/UNUJA-FT/LAB/{bln_romawi}/{tahun}';
        $romawi = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
        $bulan = $romawi[(int) $record->tanggal_pinjam->format('m') - 1] ?? 'I';
        $nomor = str_pad(((int) ($config?->nomor_urut_terakhir ?? 0)) + 1, 3, '0', STR_PAD_LEFT);
        $tahun = $config?->tahun_aktif ?: $record->tanggal_pinjam->format('Y');

        return str_replace(
            ['{nomor}', '{bln_romawi}', '{tahun}'],
            [$nomor, $bulan, (string) $tahun],
            $format
        );
    }

    private function writeDisposisi(int $pengajuanId, string $actor, string $aksi, string $catatan): void
    {
        DisposisiLog::query()->create([
            'pengajuan_id' => $pengajuanId,
            'actor_identifier' => $actor,
            'aksi' => $aksi,
            'catatan' => $catatan,
            'created_at' => now(),
        ]);
    }
}
