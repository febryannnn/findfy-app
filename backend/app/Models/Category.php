<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    public const ICONS = ['smartphone', 'laptop', 'wallet', 'key', 'id-card', 'bag', 'book', 'shirt', 'watch', 'bottle', 'package'];

    protected $fillable = ['name', 'slug', 'icon'];

    public function items(): HasMany
    {
        return $this->hasMany(Item::class);
    }
}
