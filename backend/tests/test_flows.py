from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
import json
from pathlib import Path
import sqlite3
import time
from uuid import uuid4

import pytest
from app.core import akses_transaksi as auth
from app.core.request_guard import consume
from app.database import storage
from app.api.v1 import router as orders
from app.tasks.maintenance import run_once
from conftest import PASSWORD


def checkout(client, *, method="dp", items=None, request_id=None):
    return client.post("/api/v1/pesanan", json={
        "requestId": request_id or str(uuid4()), "paymentMethod": method,
        "customer": {"nama": "Pelanggan Uji", "whatsapp": "081234567890", "alamat": "Alamat uji",
                     "kota": "Tasikmalaya", "provinsi": "Jawa Barat", "area": "Pulau Jawa"},
        "items": items or [{"id": "bibit-patin-3-5-inci", "qty": 20000, "harga": 90}],
    })


def status(client, number):
    response = client.post("/api/v1/pesanan/status", json={"nomor": number, "wa": "6281234567890"})
    assert response.status_code == 200, response.text
    return response.json()


def change(client, order, action, amount=None):
    data = {"aksi": action, "statusAwal": order["status"], "nominalAwal": order.get("verifiedAmount", 0)}
    if amount is not None:
        data["totalTerverifikasi"] = amount
    return client.patch("/api/v1/admin/pesanan/" + order["nomor"], json=data)


def stock(client):
    return next(product["stok"] for product in client.get("/api/v1/produk").json() if product["id"] == "bibit-patin-3-5-inci")


def test_public_customer_dashboard_aggregates_only_completed_orders(client, login):
    before = client.get("/api/v1/informasi-pelanggan")
    assert before.status_code == 200
    assert sum(month["orders"] for month in before.json()["months"]) == 0
    order = checkout(client).json()
    pending = client.get("/api/v1/informasi-pelanggan").json()
    assert sum(month["orders"] for month in pending["months"]) == 1
    assert sum(month["bibit"] for month in pending["months"]) == 0
    assert "Pelanggan Uji" not in json.dumps(pending)
    assert "081234567890" not in json.dumps(pending)
    login()
    current = status(client, order["nomor"])
    current = change(client, current, "konfirmasi").json()
    current = change(client, current, "verifikasi", current["dibayarSekarang"]).json()
    current = change(client, current, "lanjut").json()
    current = change(client, current, "verifikasi", current["total"]).json()
    current = change(client, current, "lanjut").json()
    change(client, current, "lanjut")
    client.cookies.clear()
    done = client.get("/api/v1/informasi-pelanggan").json()
    assert sum(month["bibit"] for month in done["months"]) == 20000
    assert sum(month["sales"] for month in done["months"]) == 1800000
    assert done["categories"]["bibit"] == 1800000
    assert done["statuses"]["selesai"] == 1


@pytest.mark.parametrize("method", ["dp", "lunas"])
def test_payment_lifecycle_and_role_separation(client, login, method):
    response = checkout(client, method=method)
    assert response.status_code == 201, response.text
    order = status(client, response.json()["nomor"])
    assert order["total"] == 1_800_000
    assert order["dibayarSekarang"] == (900_000 if method == "dp" else 1_800_000)
    login("superadmin")
    assert client.get("/api/v1/admin/produk").status_code == 200
    order = change(client, order, "konfirmasi").json()
    assert change(client, order, "verifikasi", order["total"]).status_code == 403
    login()
    order = change(client, order, "verifikasi", order["dibayarSekarang"]).json()
    assert order["status"] == "pembayaran_diverifikasi"
    assert change(client, order, "batalkan").status_code == 409
    order = change(client, order, "lanjut").json()
    assert order["status"] == "diproses"
    if method == "dp":
        assert change(client, order, "lanjut").status_code == 409
        order = change(client, order, "verifikasi", order["total"]).json()
    order = change(client, order, "lanjut").json()
    assert order["status"] == "siap_dikirim"
    order = change(client, order, "lanjut").json()
    assert order["status"] == "selesai"
    assert change(client, order, "lanjut").status_code == 409
    assert client.get("/api/v1/admin/pesanan/ringkasan").json()["diterima"] == 1_800_000
    assert client.get("/api/v1/admin/dashboard").status_code == 200
    login("superadmin")
    activity = client.get("/api/v1/superadmin/aktivitas").json()
    assert any(row["action"] == "Verifikasi transfer" for row in activity["items"])


