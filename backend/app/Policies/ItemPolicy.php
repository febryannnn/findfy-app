<?php

namespace App\Policies;

use App\Models\Item;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class ItemPolicy
{
    public function update(User $user, Item $item): bool
    {
        return $user->isAdmin() || $item->user_id === $user->id;
    }

    public function delete(User $user, Item $item): Response
    {
        if ($user->isAdmin()) {
            return Response::allow();
        }

        if ($item->user_id !== $user->id) {
            return Response::deny('Anda hanya bisa menghapus laporan milik sendiri.');
        }

        return $item->claims()->whereIn('status', ['approved', 'completed'])->exists()
            ? Response::deny('Laporan dengan klaim yang sudah disetujui tidak bisa dihapus.')
            : Response::allow();
    }
}
