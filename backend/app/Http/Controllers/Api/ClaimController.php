<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ClaimResource;
use App\Models\Claim;
use App\Models\Item;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ClaimController extends Controller
{
    /** Admin melihat semua klaim, mahasiswa hanya miliknya. */
    public function index(Request $request)
    {
        $filters = $request->validate(['status' => ['nullable', Rule::in(Claim::STATUSES)]]);
        $user = $request->user();

        $claims = Claim::query()
            ->with(['item', 'user'])
            ->when(! $user->isAdmin(), fn ($q) => $q->where('user_id', $user->id))
            ->when($filters['status'] ?? null, fn ($q, $v) => $q->where('status', $v))
            ->latest()
            ->latest('id')
            ->paginate(15)
            ->withQueryString();

        return ClaimResource::collection($claims);
    }

    public function store(Request $request, Item $item)
    {
        $data = $request->validate(['proof' => ['required', 'string', 'min:20', 'max:1000']]);
        $user = $request->user();

        abort_unless($item->type === 'found', 422, 'Klaim hanya untuk barang temuan.');
        abort_unless($item->status === 'open', 422, 'Barang ini sudah tidak bisa diklaim.');
        abort_if($item->user_id === $user->id, 422, 'Anda tidak bisa mengklaim laporan sendiri.');
        abort_if($item->claims()->where('user_id', $user->id)->exists(), 422, 'Anda sudah pernah mengklaim barang ini.');

        $claim = $item->claims()->create(['user_id' => $user->id, 'proof' => $data['proof']]);

        return (new ClaimResource($claim->load(['item', 'user'])))->response()->setStatusCode(201);
    }

    /** Verifikasi admin: pending -> approved|rejected, approved -> completed. */
    public function update(Request $request, Claim $claim)
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(['approved', 'rejected', 'completed'])],
            'admin_note' => ['nullable', 'string', 'max:500'],
        ]);

        DB::transaction(function () use ($request, $claim, $data) {
            // Kunci barang dulu supaya dua klaim tidak bisa disetujui bersamaan.
            $item = Item::lockForUpdate()->findOrFail($claim->item_id);
            $claim->refresh();

            $allowed = [
                'pending' => ['approved', 'rejected'],
                'approved' => ['completed'],
            ];
            abort_unless(in_array($data['status'], $allowed[$claim->status] ?? [], true), 422, 'Perubahan status klaim tidak diizinkan.');

            if ($data['status'] === 'approved') {
                abort_unless($item->status === 'open', 422, 'Barang ini sudah tidak tersedia.');
                $item->forceFill(['status' => 'claimed'])->save();

                $item->claims()->whereKeyNot($claim->id)->where('status', 'pending')->update([
                    'status' => 'rejected',
                    'admin_note' => 'Klaim lain untuk barang ini sudah disetujui.',
                    'reviewed_by' => $request->user()->id,
                    'reviewed_at' => now(),
                ]);
            }

            if ($data['status'] === 'completed') {
                $item->forceFill(['status' => 'returned'])->save();
            }

            $claim->forceFill([
                'status' => $data['status'],
                'admin_note' => $data['admin_note'] ?? $claim->admin_note,
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
            ])->save();
        });

        return new ClaimResource($claim->load(['item', 'user']));
    }

    public function destroy(Request $request, Claim $claim)
    {
        abort_unless($claim->user_id === $request->user()->id, 403, 'Bukan klaim Anda.');
        abort_unless($claim->status === 'pending', 422, 'Hanya klaim yang masih menunggu yang bisa dibatalkan.');

        $claim->delete();

        return response()->noContent();
    }
}
