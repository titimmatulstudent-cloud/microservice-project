<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLaboratoriumRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'kode_lab' => ['required', 'string', 'max:20', 'unique:laboratoriums,kode_lab'],
            'nama_lab' => ['required', 'string', 'max:150'],
            'gedung' => ['required', 'string', 'max:50'],
            'lantai' => ['required', 'string', 'max:20'],
            'kapasitas' => ['required', 'integer', 'min:1'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
