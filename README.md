# Fluvia CP

Sistem informasi penjualan dan pemantauan persediaan bibit ikan patin berbasis web untuk **Barokah Farm, Bekasi**, dengan dashboard Business Intelligence.

## Struktur proyek

```text
Fluvia-CP/
├── frontend/     # Next.js, React, aset tampilan, dan tes browser
├── backend/      # FastAPI, database, seed katalog, dan tes backend
├── deploy/       # Docker Compose, Caddy, dan panduan deploy/pengujian
├── .gitignore
└── README.md
```

Source berasal dari folder kerja terakhir FE dan BE, bukan arsip ZIP lama. Nama direktori dan jalur Docker dirapikan; kode aplikasi serta aset dipertahankan. Dokumentasi dan metadata nama paket frontend disesuaikan.

## Fitur

- **Customer:** katalog/detail produk, keranjang, checkout, konfirmasi WhatsApp, pencarian status pesanan, feedback, FAQ, dan Pusat Informasi Pelanggan tanpa login.
- **Admin:** dashboard BI, produk/stok, pesanan, verifikasi pembayaran manual, feedback, konten, serta laporan penjualan/CSV.
- **Super Admin:** fungsi operasional bersama selain verifikasi pembayaran, pengelolaan akun Admin, aktivitas, pengaturan, dan backup/uji pemulihan.
- DP bibit **50%**, produk pendukung dibayar penuh pada pembayaran pertama, dan pelunasan sebelum pengiriman.
- Hanya **Admin** memverifikasi pembayaran. Pembatalan pesanan dilakukan manual sebelum ada pembayaran terverifikasi; backend mengembalikan stok sesuai aturan.
- Bibit patin satu jenis/ukuran: **3/5 inci (0,6 inci)**. ID produk lama tetap dipakai agar referensi tidak berubah.
- WhatsApp untuk komunikasi konfirmasi; pembayaran tidak memakai payment gateway.

Dashboard publik dapat memakai contoh grafik, rating, dan ulasan ketika riwayat aplikasi belum tersedia. Contoh tersebut bukan transaksi usaha yang sudah terjadi.

## Kebutuhan

| Bagian | Teknologi |
|---|---|
| Frontend | Node.js 26, Next.js 16.4.5, React 19.3.1, TypeScript |
| Backend | Python 3.12, FastAPI, Uvicorn |
| Database bawaan | SQLite |
| Opsi database | PostgreSQL; memerlukan konfigurasi dan pengujian terpisah |
| Produksi | Docker Compose dan Caddy |
| Pengujian | pytest dan Playwright |

Gunakan npm dan pip untuk memasang dependensi dari lockfile yang disertakan. `node_modules` dan `.venv` tidak dimasukkan ke GitHub; keduanya dibuat saat instalasi. Git diperlukan untuk push lewat terminal. Docker diperlukan untuk stack produksi dan tes container.

## Instalasi Windows / PowerShell

Ekstrak ZIP. Buka terminal pada folder `Fluvia-CP` yang langsung berisi `frontend`, `backend`, dan `deploy`.

### 1. Backend dan akun awal

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.lock.txt

$env:FLUVIA_ENV = "development"
$env:FLUVIA_DB_ENGINE = "sqlite"
$env:FLUVIA_DATA_DIR = Join-Path (Get-Location) "data"
$env:FLUVIA_BACKUP_DIR = Join-Path (Get-Location) "backups"
$env:FLUVIA_SECURE_COOKIE = "0"
$env:FLUVIA_ALLOWED_ORIGINS = "http://localhost:3000,http://127.0.0.1:3000"

.\.venv\Scripts\python.exe -m app.core.bootstrap --output accounts.private.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Jika `py` tidak tersedia, gunakan `python` yang menunjuk ke Python 3.12. `.env.example` backend hanya contoh; backend tidak otomatis membacanya. Variabel `$env:` di atas berlaku pada terminal tersebut. Gunakan kembali lokasi data yang sama pada terminal berikutnya.

Bootstrap hanya untuk database baru dan menolak menimpa akun yang sudah ada. Email login awal adalah `admin@fluvia.local` dan `superadmin@fluvia.local`. Password baru dibuat acak dan tersimpan pada `backend/accounts.private.txt`. Buka file tersebut secara pribadi; file diabaikan Git.

Password dan data laptop lama tidak disertakan dalam paket. Pada komputer baru, buat akun melalui bootstrap, bukan memakai password dari instalasi sebelumnya.

### 2. Frontend pada terminal kedua

Dari folder utama:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Frontend mem-proxy `/api/v1` ke backend. Contoh `.env.local` memakai `FLUVIA_API_URL=http://127.0.0.1:8000`. Jalankan backend terlebih dahulu. Jika mengganti alamat API, restart frontend; untuk build produksi, set alamat sebelum build.

