from app.core.security import hash_password
from app.models.user import User
from app.models.vendor import Vendor


def create_vendor(db_session):
    user = User(
        full_name="Verification Test Vendor",
        email="verifyvendor@example.com",
        hashed_password=hash_password("TestPass123!"),
        role="vendor",
        is_active=True,
    )
    db_session.add(user)
    db_session.flush()

    vendor = Vendor(
        user_id=user.id,
        company_name="Verification Supplies",
        contact_name="Verification Test Vendor",
        phone="9876543210",
        tax_id="GSTVERIFY001",
        verification_status="pending",
    )
    db_session.add(vendor)
    db_session.commit()
    db_session.refresh(vendor)

    return user, vendor


def create_admin(db_session):
    admin = User(
        full_name="Test Admin",
        email="testadmin@example.com",
        hashed_password=hash_password("AdminPass123!"),
        role="admin",
        is_active=True,
    )
    db_session.add(admin)
    db_session.commit()
    db_session.refresh(admin)

    return admin


def get_token(client, email, password):
    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": password,
        },
    )
    assert response.status_code == 200, response.text
    return response.json()["access_token"]


def test_vendor_cannot_verify_vendor(client, db_session):
    _, target_vendor = create_vendor(db_session)

    register_response = client.post(
        "/auth/register",
        json={
            "full_name": "Another Vendor",
            "email": "anotherverify@example.com",
            "password": "TestPass123!",
            "role": "vendor",
            "company_name": "Another Supplies",
            "contact_name": "Another Vendor",
            "phone": "9876543211",
            "tax_id": "GSTVERIFY002",
        },
    )
    assert register_response.status_code in (200, 201), (
        register_response.text
    )

    token = get_token(
        client,
        "anotherverify@example.com",
        "TestPass123!",
    )

    response = client.post(
        f"/vendors/{target_vendor.id}/verify",
        headers={"Authorization": f"Bearer {token}"},
        json={"verification_status": "verified"},
    )

    assert response.status_code == 403, response.text


def test_admin_can_verify_vendor(client, db_session):
    admin = create_admin(db_session)
    _, target_vendor = create_vendor(db_session)

    token = get_token(
        client,
        admin.email,
        "AdminPass123!",
    )

    response = client.post(
        f"/vendors/{target_vendor.id}/verify",
        headers={"Authorization": f"Bearer {token}"},
        json={"verification_status": "verified"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["verification_status"] == "verified"