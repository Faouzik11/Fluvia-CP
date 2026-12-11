import secrets
from contextlib import closing

import pytest
from fastapi.testclient import TestClient
from app.core import akses_transaksi as auth
from app.database import storage
from app.api.v1 import router as orders
from app.main import app

PASSWORD = "Test-only-password-12345"
SALT = secrets.token_bytes(16)
HASH = auth.digest(PASSWORD, SALT)


@pytest.fixture
def client(tmp_path, monkeypatch):
    path = tmp_path / "fluvia.sqlite3"
    assert path.resolve().is_relative_to(tmp_path.resolve())
    assert not path.exists()
    monkeypatch.setenv("FLUVIA_DATA_DIR", str(tmp_path))
    monkeypatch.delenv("FLUVIA_BACKUP_DIR", raising=False)
    monkeypatch.delenv("FLUVIA_BACKUP_MIRROR", raising=False)
    monkeypatch.setenv("FLUVIA_DB_ENGINE", "sqlite")
    monkeypatch.setenv("FLUVIA_ENV", "test")
    monkeypatch.setenv("FLUVIA_SECURE_COOKIE", "0")
    monkeypatch.setattr(storage, "DATABASE", path)
    monkeypatch.setattr(auth, "DB", path)
    monkeypatch.setattr(orders, "DB_PATH", path)
    assert auth.DB == storage.DATABASE == orders.DB_PATH == path
    with TestClient(app) as api:
        with closing(auth.connect()) as db, storage.transaction(db):
            for role in ("admin", "superadmin"):
                db.execute("""INSERT INTO admin_accounts(id,name,email,role,active,salt,hash,password_changed_at)
                    VALUES(?,?,?,?,TRUE,?,?,CURRENT_TIMESTAMP)""", (role, role, role + "@test.local", role, SALT, HASH))
        yield api


@pytest.fixture
def login(client):
    def sign_in(role="admin"):
        client.cookies.clear()
        response = client.post("/api/v1/auth/login", json={"email": role + "@test.local", "password": PASSWORD})
        assert response.status_code == 200, response.text
        return response
    return sign_in
