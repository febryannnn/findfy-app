<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Claim extends Model
{
    public const STATUSES = ['pending', 'approved', 'rejected', 'completed'];

    protected $fillable = ['user_id', 'proof'];

    protected $attributes = ['status' => 'pending'];

    protected function casts(): array
    {
        return ['reviewed_at' => 'datetime'];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
