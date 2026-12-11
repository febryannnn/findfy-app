<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $viewer = $request->user();
        $manages = $viewer->isAdmin() || $this->user_id === $viewer->id;
        $myClaim = $this->relationLoaded('claims') ? $this->claims->firstWhere('user_id', $viewer->id) : null;
        $seesContact = $manages || in_array($myClaim?->status, ['approved', 'completed'], true);

        return [
            'id' => $this->id,
            'type' => $this->type,
            'status' => $this->status,
            'title' => $this->title,
            'description' => $this->description,
            'location' => $this->location,
            'occurred_on' => $this->occurred_on->format('Y-m-d'),
            'image_url' => $this->image_path ? $this->imageUrl() : null,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'reporter' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $seesContact ? $this->user->email : null,
                'phone' => $seesContact ? $this->user->phone : null,
            ]),
            'secret_detail' => $this->when($manages, $this->secret_detail),
            'can_manage' => $manages,
            'is_mine' => $this->user_id === $viewer->id,
            'my_claim' => $myClaim ? [
                'id' => $myClaim->id,
                'status' => $myClaim->status,
                'admin_note' => $myClaim->admin_note,
            ] : null,
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }

    private function imageUrl(): string
    {
        $disk = config('filesystems.uploads');

        // Foto lokal disajikan lewat rewrite /storage di Next.js.
        return $disk === 'public' ? '/storage/'.$this->image_path : Storage::disk($disk)->url($this->image_path);
    }
}
