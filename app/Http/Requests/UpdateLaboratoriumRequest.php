<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateLaboratoriumRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('laboratorium')?->id ?? $this->route('id');

        return [
            'kode_lab' => ['sometimes', 'required', 'string', 'max:20', Rule::unique('laboratoriums', 'kode_lab')->ignore($id)],
            'nama_lab' => ['sometimes', 'required', 'string', 'max:150'],
            'gedung' => ['sometimes', 'required', 'string', 'max:50'],
            'lantai' => ['sometimes', 'required', 'string', 'max:20'],
            'kapasitas' => ['sometimes', 'required', 'integer', 'min:1'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
