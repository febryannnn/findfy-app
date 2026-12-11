<?php

namespace App\Http\Requests;

use App\Models\Item;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ItemRequest extends FormRequest
{
    public function rules(): array
    {
        $creating = $this->route('item') === null;

        return [
            // Jenis laporan tidak bisa diganti setelah dibuat.
            'type' => $creating ? ['required', Rule::in(Item::TYPES)] : ['prohibited'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'title' => ['required', 'string', 'min:3', 'max:120'],
            'description' => ['required', 'string', 'min:10', 'max:2000'],
            'location' => ['required', 'string', 'max:160'],
            'occurred_on' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'secret_detail' => ['nullable', 'string', 'max:500'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_image' => ['nullable', 'boolean'],
        ];
    }
}