def test_supporting_goods_paid_in_full_with_dp(client):
    result = checkout(client, items=[{"id": "bibit-patin-3-5-inci", "qty": 20000}, {"id": "sanders-artemia-cysts", "qty": 1}]).json()
    assert result["total"] == 2_550_000
    assert result["dibayarSekarang"] == 1_650_000
    assert result["sisa"] == 900_000
    assert checkout(client, items=[{"id": "sanders-artemia-cysts", "qty": 1}]).status_code == 422


def test_manual_cancel_restores_stock_once_and_idempotency(client, login):
    before = stock(client)
    request_id = str(uuid4())
    result = checkout(client, request_id=request_id).json()
    repeated = checkout(client, request_id=request_id)
    assert repeated.json()["nomor"] == result["nomor"]
    assert stock(client) == before - 20000
    assert checkout(client, method="lunas", request_id=request_id).status_code == 409
    login()
    order = status(client, result["nomor"])
    assert change(client, order, "batalkan").json()["status"] == "dibatalkan"
    assert stock(client) == before
    assert change(client, order, "batalkan").status_code == 409
    assert stock(client) == before
    assert checkout(client, request_id=request_id).json()["status"] == "dibatalkan"


def test_atomic_stock_under_concurrent_checkout(client):
    with closing(auth.connect()) as db, storage.transaction(db):
        db.execute("UPDATE katalog_produk SET stock=20000 WHERE id='bibit-patin-3-5-inci'")
    with ThreadPoolExecutor(max_workers=2) as pool:
        responses = list(pool.map(lambda _: checkout(client), range(2)))
    assert sorted(response.status_code for response in responses) == [201, 422]
    assert stock(client) == 0


def test_concurrent_duplicate_checkout_reserves_once(client):
    before = stock(client)
    key = str(uuid4())
    with ThreadPoolExecutor(max_workers=2) as pool:
        responses = list(pool.map(lambda _: checkout(client, request_id=key), range(2)))
    assert [response.status_code for response in responses] == [201, 201]
    assert len({response.json()["nomor"] for response in responses}) == 1
    assert stock(client) == before - 20000


@pytest.mark.parametrize("items", [
    [{"id": "bibit-patin-3-5-inci", "qty": 19999}],
    [{"id": "bibit-patin-3-5-inci", "qty": 20001}],
    [{"id": "bibit-patin-3-5-inci", "qty": 20000, "harga": 1}],
    [{"id": "bibit-patin-3-5-inci", "qty": 20000}] * 2,
    [{"id": "bibit-patin-3-5-inci", "qty": 20000}, {"id": "unknown", "qty": 1}],
])
def test_invalid_checkout_does_not_reduce_stock(client, items):
    before = stock(client)
    assert checkout(client, items=items).status_code == 422
    assert stock(client) == before


def test_order_lookup_requires_matching_whatsapp(client):
    number = checkout(client).json()["nomor"]
    response = client.post("/api/v1/pesanan/status", json={"nomor": number, "wa": "081111111111"})
    assert response.status_code == 404
    assert "Pelanggan Uji" not in response.text
    assert status(client, number)["customer"]["nama"] == "Pelanggan Uji"


def test_auth_roles_logout_and_password_change(client, login):
    assert client.get("/api/v1/admin/produk").status_code == 401
    response = login()
    assert "HttpOnly" in response.headers["set-cookie"]
    assert "SameSite=strict" in response.headers["set-cookie"]
    assert client.get("/api/v1/superadmin/akun").status_code == 403
    assert client.get("/api/v1/superadmin/backup").status_code == 403
    assert client.put("/api/v1/admin/pengaturan/stok", json={"minimumStock": 100}).status_code == 403
    cookie = client.cookies.get("fluvia_session")
    assert client.put("/api/v1/auth/password", json={"current": PASSWORD, "newPassword": "Changed-test-only-12345"}).status_code == 204
    client.cookies.set("fluvia_session", cookie)
    assert client.get("/api/v1/auth/session").status_code == 401
    client.cookies.clear()
    assert client.post("/api/v1/auth/login", json={"email": "admin@test.local", "password": PASSWORD}).status_code == 401
    assert client.post("/api/v1/auth/login", json={"email": "admin@test.local", "password": "Changed-test-only-12345"}).status_code == 200
    cookie = client.cookies.get("fluvia_session")
    assert client.post("/api/v1/auth/logout").status_code == 204
    client.cookies.set("fluvia_session", cookie)
    assert client.get("/api/v1/auth/session").status_code == 401


