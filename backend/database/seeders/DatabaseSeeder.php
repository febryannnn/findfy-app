<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Item;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/** Data contoh untuk demo. Jangan dijalankan di server produksi. */
class DatabaseSeeder extends Seeder
{
    public const CATEGORIES = [
        ['Phones', 'smartphone'], ['Laptops & Accessories', 'laptop'], ['Wallets', 'wallet'], ['Keys', 'key'],
        ['ID Cards', 'id-card'], ['Bags', 'bag'], ['Books & Stationery', 'book'], ['Clothing', 'shirt'], ['Water Bottles', 'bottle'],
    ];

    public function run(): void
    {
        $admin = $this->user('Admin Findfy', 'admin@findfy.test', 'admin', null, null);
        $sari = $this->user('Sari Wulandari', 'sari@findfy.test', 'user', '5025221001', '0812-0000-0001');
        $budi = $this->user('Budi Santoso', 'budi@findfy.test', 'user', '5025221002', '0812-0000-0002');

        $categories = collect(self::CATEGORIES)
            ->mapWithKeys(fn (array $c) => [$c[0] => Category::firstOrCreate(['slug' => Str::slug($c[0])], ['name' => $c[0], 'icon' => $c[1]])]);

        if (Item::exists()) {
            return;
        }

        // [pelapor, jenis, kategori, judul, deskripsi, lokasi, hari lalu, status, ciri rahasia]
        $rows = [
            [$budi, 'found', 'Wallets', 'Brown leather wallet', 'Dark brown folding wallet, found on a table near the window.', 'Main Library, 2nd floor', 1, 'open', 'Contains a photocopy receipt and a passport photo.'],
            [$sari, 'lost', 'Keys', 'Motorbike key with a teddy keychain', 'A single motorbike key with a small grey teddy bear keychain.', 'Engineering parking lot', 2, 'open', null],
            [$budi, 'found', 'Water Bottles', 'Blue 750 ml water bottle', 'Blue stainless steel bottle with a few stickers.', 'Central Canteen', 3, 'open', 'Cat sticker on the bottom.'],
            [$budi, 'lost', 'Laptops & Accessories', '65W laptop charger', 'Black USB-C charger with a red ribbon tied around the cable.', 'Classroom IF-105', 5, 'open', null],
            [$sari, 'found', 'ID Cards', 'Student ID card', 'Student ID card in a clear plastic sleeve.', 'Campus bus stop by the Rectorate', 8, 'open', 'Last four digits of the student ID: 0419.'],
            [$sari, 'lost', 'Phones', 'Black phone with a clear case', 'Black phone in a clear case that has started to yellow.', 'Campus Mosque', 12, 'open', 'Mountain photo wallpaper.'],
            [$budi, 'found', 'Bags', 'Cream canvas tote bag', 'Tote bag with a notebook and a pencil case inside.', 'Faculty gazebo', 20, 'returned', null],
            [$sari, 'lost', 'Books & Stationery', 'Scientific calculator', 'Scientific calculator with initials written on the back in marker.', 'Physics Laboratory', 41, 'returned', null],
            [$budi, 'found', 'Clothing', 'Grey hoodie', 'Size L grey hoodie left on a chair.', 'Multipurpose Hall', 66, 'open', null],
            [$sari, 'found', 'Keys', 'Locker key number 27', 'Small key with a tag marked 27.', 'Sports Hall', 95, 'returned', null],
        ];

        foreach ($rows as [$owner, $type, $category, $title, $description, $location, $daysAgo, $status, $secret]) {
            $item = $owner->items()->create([
                'category_id' => $categories[$category]->id,
                'type' => $type,
                'title' => $title,
                'description' => $description,
                'location' => $location,
                'occurred_on' => now()->subDays($daysAgo)->toDateString(),
                'secret_detail' => $secret,
            ]);
            $item->forceFill(['status' => $status, 'created_at' => now()->subDays($daysAgo)])->save();
        }

        Item::where('title', 'Brown leather wallet')->first()->claims()->create([
            'user_id' => $sari->id,
            'proof' => 'That is my wallet. There is a photocopy receipt and a passport photo with a red background inside.',
        ]);
    }

    private function user(string $name, string $email, string $role, ?string $nim, ?string $phone): User
    {
        $user = User::firstOrNew(['email' => $email]);
        $user->fill(['name' => $name, 'password' => 'password123', 'nim' => $nim, 'phone' => $phone]);
        $user->forceFill(['role' => $role])->save();

        return $user;
    }
}
