<div align="center">

# Findfy

**Lost & found kampus, sampai barang kembali.**

Laporkan barang hilang atau temuan, ajukan klaim dengan bukti kepemilikan,<br>
dan lacak statusnya sampai barang kembali ke pemiliknya.

![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)

<img src="frontend/screenshots/landing.jpg" alt="Halaman depan Findfy" width="800">

</div>

---

## Daftar isi

- [Fitur](#fitur)
- [Tampilan](#tampilan)
- [Teknologi dan arsitektur](#teknologi-dan-arsitektur)
- [Menjalankan di lokal](#menjalankan-di-lokal)
- [Akun demo](#akun-demo)
- [Alur klaim](#alur-klaim)
- [REST API](#rest-api)
- [Pengujian](#pengujian)
- [Struktur proyek](#struktur-proyek)
- [Tim](#tim)

## Fitur

- **Laporan barang hilang dan temuan** lengkap dengan foto, lokasi, tanggal, dan ciri rahasia.
- **Pencarian dan filter** berdasarkan kata kunci, jenis, kategori, status, atau laporan milik sendiri.
- **Klaim dengan bukti kepemilikan** yang diverifikasi admin sebelum barang diserahkan.
- **Dashboard statistik**: ringkasan barang, grafik enam bulan terakhir, dan sebaran per kategori.
- **Rekap PDF** dengan filter jenis, status, kategori, dan rentang tanggal.
- **Panel admin** untuk verifikasi klaim, pengelolaan kategori, dan peran pengguna.
- **Responsif** di desktop maupun ponsel.

### Hak akses

| Kemampuan | Mahasiswa | Admin |
|---|:---:|:---:|
| Melihat dan mencari barang | Ya | Ya |
| Membuat laporan | Ya | Ya |
| Mengubah atau menghapus laporan | Milik sendiri | Semua |
| Mengajukan klaim | Ya | Ya |
| Memverifikasi klaim | Tidak | Ya |
| Mengelola kategori dan pengguna | Tidak | Ya |
| Mengunduh rekap PDF | Data sendiri | Semua data |

## Tampilan

| Dashboard | Daftar barang |
|:---:|:---:|
| <img src="frontend/screenshots/dashboard.jpg" alt="Dashboard admin"> | <img src="frontend/screenshots/daftar-barang.jpg" alt="Daftar barang dengan pencarian dan filter"> |
| **Detail barang** | **Verifikasi klaim** |
| <img src="frontend/screenshots/detail-barang.jpg" alt="Detail barang"> | <img src="frontend/screenshots/verifikasi-klaim.jpg" alt="Verifikasi klaim oleh admin"> |
| **Buat laporan** | **Unduh laporan** |
| <img src="frontend/screenshots/form-laporan.jpg" alt="Formulir laporan barang"> | <img src="frontend/screenshots/laporan-pdf.jpg" alt="Halaman unduh laporan PDF"> |

<details>
<summary>Contoh hasil rekap PDF</summary>
<br>
<img src="frontend/screenshots/rekap-pdf.jpg" alt="Contoh rekap PDF">
</details>

## Teknologi dan arsitektur

| Bagian | Teknologi |
|---|---|
| Backend | Laravel 13, Laravel Sanctum, Dompdf |
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Tampilan | Tailwind CSS 4, shadcn/ui, Plus Jakarta Sans |
| Database | MySQL 8 |
| Pengujian | PHPUnit |

```mermaid
flowchart LR
    B[Browser] -->|HTTP| N["Next.js :3000"]
    N -->|Bearer token| L["Laravel REST API :8010"]
    L --> D[(MySQL)]
```

Browser tidak memanggil Laravel secara langsung. Request ke `/api/*` diteruskan oleh Next.js, dan token login disimpan di cookie `httpOnly` sehingga tidak bisa dibaca JavaScript di browser.

## Menjalankan di lokal

### Prasyarat

- PHP 8.3 atau lebih baru, dengan ekstensi `pdo_mysql` dan `gd` (`pdo_sqlite` untuk test)
- Composer
- Node.js 20.9 atau lebih baru
- MySQL 8

### 1. Clone dan siapkan database

```bash
git clone <url-repository> findfy
cd findfy
```

Buat database kosong di MySQL:

```sql
CREATE DATABASE findfy CHARACTER SET utf8mb4;
```

### 2. Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Sesuaikan koneksi database di `backend/.env` dengan MySQL Anda:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=findfy
DB_USERNAME=root
DB_PASSWORD=
```

Lalu buat tabel beserta data contoh, dan jalankan server:

```bash
php artisan storage:link
php artisan migrate --seed
php artisan serve --port=8010
```

### 3. Frontend

Buka terminal baru dari folder proyek:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Buka <http://localhost:3000>.

## Akun demo

Dibuat otomatis oleh seeder. Password semua akun: `password123`.

| Email | Peran |
|---|---|
| `admin@findfy.test` | Admin |
| `sari@findfy.test` | Mahasiswa (punya satu klaim yang menunggu) |
| `budi@findfy.test` | Mahasiswa |

> [!WARNING]
> Akun ini hanya untuk demo lokal. Jangan jalankan seeder di server publik.

## Alur klaim

```mermaid
stateDiagram-v2
    [*] --> pending: Mahasiswa mengajukan klaim
    pending --> approved: Admin menyetujui
    pending --> rejected: Admin menolak
    approved --> completed: Barang diserahterimakan
    rejected --> [*]
    completed --> [*]
```

- Hanya barang **temuan** berstatus `open` yang bisa diklaim, dan bukan oleh pelapornya sendiri.
- Satu pengguna hanya punya satu klaim per barang.
- Saat satu klaim disetujui, klaim lain yang masih menunggu otomatis ditolak.
- Status barang mengikuti klaim: `open` → `claimed` → `returned`.

## REST API

Semua endpoint berawalan `/api`. Selain registrasi, login, dan statistik publik, wajib menyertakan bearer token.

| Metode | Endpoint | Keterangan |
|---|---|---|
| `POST` | `/register` · `/login` · `/logout` | Autentikasi |
| `GET` | `/me` | Pengguna aktif |
| `GET` | `/public/stats` | Statistik halaman depan |
| `GET` | `/dashboard` | Statistik dashboard |
| `GET` `POST` | `/items` | Daftar (dengan filter) dan buat laporan |
| `GET` `PUT` `DELETE` | `/items/{id}` | Detail, ubah, hapus |
| `POST` | `/items/{id}/resolve` | Tandai barang hilang sudah kembali |
| `GET` | `/claims` | Daftar klaim |
| `POST` | `/items/{id}/claims` | Ajukan klaim |
| `DELETE` | `/claims/{id}` | Batalkan klaim yang masih menunggu |
| `PATCH` | `/claims/{id}` | Verifikasi klaim (admin) |
| `GET` | `/categories` | Daftar kategori |
| `POST` `PUT` `DELETE` | `/categories` · `/categories/{id}` | Kelola kategori (admin) |
| `GET` `PATCH` | `/users` · `/users/{id}` | Kelola pengguna (admin) |
| `GET` | `/reports/items.pdf` | Unduh rekap PDF |

## Pengujian

Test backend mencakup autentikasi, hak akses, validasi, pencarian, alur klaim, dan laporan PDF.

```bash
cd backend
php artisan test
```

Pemeriksaan build frontend:

```bash
cd frontend
npm run build
```

## Struktur proyek

```
findfy/
├── backend/                  REST API Laravel
│   ├── app/
│   │   ├── Http/Controllers/Api/   logika endpoint
│   │   ├── Http/Resources/         format respons JSON
│   │   ├── Models/                 model Eloquent
│   │   └── Policies/               aturan hak akses
│   ├── database/             migrasi dan seeder
│   ├── resources/views/      template PDF
│   └── tests/                test PHPUnit
└── frontend/                 Aplikasi Next.js
    ├── screenshots/          gambar untuk README
    └── src/
        ├── app/              halaman dan penerus request API
        └── components/       komponen UI
```

## Tim

Final Project **Pemrograman Berbasis Kerangka Kerja C**<br>
Departemen Teknik Informatika, Institut Teknologi Sepuluh Nopember, 2026

| NRP | Nama |
|---|---|
| 5025241105 | Jason Kumarkono |
| 5025241137 | Afarrel Febryan Ghiffari Putra Andy |
