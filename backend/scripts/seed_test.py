"""Seed disposable E2E accounts, guarded against production use."""
import os
from pathlib import Path
import secrets
import sys
from contextlib import closing

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
if os.getenv("FLUVIA_ENV") != "test":
    raise SystemExit("Seeder ini hanya boleh digunakan pada FLUVIA_ENV=test.")

from app.database.initialize import initialize
from app.core.akses_transaksi import connect, digest
from app.database.storage import transaction

initialize()
with closing(connect()) as db, transaction(db):
    if db.execute("SELECT 1 FROM admin_accounts LIMIT 1").fetchone():
        raise SystemExit("Database uji sudah memiliki akun; tidak diubah.")
    for role in ("admin", "superadmin"):
        salt = secrets.token_bytes(16)
        db.execute("""INSERT INTO admin_accounts(id,name,email,role,active,salt,hash,password_changed_at)
            VALUES(?,?,?,?,TRUE,?,?,CURRENT_TIMESTAMP)""",
            (role, role, role + "@test.local", role, salt, digest("Test-only-password-12345", salt)))
print("Akun database uji siap.")