def test_secure_cookie_mode(client, monkeypatch, login):
    monkeypatch.setenv("FLUVIA_SECURE_COOKIE", "1")
    assert "Secure" in login().headers["set-cookie"]


def test_security_limits_and_origin(client):
    assert client.post("/api/v1/feedback", json={}, headers={"Origin": "https://evil.example"}).status_code == 403
    assert client.post("/api/v1/feedback", json={}, headers={"Sec-Fetch-Site": "cross-site"}).status_code == 403
    assert client.post("/api/v1/feedback", content="x" * 70000, headers={"Content-Type": "application/json"}).status_code == 413
    assert client.post("/api/v1/feedback", content="{}", headers={"Content-Type": "text/plain"}).status_code == 415
    for _ in range(10):
        assert client.post("/api/v1/auth/login", json={}).status_code == 422
    blocked = client.post("/api/v1/auth/login", json={})
    assert blocked.status_code == 429
    assert int(blocked.headers["retry-after"]) > 0
    assert consume("/api/v1/auth/login", "separate-client", 1000) == 0
    assert client.get("/health").headers["x-content-type-options"] == "nosniff"


def test_product_edit_conflict_and_disabled_product(client, login):
    login()
    product = client.get("/api/v1/admin/produk").json()[0]
    payload = {**product, "stock": product["stock"] + 10}
    saved = client.put("/api/v1/admin/produk/" + product["id"], json=payload)
    assert saved.status_code == 200
    assert client.put("/api/v1/admin/produk/" + product["id"], json=payload).status_code == 409
    assert client.put("/api/v1/admin/produk/" + product["id"], json={**saved.json(), "active": False}).status_code == 200
    assert checkout(client).status_code == 422


def minimal_content(reviews=None):
    return dict(banners=[], advantages=[], steps=[], faqs=[],
        about=dict(name="Mitra", label="Tentang", title="Mitra", body="Informasi", year="", info="", image="", points=[]),
        cta=dict(label="", title="Pesan", body="Pesan bibit", button="Pesan", link="/produk", active=True),
        footer=dict(brand="Fluvia", description="Pemesanan bibit", home="/", products="/produk", faq="/faq", feedback="/feedback",
            phone="082249741795", address="Tasikmalaya", hours="", maps="", instagram="", copyright="Fluvia", shipping="Konfirmasi melalui WhatsApp"),
        featured=[], reviews=reviews or [], reviewCount="4", reviewOrder="Terbaru terlebih dahulu")


def test_cms_drafts_concurrency_and_consent(client, login):
    yes = client.post("/api/v1/feedback", json={"name": "Boleh", "comment": "Bagus", "rating": 5, "publishConsent": True}).json()["id"]
    no = client.post("/api/v1/feedback", json={"name": "Pribadi", "comment": "Privat", "rating": 4}).json()["id"]
    login()
    for key in (yes, no):
        assert client.patch(f"/api/v1/admin/feedback/{key}", json={"status": "Ditinjau"}).status_code == 200
    content = minimal_content([str(yes), str(no)])
    draft = {"content": content, "revision": 0, "mode": "draft"}
    assert client.put("/api/v1/admin/konten", json=draft).status_code == 200
    assert client.get("/api/v1/konten").json()["content"] is None
    assert client.put("/api/v1/admin/konten", json=draft).status_code == 409
    assert client.put("/api/v1/admin/konten", json={**draft, "revision": 1, "mode": "publish"}).status_code == 200
    public = client.get("/api/v1/konten").json()
    assert public["content"]["footer"]["brand"] == "Fluvia"
    assert [review["nama"] for review in public["reviews"]] == ["Boleh"]
    content["cta"]["link"] = "javascript:alert(1)"
    assert client.put("/api/v1/admin/konten", json={**draft, "revision": 2}).status_code == 422


