# Fluvia CP - Frontend

Next.js/React untuk Customer, Admin, dan Super Admin.

Panduan lengkap: [README utama](../README.md).

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Backend harus berjalan di http://127.0.0.1:8000. Buka http://localhost:3000.
Konfigurasi API: FLUVIA_API_URL pada .env.local. Ubah nilainya sebelum build.
Pemeriksaan: npm run lint, npm run build, npm run typecheck.
Tes browser: ../deploy/PENGUJIAN.txt.
