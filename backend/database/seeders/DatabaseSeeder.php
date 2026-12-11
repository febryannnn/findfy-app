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
    public function run(): void
    {
        $admin = $this->user('Admin Findfy', 'admin@findfy.test', 'admin', null, null);
        $sari = $this->user('Sari Wulandari', 'sari@findfy.test', 'user', '5025221001', '0812-0000-0001');
        $budi = $this->user('Budi Santoso', 'budi@findfy.test', 'user', '5025221002', '0812-0000-0002');

        $categories = collect([
            ['Ponsel', 'smartphone'], ['Laptop & Aksesori', 'laptop'], ['Dompet', 'wallet'], ['Kunci', 'key'],
            ['Kartu Identitas', 'id-card'], ['Tas', 'bag'], ['Buku & Alat Tulis', 'book'], ['Pakaian', 'shirt'], ['Botol Minum', 'bottle'],
        ])->mapWithKeys(fn (array $c) => [$c[0] => Category::firstOrCreate(['slug' => Str::slug($c[0])], ['name' => $c[0], 'icon' => $c[1]])]);

        if (Item::exists()) {
            return;
        }

        // [pelapor, jenis, kategori, judul, deskripsi, lokasi, hari lalu, status, ciri rahasia]
        $rows = [
            [$budi, 'found', 'Dompet', 'Dompet kulit cokelat', 'Dompet lipat warna cokelat tua, ditemukan di meja dekat jendela.', 'Perpustakaan Pusat lantai 2', 1, 'open', 'Ada struk fotokopi dan foto ukuran 3x4 di dalamnya.'],
            [$sari, 'lost', 'Kunci', 'Kunci motor gantungan boneka', 'Satu kunci motor dengan gantungan boneka beruang kecil warna abu-abu.', 'Parkiran Gedung Teknik', 2, 'open', null],
            [$budi, 'found', 'Botol Minum', 'Botol minum biru 750 ml', 'Botol stainless warna biru dengan beberapa stiker.', 'Kantin Pusat', 3, 'open', 'Stiker bergambar kucing di bagian bawah.'],
            [$budi, 'lost', 'Laptop & Aksesori', 'Charger laptop 65W', 'Charger USB-C warna hitam, kabelnya diikat pita merah.', 'Ruang Kelas IF-105', 5, 'open', null],
            [$sari, 'found', 'Kartu Identitas', 'Kartu mahasiswa', 'Kartu tanda mahasiswa di dalam sarung plastik bening.', 'Halte kampus depan Rektorat', 8, 'open', 'Empat angka terakhir NIM: 0419.'],
            [$sari, 'lost', 'Ponsel', 'Ponsel hitam casing transparan', 'Ponsel warna hitam, casing transparan yang sudah agak menguning.', 'Masjid Kampus', 12, 'open', 'Wallpaper foto gunung.'],
            [$budi, 'found', 'Tas', 'Tote bag kanvas krem', 'Tote bag berisi buku catatan dan kotak pensil.', 'Gazebo Fakultas', 20, 'returned', null],
            [$sari, 'lost', 'Buku & Alat Tulis', 'Kalkulator ilmiah', 'Kalkulator ilmiah dengan inisial ditulis spidol di bagian belakang.', 'Laboratorium Fisika', 41, 'returned', null],
            [$budi, 'found', 'Pakaian', 'Jaket hoodie abu-abu', 'Hoodie abu-abu ukuran L, tertinggal di kursi.', 'Aula Serbaguna', 66, 'open', null],
            [$sari, 'found', 'Kunci', 'Kunci loker nomor 27', 'Kunci kecil dengan label angka 27.', 'Gedung Olahraga', 95, 'returned', null],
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

        Item::where('title', 'Dompet kulit cokelat')->first()->claims()->create([
            'user_id' => $sari->id,
            'proof' => 'Itu dompet saya. Di dalamnya ada struk fotokopi dan pas foto 3x4 latar merah.',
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
