import os
from contextlib import asynccontextmanager, closing

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from app.database.storage import DATABASE_ERRORS, check_connection, engine, connect
from app.database.initialize import initialize
from app.core.request_guard import RequestGuard
from starlette.concurrency import run_in_threadpool
from app.api.v1.aktivitas import router as aktivitas_router
from app.api.v1.auth import router as auth_router
from app.api.v1.backup import router as backup_router
from app.api.v1.dashboard import router as dashboard_router
from app.api.v1.feedback import router as feedback_router
from app.api.v1.informasi_pelanggan import router as informasi_pelanggan_router
from app.api.v1.konten import router as konten_router
from app.api.v1.pengaturan import router as settings_router
from app.api.v1.pengaturan_stok import router as pengaturan_stok_router
from app.api.v1.produk import router as produk_router
from app.api.v1.router import router
from app.api.v1.transaksi import router as transaksi_router

@asynccontextmanager
async def lifespan(app):
    production = os.getenv("FLUVIA_ENV") == "production"
    if production:
        origins = os.getenv("FLUVIA_ALLOWED_ORIGINS", "").split(",")
        if os.getenv("FLUVIA_SECURE_COOKIE") != "1" or not all(origin.strip().startswith("https://") for origin in origins):
            raise RuntimeError("Produksi memerlukan FLUVIA_SECURE_COOKIE=1 dan FLUVIA_ALLOWED_ORIGINS HTTPS.")
        if engine() == "sqlite" and not os.getenv("FLUVIA_DATA_DIR"):
            raise RuntimeError("Atur FLUVIA_DATA_DIR ke penyimpanan persisten untuk produksi.")
    await run_in_threadpool(initialize)
    if production:
        with closing(connect()) as db:
            roles = {row[0] for row in db.execute("SELECT role FROM admin_accounts WHERE active=TRUE")}
        if not {"admin", "superadmin"} <= roles:
            raise RuntimeError("Buat akun Admin dan Super Admin dengan app.core.bootstrap sebelum memulai produksi.")
    yield


app = FastAPI(title="FLUVIA API", lifespan=lifespan,
              docs_url=None if os.getenv("FLUVIA_ENV") == "production" else "/docs",
              redoc_url=None if os.getenv("FLUVIA_ENV") == "production" else "/redoc")
app.add_middleware(RequestGuard)
for api in (router, transaksi_router, produk_router, auth_router, feedback_router, konten_router, aktivitas_router, pengaturan_stok_router, backup_router, settings_router, dashboard_router, informasi_pelanggan_router):
    app.include_router(api)


@app.get("/health")
def health():
    return {"status": "ok"}



@app.get("/health/db")
def database_health():
    try:
        check_connection()
        return {"status": "ok", "engine": engine()}
    except DATABASE_ERRORS as error:
        raise HTTPException(503, "Koneksi database atau skema belum siap.") from error
