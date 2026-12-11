<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Item;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ReportController extends Controller
{
    /** Rekap barang. Admin: seluruh data. Mahasiswa: laporan miliknya. */
    public function items(Request $request)
    {
        $filters = $request->validate([
            'type' => ['nullable', Rule::in(Item::TYPES)],
            'status' => ['nullable', Rule::in(Item::STATUSES)],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);
        $user = $request->user();

        $items = Item::with(['category', 'user'])
            ->filter($filters)
            ->when(! $user->isAdmin(), fn ($q) => $q->where('user_id', $user->id))
            ->orderBy('occurred_on')
            ->orderBy('id')
            ->get();

        return Pdf::loadView('reports.items', [
            'items' => $items,
            'filters' => $filters,
            'category' => isset($filters['category_id']) ? Category::find($filters['category_id']) : null,
            'user' => $user,
        ])->setPaper('a4', 'landscape')->download('findfy-report-'.now()->format('Ymd-His').'.pdf');
    }
}
