<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePengajuanLabRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('pengajuan_lab')?->id ?? $this->route('id');

        return [
            'kode_pengajuan' => ['sometimes', 'required', 'string', 'max:50', Rule::unique('pengajuan_labs', 'kode_pengajuan')->ignore($id)],
            'nim' => ['sometimes', 'required', 'string', 'max:30', 'exists:mahasiswas,nim'],
            'id_sms' => ['sometimes', 'required', 'string', 'max:50', 'exists:prodis,id_sms'],
            'id_smt' => ['sometimes', 'required', 'string', 'max:10', 'exists:tahun_ajarans,id_smt'],
            'id_matkul' => ['nullable', 'string', 'max:30', 'exists:matakuliahs,id_matkul'],
            'laboratorium_id' => ['sometimes', 'required', 'integer', 'exists:laboratoriums,id'],
            'sesi_jadwal_id' => ['sometimes', 'required', 'integer', 'exists:sesi_jadwals,id'],
            'tanggal_pinjam' => ['sometimes', 'required', 'date'],
            'jumlah_peserta' => ['sometimes', 'required', 'integer', 'min:1'],
            'keperluan' => ['sometimes', 'required', 'string'],
            'berkas_pendukung_path' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', 'in:menunggu_review,disetujui,ditolak'],
            'is_slot_booked' => ['nullable', 'boolean'],
            'nomor_surat' => ['nullable', 'string', 'max:100', Rule::unique('pengajuan_labs', 'nomor_surat')->ignore($id)],
            'verification_token' => ['nullable', 'uuid', Rule::unique('pengajuan_labs', 'verification_token')->ignore($id)],
            'pdf_path' => ['nullable', 'string', 'max:255'],
        ];
    }
}