def test_backup_restore_and_manual_only_cancellation(client, login, tmp_path):
    number = checkout(client).json()["nomor"]
    with closing(auth.connect()) as db, storage.transaction(db):
        db.execute("UPDATE pesanan SET dibuat='2020-01-01 00:00:00' WHERE nomor=?", (number,))
    login("superadmin")
    backup = client.post("/api/v1/superadmin/backup")
    assert backup.status_code == 201, backup.text
    key = backup.json()["id"]
    verified = client.post(f"/api/v1/superadmin/backup/{key}/uji", json={"nomor": number})
    assert verified.status_code == 200
    assert verified.json()["order"]["total"] == 1_800_000
    downloaded = client.get(f"/api/v1/superadmin/backup/{key}/unduh")
    output = tmp_path / "restored.sqlite3"
    output.write_bytes(downloaded.content)
    with sqlite3.connect(output) as db:
        assert db.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
        assert db.execute("SELECT count(*) FROM admin_sessions").fetchone()[0] == 0
        assert db.execute("SELECT count(*) FROM pesanan").fetchone()[0] == 1
    run_once()
    assert status(client, number)["status"] == "menunggu_konfirmasi"
    assert stock(client) == 980000


def test_deactivation_revokes_sessions(client, login):
    login()
    admin_cookie = client.cookies.get("fluvia_session")
    login("superadmin")
    assert client.put("/api/v1/superadmin/akun/admin", json={"name": "Admin", "email": "admin@test.local", "active": False}).status_code == 200
    client.cookies.clear()
    client.cookies.set("fluvia_session", admin_cookie)
    assert client.get("/api/v1/auth/session").status_code == 401


def test_production_refuses_insecure_cookie(client, monkeypatch):
    from fastapi.testclient import TestClient
    from app.main import app
    monkeypatch.setenv("FLUVIA_ENV", "production")
    monkeypatch.setenv("FLUVIA_ALLOWED_ORIGINS", "https://fluvia.example")
    monkeypatch.setenv("FLUVIA_DATA_DIR", str(auth.DB.parent))
    with pytest.raises(RuntimeError, match="FLUVIA_SECURE_COOKIE"):
        with TestClient(app):
            pass


def test_production_refuses_missing_accounts(client, monkeypatch, tmp_path):
    from fastapi.testclient import TestClient
    from app.main import app
    empty_path = tmp_path / "empty-production-check" / "fluvia.sqlite3"
    assert empty_path.resolve().is_relative_to(tmp_path.resolve()) and not empty_path.exists()
    monkeypatch.setattr(storage, "DATABASE", empty_path)
    monkeypatch.setattr(auth, "DB", empty_path)
    monkeypatch.setattr(orders, "DB_PATH", empty_path)
    monkeypatch.setenv("FLUVIA_ENV", "production")
    monkeypatch.setenv("FLUVIA_ALLOWED_ORIGINS", "https://fluvia.example")
    monkeypatch.setenv("FLUVIA_SECURE_COOKIE", "1")
    monkeypatch.setenv("FLUVIA_DATA_DIR", str(auth.DB.parent))
    with pytest.raises(RuntimeError, match="bootstrap"):
        with TestClient(app):
            pass


def test_contact_email_optional(client, login):
    login("superadmin")
    settings = client.get("/api/v1/superadmin/pengaturan").json()
    settings["email"] = ""
    assert client.put("/api/v1/superadmin/pengaturan", json={"section": "Informasi Umum", "settings": settings}).status_code == 200
    assert client.get("/api/v1/pengaturan/info").json()["email"] == ""


def test_backup_mirror_retries_after_storage_failure(client, monkeypatch, tmp_path):
    from app.tasks import maintenance
    mirror = tmp_path / "mirror"
    monkeypatch.setenv("FLUVIA_BACKUP_MIRROR", str(mirror))
    original = maintenance.shutil.copyfile
    def unavailable(*args, **kwargs):
        raise OSError("Temporary test storage failure")
    monkeypatch.setattr(maintenance.shutil, "copyfile", unavailable)
    with pytest.raises(OSError):
        maintenance.run_once()
    monkeypatch.setattr(maintenance.shutil, "copyfile", original)
    maintenance.run_once()
    assert len(list(mirror.glob("fluvia-*.sqlite3"))) == 1
