"""Request limits shared by API workers, with bounded JSON bodies."""
from contextlib import closing
from hashlib import sha256
import logging
import os
import time

from starlette.concurrency import run_in_threadpool
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.database.storage import connect, transaction, DATABASE_ERRORS

logger = logging.getLogger(__name__)
POLICIES = {
    "/api/v1/auth/login": (10, 300),
    "/api/v1/pesanan": (10, 600),
    "/api/v1/pesanan/status": (30, 60),
    "/api/v1/feedback": (5, 600),
}


def prepare(db):
    db.execute("""CREATE TABLE IF NOT EXISTS api_rate_limits (
        key TEXT PRIMARY KEY, window_start BIGINT NOT NULL, hits INTEGER NOT NULL
    )""")


def consume(path, client, now=None):
    limit, seconds = POLICIES[path]
    now = int(time.time()) if now is None else now
    window = now - now % seconds
    key = sha256(f"{path}:{client}".encode()).hexdigest()
    with closing(connect()) as db, transaction(db):
        prepare(db)
        db.execute("DELETE FROM api_rate_limits WHERE window_start<?", (now - 86400,))
        row = db.execute("SELECT window_start,hits FROM api_rate_limits WHERE key=?", (key,)).fetchone()
        hits = row[1] if row and row[0] == window else 0
        if hits >= limit:
            return window + seconds - now
        db.execute("""INSERT INTO api_rate_limits VALUES(?,?,?)
            ON CONFLICT(key) DO UPDATE SET window_start=excluded.window_start,hits=excluded.hits""",
            (key, window, hits + 1))
    return 0


class RequestGuard:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        request = Request(scope)
        path = request.url.path
        writes = request.method not in ("GET", "HEAD", "OPTIONS")

        async def reject(code, message, headers=None):
            response = JSONResponse({"detail": message}, status_code=code,
                                    headers={"Cache-Control": "no-store", **(headers or {})})
            await response(scope, receive, send)

        if writes:
            allowed = {value.strip() for value in os.getenv("FLUVIA_ALLOWED_ORIGINS",
                "http://localhost:3000,http://127.0.0.1:3000,http://localhost:8000,http://127.0.0.1:8000").split(",")}
            origin = request.headers.get("origin")
            if (origin and origin not in allowed) or (not origin and request.headers.get("sec-fetch-site") == "cross-site"):
                return await reject(403, "Asal request tidak diizinkan.")

        if request.method == "POST" and path in POLICIES:
            try:
                wait = await run_in_threadpool(consume, path, request.client.host if request.client else "unknown")
            except DATABASE_ERRORS:
                logger.exception("Rate-limit storage unavailable")
                return await reject(503, "Layanan sedang sibuk. Coba lagi sebentar.")
            if wait:
                return await reject(429, "Terlalu banyak percobaan. Tunggu sebelum mencoba lagi.", {"Retry-After": str(wait)})

        if writes and path.startswith("/api/v1/"):
            maximum = 8 * 1024 * 1024 if path.startswith(("/api/v1/admin/", "/api/v1/superadmin/", "/api/v1/auth/profile")) else 64 * 1024
            try:
                length = int(request.headers.get("content-length", "0"))
                if length < 0:
                    raise ValueError
            except ValueError:
                return await reject(400, "Ukuran permintaan tidak valid.")
            if length > maximum:
                return await reject(413, "Data terlalu besar. Kurangi ukuran data atau gambar.")
            chunks, size = [], 0
            while True:
                message = await receive()
                if message["type"] == "http.disconnect":
                    return
                chunk = message.get("body", b"")
                size += len(chunk)
                if size > maximum:
                    return await reject(413, "Data terlalu besar. Kurangi ukuran data atau gambar.")
                chunks.append(chunk)
                if not message.get("more_body", False):
                    break
            if size and request.headers.get("content-type", "").split(";")[0].strip().lower() != "application/json":
                return await reject(415, "Gunakan format JSON.")
            body = b"".join(chunks)
            original_receive = receive
            delivered = False

            async def receive_body():
                nonlocal delivered
                if not delivered:
                    delivered = True
                    return {"type": "http.request", "body": body, "more_body": False}
                return await original_receive()

            receive = receive_body

        async def secure_send(message):
            if message["type"] == "http.response.start":
                message["headers"] = [*message.get("headers", []),
                    (b"x-content-type-options", b"nosniff"), (b"x-frame-options", b"DENY")]
            await send(message)
        await self.app(scope, receive, secure_send)
