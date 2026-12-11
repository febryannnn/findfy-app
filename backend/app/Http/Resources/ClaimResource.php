<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ClaimResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isAdmin = $request->user()->isAdmin();

        return [
            'id' => $this->id,
            'status' => $this->status,
            'proof' => $this->proof,
            'admin_note' => $this->admin_note,
            'created_at' => $this->created_at->toIso8601String(),
            'reviewed_at' => $this->reviewed_at?->toIso8601String(),
            'item' => [
                'id' => $this->item->id,
                'title' => $this->item->title,
                'status' => $this->item->status,
                'location' => $this->item->location,
                'secret_detail' => $this->when($isAdmin, $this->item->secret_detail),
            ],
            'claimant' => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'nim' => $this->user->nim,
                'email' => $this->user->email,
                'phone' => $this->user->phone,
            ],
        ];
    }
}
