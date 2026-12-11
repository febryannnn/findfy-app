<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/** Isi awal server publik: kategori dan satu admin, tanpa akun demo. Aman dijalankan berulang. */
class ProductionSeeder extends Seeder
{
    public function run(): void
    {
        // Hanya saat masih kosong, supaya kategori yang dihapus admin tidak muncul lagi.
        if (! Category::exists()) {
            foreach (DatabaseSeeder::CATEGORIES as [$name, $icon]) {
                Category::create(['name' => $name, 'slug' => Str::slug($name), 'icon' => $icon]);
            }
        }

        $email = config('findfy.admin_email');
        $password = (string) config('findfy.admin_password');

        if (! $email || User::where('email', $email)->exists()) {
            return;
        }

        if (strlen($password) < 12) {
            $this->command?->warn('Admin tidak dibuat: ADMIN_PASSWORD minimal 12 karakter.');

            return;
        }

        User::create(['name' => 'Admin Findfy', 'email' => $email, 'password' => $password])
            ->forceFill(['role' => 'admin'])
            ->save();
    }
}
