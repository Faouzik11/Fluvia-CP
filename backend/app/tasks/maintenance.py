"""Daily backups and expired-session cleanup. Orders are NEVER auto-cancelled."""
import argparse
from contextlib import closing
import logging
import os
from pathlib import Path
import shutil
import time

from fastapi import Response
from app.database.initialize import initialize
from app.database.storage import connect, transaction
from app.api.v1.backup import create_backup, directory, file_extension

logger = logging.getLogger(__name__)


def run_once(now=None):
    initialize()
    now = int(time.time()) if now is None else now
    with closing(connect()) as db, transaction(db):
        db.execute("DELETE FROM admin_sessions WHERE expires<=?", (now,))
        db.execute("DELETE FROM api_rate_limits WHERE window_start<?", (now - 86400,))
    root = directory()
    latest_path = max(root.glob(f"fluvia-*{file_extension()}"), key=lambda path: path.stat().st_mtime, default=None)
    latest = latest_path.stat().st_mtime if latest_path else 0
    result = create_backup(Response()) if now - latest >= 86400 else None
    source = root / result["filename"] if result else latest_path
    mirror = os.getenv("FLUVIA_BACKUP_MIRROR")
    if mirror and source:
        destination = Path(mirror).resolve()
        if destination == root.resolve():
            raise ValueError("Lokasi salinan backup harus berbeda dari folder backup utama.")
        destination.mkdir(mode=0o700, parents=True, exist_ok=True)
        target = destination / source.name
        if not target.exists() or target.stat().st_size != source.stat().st_size:
            pending = destination / (source.name + ".pending")
            shutil.copyfile(source, pending)
            pending.replace(target)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--once", action="store_true")
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO)
    while True:
        try:
            result = run_once()
            if result:
                logger.info("Backup selesai: %s", result["filename"])
        except Exception:
            logger.exception("Pemeliharaan gagal; periksa penyimpanan dan database")
            if args.once:
                raise
        if args.once:
            break
        time.sleep(300)


if __name__ == "__main__":
    main()