| Halaman | Alamat |
|---|---|
| Customer | http://localhost:3000 |
| Login Admin | http://localhost:3000/admin/login |
| Login Super Admin | http://localhost:3000/superadmin/login |
| Dokumentasi API | http://127.0.0.1:8000/docs |
| Kesehatan database | http://127.0.0.1:8000/health/db |

### 3. Worker backup lokal (opsional)

Pada terminal backend lain, pasang variabel lingkungan yang sama seperti langkah 1, terutama direktori data/backup, lalu:

```powershell
.\.venv\Scripts\python.exe -m app.tasks.maintenance
```

Worker melakukan backup berkala dan membersihkan sesi. Pada produksi, service `maintenance` di Compose menjalankannya otomatis.

## Linux / macOS

Terminal backend dari folder utama:

```bash
cd backend
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.lock.txt
export FLUVIA_ENV=development FLUVIA_DB_ENGINE=sqlite FLUVIA_SECURE_COOKIE=0
export FLUVIA_DATA_DIR="$PWD/data" FLUVIA_BACKUP_DIR="$PWD/backups"
export FLUVIA_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
.venv/bin/python -m app.core.bootstrap --output accounts.private.txt
.venv/bin/python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Terminal frontend dari folder utama:

```bash
cd frontend
npm ci
cp .env.example .env.local
npm run dev
```

## Pengujian

Dari folder `backend`:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -q
```

Pytest memakai database sementara. Password dummy pada fixture/seeder hanya untuk lingkungan uji; akun operasional memakai password acak dari bootstrap.

Dari folder `frontend` setelah instalasi:

```powershell
npm run lint
npm run build
npm run typecheck
```

Untuk enam tes browser, ikuti [deploy/PENGUJIAN.txt](deploy/PENGUJIAN.txt). Gunakan stack dan akun uji terpisah, lalu jalankan `npm run test:e2e`. Windows memakai Edge; Linux memerlukan Chromium untuk Playwright. Jangan menjalankan tes checkout pada website/database operasional.

Pemeriksaan dalam proses penyiapan paket: **24 tes backend lulus**, dua konfigurasi Compose (produksi dan pengujian) valid, serta kode aplikasi dicocokkan dengan source terakhir. Tes browser terakhir yang tersedia adalah **6 tes lulus pada 9 Desember 2026**; browser dan build container tidak dijalankan ulang hanya untuk pengemasan.

## Deploy

Siapkan server Linux, Docker Compose, domain yang mengarah ke server, serta port 80/443. Panduan lengkap: [deploy/DEPLOY.txt](deploy/DEPLOY.txt).

Dari folder `deploy`, buat `.env`:

```powershell
Copy-Item .env.example .env
```

Ganti `DOMAIN` dengan domain milik sendiri, tanpa `https://`, lalu:

```powershell
docker compose --env-file .env config --quiet
docker compose --env-file .env build
```

Pada database server yang masih baru:

```powershell
docker compose --env-file .env run --rm --no-deps api python -m app.core.bootstrap --output /data/accounts.private.txt
```

Ambil password melalui terminal server pribadi sesuai panduan deploy, kemudian:

```powershell
docker compose --env-file .env up -d
docker compose --env-file .env ps
```

Volume menyimpan data dan backup. Jangan menghapus volume yang berisi data operasional; simpan backup di lokasi lain dan uji pemulihannya. Hosting/domain tidak termasuk dalam paket. HTTPS dan fungsi pada server publik tetap perlu diperiksa setelah pemasangan.

## Push ke GitHub Faouzik11

Buat repository kosong bernama **Fluvia-CP** di akun **Faouzik11**. Untuk langkah berikut, jangan membuat README/gitignore/license di remote terlebih dahulu, karena README dan gitignore sudah disediakan dalam paket.

Ekstrak ZIP, lalu buka terminal pada direktori yang langsung berisi README dan ketiga folder kode:

```powershell
git init
git add .
git status
git commit -m "Initial commit Fluvia CP"
git branch -M main
git remote add origin https://github.com/Faouzik11/Fluvia-CP.git
git push -u origin main
```

Gunakan akun Faouzik11 saat autentikasi. Jika Git meminta nama/email pembuat commit, isi identitas milikmu. Jika repo sudah berisi pekerjaan, clone terlebih dahulu dan gunakan branch baru; jangan force push.

Unggah isi proyek setelah diekstrak supaya kode dapat ditelusuri di GitHub. ZIP ini adalah paket unduhan, bukan pengganti susunan repository.

## Yang disertakan dan dikecualikan

Source aplikasi, aset, seed katalog, lockfile, `.env.example`, Dockerfile, Compose, serta tes disertakan.

Yang tidak disertakan: password/token/kunci privat nyata, `.env` rahasia, database/sesi/data pelanggan, backup, `node_modules`, `.venv`, `.next`, cache/log/hasil tes, laporan kuliah, wawancara, serta arsip/dokumen perubahan internal.

Database, transaksi, dan konten yang hanya tersimpan pada database laptop tidak ikut dipindahkan. Instalasi baru memakai seed katalog serta akun baru hasil bootstrap.
