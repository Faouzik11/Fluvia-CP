"""Initialize a local database without overwriting existing records."""
from contextlib import closing
from app.database.storage import connect, transaction, is_postgres, check_connection


def initialize():
    from app.core.akses_transaksi import ensure_accounts, import_legacy
    from app.core.request_guard import prepare as prepare_limits
    from app.api.v1.router import siapkan_tabel
    from app.api.v1.produk import seed
    from app.api.v1.aktivitas import prepare as prepare_activity
    from app.api.v1.feedback import prepare as prepare_feedback
    from app.api.v1.konten import state
    from app.api.v1.pengaturan_stok import prepare as prepare_stock
    with closing(connect()) as db, transaction(db):
        if is_postgres(db):
            check_connection()
        ensure_accounts(db)
        import_legacy(db)
        siapkan_tabel(db)
        seed(db)
        prepare_activity(db)
        prepare_feedback(db)
        state(db)
        prepare_stock(db)
        prepare_limits(db)
        if not is_postgres(db):
            db.execute("CREATE TABLE IF NOT EXISTS checkout_request(id TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, hasil TEXT NOT NULL)")


if __name__ == "__main__":
    initialize()
    print("Database FLUVIA siap.")
