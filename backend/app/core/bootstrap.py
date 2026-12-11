"""Create initial local accounts once; credentials never go to console or logs."""
import argparse
from contextlib import closing
from pathlib import Path
import os
import re
import secrets

from app.core.akses_transaksi import connect, digest
from app.database.initialize import initialize
from app.database.storage import transaction


def bootstrap(output, admin_email="admin@fluvia.local", superadmin_email="superadmin@fluvia.local"):
    emails = [admin_email.strip().lower(), superadmin_email.strip().lower()]
    if len(set(emails)) != 2 or any(len(email) > 254 or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email) for email in emails):
        raise ValueError("Gunakan dua alamat email login yang berbeda dan valid.")
    output = Path(output).resolve()
    if output.exists():
        raise ValueError("File kredensial sudah ada; tidak ditimpa.")
    initialize()
    accounts = []
    for email, role in zip(emails, ("admin", "superadmin")):
        password, salt = secrets.token_urlsafe(24), secrets.token_bytes(16)
        accounts.append((email, role, password, salt, digest(password, salt)))
    created_file = False
    try:
        with closing(connect()) as db, transaction(db):
            if db.execute("SELECT 1 FROM admin_accounts LIMIT 1").fetchone():
                raise ValueError("Akun sudah ada. Gunakan pengelolaan akun atau CLI reset; bootstrap tidak mengubah akun lama.")
            for email, role, password, salt, hashed in accounts:
                db.execute("""INSERT INTO admin_accounts(id,name,email,role,active,salt,hash,password_changed_at)
                    VALUES(?,?,?,?,TRUE,?,?,CURRENT_TIMESTAMP)""",
                    (secrets.token_hex(16), "Admin FLUVIA" if role == "admin" else "Super Admin", email, role, salt, hashed))
            fd = os.open(output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
            created_file = True
            with os.fdopen(fd, "w", encoding="utf8") as stream:
                stream.write("AKUN FLUVIA — RAHASIA\nSimpan di password manager. Jangan unggah file ini ke hosting, Git, atau laporan.\n\n")
                for email, role, password, _, _ in accounts:
                    stream.write(f"Peran: {role}\nEmail login: {email}\nPassword: {password}\n\n")
                stream.write("Alamat .local adalah identitas login internal; tidak digunakan untuk mengirim email.\n")
    except Exception:
        if created_file:
            output.unlink(missing_ok=True)
        raise
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--admin-email", default="admin@fluvia.local")
    parser.add_argument("--superadmin-email", default="superadmin@fluvia.local")
    args = parser.parse_args()
    try:
        path = bootstrap(args.output, args.admin_email, args.superadmin_email)
    except ValueError as error:
        parser.exit(1, str(error) + "\n")
    print(f"Dua akun dibuat. Kredensial tersimpan hanya di: {path}")


if __name__ == "__main__":
    main()
