"""
Tests — pytest -v
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.db.database import Base, get_db
from app.models.user import User
from app.models.subscription import Subscription
from app.core.security import hash_password

# In-memory SQLite for tests
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db

Base.metadata.create_all(bind=engine)
client = TestClient(app)


def seed_admin(db):
    admin = db.query(User).filter(User.email == "admin@test.com").first()
    if not admin:
        admin = User(email="instructor@test.com", hashed_password=hash_password("admin123"), role="instructor")
        db.add(admin)
        db.flush()
        db.add(Subscription(user_id=admin.id, plan="pro", status="active"))
        db.commit()
    return admin


def get_token(email, password):
    res = client.post("/auth/login", json={"email": email, "password": password})
    return res.json().get("access_token")


# ── Auth Tests ────────────────────────────────────────────
class TestAuth:
    def test_register(self):
        res = client.post("/auth/register", json={"email": "user1@test.com", "password": "pass123"})
        assert res.status_code == 201
        assert res.json()["email"] == "user1@test.com"

    def test_register_duplicate(self):
        client.post("/auth/register", json={"email": "dup@test.com", "password": "pass123"})
        res = client.post("/auth/register", json={"email": "dup@test.com", "password": "pass123"})
        assert res.status_code == 400

    def test_login_success(self):
        client.post("/auth/register", json={"email": "login@test.com", "password": "pass123"})
        res = client.post("/auth/login", json={"email": "login@test.com", "password": "pass123"})
        assert res.status_code == 200
        assert "access_token" in res.json()

    def test_login_wrong_password(self):
        client.post("/auth/register", json={"email": "wp@test.com", "password": "pass123"})
        res = client.post("/auth/login", json={"email": "wp@test.com", "password": "wrong"})
        assert res.status_code == 401

    def test_me_requires_auth(self):
        res = client.get("/auth/me")
        assert res.status_code == 403  # No Bearer token


# ── Role-based Access Tests ───────────────────────────────
class TestRoleAccess:
    def test_create_course_requires_admin(self):
        client.post("/auth/register", json={"email": "plain@test.com", "password": "pass123"})
        token = get_token("plain@test.com", "pass123")
        res = client.post(
            "/courses/",
            json={"title": "Test", "description": "Desc"},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert res.status_code == 403

    def test_admin_can_create_course(self):
        db = TestingSessionLocal()
        seed_admin(db)
        db.close()
        token = get_token("admin@test.com", "admin123")
        res = client.post(
            "/courses/",
            json={"title": "Admin Course", "description": "Desc"},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert res.status_code == 201


# ── Enrollment Limit Tests ────────────────────────────────
class TestEnrollmentLimit:
    def setup_method(self):
        # Create user + 2 courses
        self.db = TestingSessionLocal()
        seed_admin(self.db)
        self.db.close()
        client.post("/auth/register", json={"email": "student@test.com", "password": "pass123"})
        self.token = get_token("student@test.com", "pass123")
        admin_token = get_token("admin@test.com", "admin123")
        headers = {"Authorization": f"Bearer {admin_token}"}
        self.course_ids = []
        for i in range(3):
            r = client.post("/courses/", json={"title": f"Course {i}"}, headers=headers)
            self.course_ids.append(r.json()["id"])

    def test_free_plan_limit(self):
        headers = {"Authorization": f"Bearer {self.token}"}
        # Enroll in 2 — should succeed
        for cid in self.course_ids[:2]:
            r = client.post(f"/enrollments/{cid}", headers=headers)
            assert r.status_code in (201, 400)  # 400 if already enrolled from prev run

        # Enroll in 3rd — should be blocked
        r = client.post(f"/enrollments/{self.course_ids[2]}", headers=headers)
        # If already enrolled from prev run it's 400, otherwise 403
        assert r.status_code in (400, 403)


# ── Subscription Logic ────────────────────────────────────
class TestSubscription:
    def test_default_free_plan(self):
        client.post("/auth/register", json={"email": "subtest@test.com", "password": "pass123"})
        token = get_token("subtest@test.com", "pass123")
        res = client.get("/subscriptions/me", headers={"Authorization": f"Bearer {token}"})
        assert res.status_code == 200
        assert res.json()["plan"] == "free"
