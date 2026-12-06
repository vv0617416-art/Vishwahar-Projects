from app.core.security import hash_password
from app.models.user import User
from app.models.audit_log import AuditLog


def create_audit_test_user(db_session, email, role):
    user = User(
        full_name=f"Audit Test {role}",
        email=email,
        hashed_password=hash_password("TestPass123!"),
        role=role,
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


def get_audit_test_token(client, email):
    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": "TestPass123!",
        },
    )
    assert response.status_code == 200, response.text
    return response.json()["access_token"]


def create_audit_log(db_session, user_id, entity_type, entity_id):
    log = AuditLog(
        user_id=user_id,
        action="CREATE",
        entity_type=entity_type,
        entity_id=entity_id,
        details={"source": "pytest"},
    )
    db_session.add(log)
    db_session.commit()
    db_session.refresh(log)
    return log


def test_admin_can_list_audit_logs(client, db_session):
    admin = create_audit_test_user(
        db_session,
        "audit_admin@example.com",
        "admin",
    )
    create_audit_log(
        db_session,
        admin.id,
        "PURCHASE_ORDER",
        101,
    )

    token = get_audit_test_token(client, admin.email)

    response = client.get(
        "/audit-logs/",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200, response.text
    data = response.json()
    assert len(data) == 1
    assert data[0]["entity_type"] == "PURCHASE_ORDER"
    assert data[0]["entity_id"] == 101


def test_non_admin_cannot_list_audit_logs(client, db_session):
    manager = create_audit_test_user(
        db_session,
        "audit_manager@example.com",
        "procurement_manager",
    )

    token = get_audit_test_token(client, manager.email)

    response = client.get(
        "/audit-logs/",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 403, response.text


def test_audit_logs_require_authentication(client):
    response = client.get("/audit-logs/")

    assert response.status_code in (401, 403), response.text


def test_audit_logs_can_filter_by_entity_type(
    client,
    db_session,
):
    admin = create_audit_test_user(
        db_session,
        "audit_filter_admin@example.com",
        "admin",
    )

    create_audit_log(
        db_session,
        admin.id,
        "PURCHASE_ORDER",
        201,
    )
    create_audit_log(
        db_session,
        admin.id,
        "RFQ",
        202,
    )

    token = get_audit_test_token(client, admin.email)

    response = client.get(
        "/audit-logs/?entity_type=purchase_order",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200, response.text
    data = response.json()

    assert len(data) == 1
    assert data[0]["entity_type"] == "PURCHASE_ORDER"


def test_audit_logs_can_filter_by_entity_id(
    client,
    db_session,
):
    admin = create_audit_test_user(
        db_session,
        "audit_id_admin@example.com",
        "admin",
    )

    create_audit_log(
        db_session,
        admin.id,
        "PURCHASE_ORDER",
        301,
    )
    create_audit_log(
        db_session,
        admin.id,
        "PURCHASE_ORDER",
        302,
    )

    token = get_audit_test_token(client, admin.email)

    response = client.get(
        "/audit-logs/?entity_id=302",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200, response.text
    data = response.json()

    assert len(data) == 1
    assert data[0]["entity_id"] == 302


def test_audit_logs_pagination_limit(
    client,
    db_session,
):
    admin = create_audit_test_user(
        db_session,
        "audit_page_admin@example.com",
        "admin",
    )

    for entity_id in range(401, 405):
        create_audit_log(
            db_session,
            admin.id,
            "PURCHASE_ORDER",
            entity_id,
        )

    token = get_audit_test_token(client, admin.email)

    response = client.get(
        "/audit-logs/?page=1&limit=2",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200, response.text
    assert len(response.json()) == 2
