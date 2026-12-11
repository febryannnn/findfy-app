<div align="center">

# Findfy

**Campus lost & found, until every item gets home.**

Report lost or found items, claim them with proof of ownership,<br>
and track the status until they are back with their owner.

![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)

<img src="frontend/screenshots/landing.jpg" alt="Findfy landing page" width="800">

</div>

---

## Table of contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack and architecture](#tech-stack-and-architecture)
- [Running locally](#running-locally)
- [Demo accounts](#demo-accounts)
- [Claim flow](#claim-flow)
- [REST API](#rest-api)
- [Testing](#testing)
- [Project structure](#project-structure)
- [Team](#team)

## Features

- **Lost and found reports** with photo, location, date, and a secret detail.
- **Search and filters** by keyword, type, category, status, or your own reports.
- **Claims with proof of ownership**, verified by an admin before the item is handed over.
- **Statistics dashboard**: item summary, a six-month chart, and a breakdown by category.
- **PDF reports** filtered by type, status, category, and date range.
- **Admin panel** to verify claims and manage categories and user roles.
- **Light and dark mode**, following your system setting until you pick one.
- **Responsive** on desktop and mobile.

### Roles and permissions

| Capability | Student | Admin |
|---|:---:|:---:|
| View and search items | Yes | Yes |
| Create reports | Yes | Yes |
| Edit or delete reports | Own only | All |
| Submit claims | Yes | Yes |
| Verify claims | No | Yes |
| Manage categories and users | No | Yes |
| Download PDF reports | Own data | All data |

## Screenshots

| Dashboard | Item list |
|:---:|:---:|
| <img src="frontend/screenshots/dashboard.jpg" alt="Admin dashboard"> | <img src="frontend/screenshots/daftar-barang.jpg" alt="Item list with search and filters"> |
| **Item detail** | **Claim verification** |
| <img src="frontend/screenshots/detail-barang.jpg" alt="Item detail"> | <img src="frontend/screenshots/verifikasi-klaim.jpg" alt="Claim verification by an admin"> |
| **New report** | **PDF download** |
| <img src="frontend/screenshots/form-laporan.jpg" alt="Item report form"> | <img src="frontend/screenshots/laporan-pdf.jpg" alt="PDF report download page"> |

<details>
<summary>Dark mode</summary>
<br>
<img src="frontend/screenshots/dashboard-dark.jpg" alt="Dashboard in dark mode">
</details>

<details>
<summary>Sample PDF report</summary>
<br>
<img src="frontend/screenshots/rekap-pdf.jpg" alt="Sample PDF report">
</details>

## Tech stack and architecture

| Layer | Technology |
|---|---|
| Backend | Laravel 13, Laravel Sanctum, Dompdf |
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui, Plus Jakarta Sans |
| Database | MySQL 8 |
| Testing | PHPUnit |

```mermaid
flowchart LR
    B[Browser] -->|HTTP| N["Next.js :3000"]
    N -->|Bearer token| L["Laravel REST API :8010"]
    L --> D[(MySQL)]
```

The browser never calls Laravel directly. Requests to `/api/*` are forwarded by Next.js, and the login token is stored in an `httpOnly` cookie, so client-side JavaScript cannot read it.

## Running locally

### Prerequisites

- PHP 8.3 or newer, with the `pdo_mysql` and `gd` extensions (`pdo_sqlite` for tests)
- Composer
- Node.js 20.9 or newer
- MySQL 8

### 1. Clone and create the database

```bash
git clone <repository-url> findfy
cd findfy
```

Create an empty database in MySQL:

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

Update the database connection in `backend/.env` to match your MySQL setup:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=findfy
DB_USERNAME=root
DB_PASSWORD=
```

Then create the tables with sample data and start the server:

```bash
php artisan storage:link
php artisan migrate --seed
php artisan serve --port=8010
```

### 3. Frontend

Open a new terminal in the project folder:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

## Demo accounts

Created by the seeder. All accounts use the password `password123`.

| Email | Role |
|---|---|
| `admin@findfy.test` | Admin |
| `sari@findfy.test` | Student (has one pending claim) |
| `budi@findfy.test` | Student |

> [!WARNING]
> These accounts are for local demos only. Do not run the seeder on a public server.

## Claim flow

```mermaid
stateDiagram-v2
    [*] --> pending: Student submits a claim
    pending --> approved: Admin approves
    pending --> rejected: Admin rejects
    approved --> completed: Item is handed over
    rejected --> [*]
    completed --> [*]
```

- Only **found** items with status `open` can be claimed, and not by the person who reported them.
- Each user can have only one claim per item.
- When a claim is approved, all other pending claims for that item are rejected automatically.
- The item status follows the claim: `open` → `claimed` → `returned`.

## REST API

All endpoints are prefixed with `/api`. Everything except registration, login, and public statistics requires a bearer token.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/register` · `/login` · `/logout` | Authentication |
| `GET` | `/me` | Current user |
| `GET` | `/public/stats` | Landing page statistics |
| `GET` | `/dashboard` | Dashboard statistics |
| `GET` `POST` | `/items` | List (with filters) and create reports |
| `GET` `PUT` `DELETE` | `/items/{id}` | View, update, delete |
| `POST` | `/items/{id}/resolve` | Mark a lost item as returned |
| `GET` | `/claims` | List claims |
| `POST` | `/items/{id}/claims` | Submit a claim |
| `DELETE` | `/claims/{id}` | Cancel a pending claim |
| `PATCH` | `/claims/{id}` | Verify a claim (admin) |
| `GET` | `/categories` | List categories |
| `POST` `PUT` `DELETE` | `/categories` · `/categories/{id}` | Manage categories (admin) |
| `GET` `PATCH` | `/users` · `/users/{id}` | Manage users (admin) |
| `GET` | `/reports/items.pdf` | Download PDF report |

## Testing

The backend tests cover authentication, permissions, validation, search, the claim flow, and PDF reports.

```bash
cd backend
php artisan test
```

To check the frontend build:

```bash
cd frontend
npm run build
```

## Project structure

```
findfy/
├── backend/                  Laravel REST API
│   ├── app/
│   │   ├── Http/Controllers/Api/   endpoint logic
│   │   ├── Http/Resources/         JSON response format
│   │   ├── Models/                 Eloquent models
│   │   └── Policies/               authorization rules
│   ├── database/             migrations and seeders
│   ├── resources/views/      PDF template
│   └── tests/                PHPUnit tests
└── frontend/                 Next.js app
    ├── screenshots/          images for this README
    └── src/
        ├── app/              pages and API proxy
        └── components/       UI components
```

## Team

Final Project, **Framework-Based Programming C**<br>
Department of Informatics, Institut Teknologi Sepuluh Nopember, 2026

| Student ID | Name |
|---|---|
| 5025241105 | Jason Kumarkono |
| 5025241137 | Afarrel Febryan Ghiffari Putra Andy |
