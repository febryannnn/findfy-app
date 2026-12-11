<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ItemResource;
use App\Models\Category;
use App\Models\Claim;
use App\Models\Item;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /** Angka agregat untuk halaman depan, tanpa data pribadi. */
    public function publicStats()
    {
        return response()->json($this->itemCounts());
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $start = now()->startOfMonth()->subMonthsNoOverflow(5);

        // Dikelompokkan di PHP agar sama di MySQL dan SQLite (dipakai saat test).
        $byMonth = Item::where('occurred_on', '>=', $start->toDateString())
            ->get(['type', 'occurred_on'])
            ->groupBy(fn (Item $item) => $item->occurred_on->format('Y-m'));

        $monthly = collect(range(0, 5))->map(function (int $offset) use ($start, $byMonth) {
            $month = $start->copy()->addMonthsNoOverflow($offset)->format('Y-m');
            $rows = $byMonth->get($month, collect());

            return [
                'month' => $month,
                'lost' => $rows->where('type', 'lost')->count(),
                'found' => $rows->where('type', 'found')->count(),
            ];
        });

        $claims = Claim::when(! $user->isAdmin(), fn ($q) => $q->where('user_id', $user->id));

        return response()->json([
            'totals' => [
                ...$this->itemCounts(),
                'pending_claims' => (clone $claims)->where('status', 'pending')->count(),
                'my_items' => $user->items()->count(),
            ],
            'monthly' => $monthly,
            'categories' => Category::withCount('items')->orderByDesc('items_count')->orderBy('name')->get(['id', 'name', 'icon']),
            'recent' => ItemResource::collection(Item::with(['category', 'user'])->latest()->latest('id')->limit(5)->get())->resolve($request),
        ]);
    }

    private function itemCounts(): array
    {
        return [
            'lost' => Item::where('type', 'lost')->where('status', '!=', 'returned')->count(),
            'found' => Item::where('type', 'found')->where('status', '!=', 'returned')->count(),
            'returned' => Item::where('status', 'returned')->count(),
        ];
    }
}
