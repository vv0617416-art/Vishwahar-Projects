from app.core.security import hash_password
from app.models.user import User
from app.models.department import Department


def create_user_test_account(db_session, email, role):
    user = User(
        full_name=f"Test {role}",
        email=email,
        hashed_password=hash_password("TestPass123!"),
        role=role,
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


def get_user_test_token(client, email):
    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": "TestPass123!",
        },
    )
    assert response.status_code == 200, response.text
    return response.json()["access_token"]


def test_admin_can_create_procurement_manager(client, db_session):
    admin = create_user_test_account(
        db_session,
        "users_admin@example.com",
        "admin",
    )
    token = get_user_test_token(client, admin.email)

    response = client.post(
        "/users",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "full_name": "New Procurement Manager",
            "email": "new_manager@example.com",
            "password": "ManagerPass123!",
            "role": "procurement_manager",
        },
    )

    assert response.status_code == 201, response.text
    data = response.json()
    assert data["email"] == "new_manager@example.com"
    assert data["role"] == "procurement_manager"
    assert data["is_active"] is True


def test_non_admin_cannot_create_user(client, db_session):
    manager = create_user_test_account(
        db_session,
        "users_manager@example.com",
        "procurement_manager",
    )
    token = get_user_test_token(client, manager.email)

    response = client.post(
        "/users",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "full_name": "Another Manager",
            "email": "another_manager@example.com",
            "password": "ManagerPass123!",
            "role": "procurement_manager",
        },
    )

    assert response.status_code == 403, response.text


def test_admin_cannot_create_duplicate_email(client, db_session):
    admin = create_user_test_account(
        db_session,
        "users_duplicate_admin@example.com",
        "admin",
    )
    create_user_test_account(
        db_session,
        "duplicate_user@example.com",
        "approver",
    )
    token = get_user_test_token(client, admin.email)

    response = client.post(
        "/users",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "full_name": "Duplicate User",
            "email": "duplicate_user@example.com",
            "password": "ManagerPass123!",
            "role": "approver",
        },
    )

    assert response.status_code == 409, response.text
    assert response.json()["detail"] == "Email is already registered"


def test_admin_cannot_create_user_with_missing_department(
    client,
    db_session,
):
    admin = create_user_test_account(
        db_session,
        "users_department_admin@example.com",
        "admin",
    )
    token = get_user_test_token(client, admin.email)

    response = client.post(
        "/users",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "full_name": "Department Manager",
            "email": "department_manager@example.com",
            "password": "ManagerPass123!",
            "role": "procurement_manager",
            "department_id": 99999,
        },
    )

    assert response.status_code == 404, response.text
    assert response.json()["detail"] == "Department not found"


def test_admin_can_list_users_and_filter_by_role(client, db_session):
    admin = create_user_test_account(
        db_session,
        "users_list_admin@example.com",
        "admin",
    )
    create_user_test_account(
        db_session,
        "users_list_manager@example.com",
        "procurement_manager",
    )
    create_user_test_account(
        db_session,
        "users_list_approver@example.com",
        "approver",
    )

    token = get_user_test_token(client, admin.email)

    response = client.get(
        "/users?role=approver",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200, response.text
    data = response.json()
    assert len(data) == 1
    assert data[0]["role"] == "approver"


def test_admin_can_get_user_by_id(client, db_session):
    admin = create_user_test_account(
        db_session,
        "users_get_admin@example.com",
        "admin",
    )
    target_user = create_user_test_account(
        db_session,
        "users_get_target@example.com",
        "approver",
    )
    token = get_user_test_token(client, admin.email)

    response = client.get(
        f"/users/{target_user.id}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["id"] == target_user.id
    assert response.json()["role"] == "approver"


def test_admin_get_nonexistent_user_returns_404(client, db_session):
    admin = create_user_test_account(
        db_session,
        "users_missing_admin@example.com",
        "admin",
    )
    token = get_user_test_token(client, admin.email)

    response = client.get(
        "/users/99999",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 404, response.text
    assert response.json()["detail"] == "User not found"


def test_admin_cannot_create_user_with_password_over_72_bytes(
    client,
    db_session,
):
    admin = create_user_test_account(
        db_session,
        "users_password_admin@example.com",
        "admin",
    )
    token = get_user_test_token(client, admin.email)

    response = client.post(
        "/users",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "full_name": "Long Password User",
            "email": "long_password_user@example.com",
            "password": "A" * 73,
            "role": "approver",
        },
    )

    assert response.status_code == 422, response.text
    assert response.json()["detail"] == (
        "Password must not exceed 72 UTF-8 bytes"
    )