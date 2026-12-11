@php
    $typeLabel = ['lost' => 'Hilang', 'found' => 'Temuan'];
    $statusLabel = ['open' => 'Terbuka', 'claimed' => 'Diklaim', 'returned' => 'Kembali'];
    $date = fn ($value) => \Illuminate\Support\Carbon::parse($value)->locale('id')->translatedFormat('d M Y');
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Rekap Barang Findfy</title>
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
    <h1>Rekap Barang Hilang &amp; Temuan</h1>
    <div class="meta">
        Findfy · Lost &amp; Found Kampus<br>
        Periode: {{ isset($filters['from']) ? $date($filters['from']) : 'awal data' }} – {{ isset($filters['to']) ? $date($filters['to']) : $date(now()) }}
        · Jenis: {{ $typeLabel[$filters['type'] ?? ''] ?? 'Semua' }}
        · Status: {{ $statusLabel[$filters['status'] ?? ''] ?? 'Semua' }}
        · Kategori: {{ $category?->name ?? 'Semua' }}<br>
        Dicetak oleh {{ $user->name }} ({{ $user->isAdmin() ? 'Admin, seluruh data' : 'laporan milik sendiri' }}) pada {{ $date(now()) }}
    </div>

    <table class="summary">
        <tr>
            <td>Total laporan<strong>{{ $items->count() }}</strong></td>
            <td>Barang hilang<strong>{{ $items->where('type', 'lost')->count() }}</strong></td>
            <td>Barang temuan<strong>{{ $items->where('type', 'found')->count() }}</strong></td>
            <td>Sudah kembali<strong>{{ $items->where('status', 'returned')->count() }}</strong></td>
        </tr>
    </table>

    <table class="data">
        <thead>
            <tr>
                <th width="4%">No</th>
                <th width="11%">Tanggal</th>
                <th width="8%">Jenis</th>
                <th width="27%">Barang</th>
                <th width="13%">Kategori</th>
                <th width="18%">Lokasi</th>
                <th width="11%">Pelapor</th>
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
                <tr><td colspan="8">Tidak ada data untuk filter ini.</td></tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
