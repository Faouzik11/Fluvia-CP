# Fluvia CP - Backend

API FastAPI dengan SQLite dan opsi PostgreSQL.
Panduan lengkap: [README utama](../README.md).

Dependensi terkunci: requirements.lock.txt. Tes: requirements-dev.txt.
Bootstrap: python -m app.core.bootstrap --output accounts.private.txt.
Jalankan bootstrap hanya pada database baru; akun lama tidak ditimpa.
Password acak hanya disimpan pada file privat yang diabaikan Git.

API: python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000.
Kesehatan: /health dan /health/db. Dokumentasi API: /docs.
Worker: python -m app.tasks.maintenance; gunakan pengaturan data/backup yang sama.
Pengujian: python -m pytest -q dengan dependensi requirements-dev.txt.
