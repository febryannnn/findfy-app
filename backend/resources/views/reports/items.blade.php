@php
    $typeLabel = ['lost' => 'Lost', 'found' => 'Found'];
    $statusLabel = ['open' => 'Open', 'claimed' => 'Claimed', 'returned' => 'Returned'];
    $date = fn ($value) => \Illuminate\Support\Carbon::parse($value)->locale('en')->translatedFormat('d M Y');
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Findfy Item Report</title>
    <style>
        @page { margin: 32px 36px; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 10px; color: #1c1917; }
        h1 { font-size: 18px; margin: 0 0 4px; }
        .meta { color: #57534e; margin-bottom: 16px; }
        .summary { margin-bottom: 14px; }
        .summary td { border: 1px solid #d6d3d1; padding: 8px 18px; }
        .summary strong { display: block; font-size: 16px; }
        table { border-collapse: collapse; }
        .data { width: 100%; }
        .data th { background: #1c1917; color: #fff; text-align: left; padding: 6px; }
        .data td { border-bottom: 1px solid #d6d3d1; padding: 6px; vertical-align: top; }
        .data tr { page-break-inside: avoid; }
    </style>
</head>
<body>
    <h1>Lost &amp; Found Item Report</h1>
    <div class="meta">
        Findfy · Campus Lost &amp; Found<br>
        Period: {{ isset($filters['from']) ? $date($filters['from']) : 'all time' }} – {{ isset($filters['to']) ? $date($filters['to']) : $date(now()) }}
        · Type: {{ $typeLabel[$filters['type'] ?? ''] ?? 'All' }}
        · Status: {{ $statusLabel[$filters['status'] ?? ''] ?? 'All' }}
        · Category: {{ $category?->name ?? 'All' }}<br>
        Printed by {{ $user->name }} ({{ $user->isAdmin() ? 'Admin, all data' : 'own reports' }}) on {{ $date(now()) }}
    </div>

    <table class="summary">
        <tr>
            <td>Total reports<strong>{{ $items->count() }}</strong></td>
            <td>Lost items<strong>{{ $items->where('type', 'lost')->count() }}</strong></td>
            <td>Found items<strong>{{ $items->where('type', 'found')->count() }}</strong></td>
            <td>Returned<strong>{{ $items->where('status', 'returned')->count() }}</strong></td>
        </tr>
    </table>

    <table class="data">
        <thead>
            <tr>
                <th width="4%">No.</th>
                <th width="11%">Date</th>
                <th width="8%">Type</th>
                <th width="27%">Item</th>
                <th width="13%">Category</th>
                <th width="18%">Location</th>
                <th width="11%">Reporter</th>
                <th width="8%">Status</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($items as $item)
                <tr>
                    <td>{{ $loop->iteration }}</td>
                    <td>{{ $date($item->occurred_on) }}</td>
                    <td>{{ $typeLabel[$item->type] }}</td>
                    <td>{{ $item->title }}</td>
                    <td>{{ $item->category->name }}</td>
                    <td>{{ $item->location }}</td>
                    <td>{{ $item->user->name }}</td>
                    <td>{{ $statusLabel[$item->status] }}</td>
                </tr>
            @empty
                <tr><td colspan="8">No data for these filters.</td></tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
