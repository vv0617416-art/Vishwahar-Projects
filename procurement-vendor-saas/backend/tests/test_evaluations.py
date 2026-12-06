from datetime import datetime, timedelta, timezone
from decimal import Decimal

from app.core.security import hash_password
from app.models.user import User
from app.models.vendor import Vendor
from app.models.rfq import RFQ
from app.models.rfq_item import RFQItem
from app.models.quotation import Quotation, QuotationItem


def create_user(db_session, email, role):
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


def create_verified_vendor(db_session):
    user = User(
        full_name="Evaluation Vendor",
        email="evaluationvendor@example.com",
        hashed_password=hash_password("TestPass123!"),
        role="vendor",
        is_active=True,
    )
    db_session.add(user)
    db_session.flush()

    vendor = Vendor(
        user_id=user.id,
        company_name="Evaluation Supplies",
        contact_name="Evaluation Vendor",
        phone="9876543210",
        tax_id="GSTEVALUATION001",
        verification_status="verified",
    )
    db_session.add(vendor)
    db_session.commit()
    db_session.refresh(vendor)
    return user, vendor


def create_quotation(db_session, quotation_status="SUBMITTED"):
    manager = create_user(
        db_session,
        "evaluationmanager@example.com",
        "procurement_manager",
    )
    vendor_user, vendor = create_verified_vendor(db_session)

    rfq = RFQ(
        rfq_number="RFQ-EVALUATION001",
        title="Evaluation Test RFQ",
        description="RFQ for evaluation tests",
        created_by=manager.id,
        status="PUBLISHED",
        submission_deadline=datetime.now(timezone.utc)
        + timedelta(days=5),
        required_delivery_date=datetime.now(timezone.utc)
        + timedelta(days=10),
        terms_and_conditions="Warranty required",
    )
    db_session.add(rfq)
    db_session.flush()

    rfq_item = RFQItem(
        rfq_id=rfq.id,
        item_name="Business Laptop",
        description="Office laptop",
        quantity=10,
        unit="piece",
    )
    db_session.add(rfq_item)
    db_session.flush()

    quotation = Quotation(
        rfq_id=rfq.id,
        vendor_id=vendor.id,
        delivery_days=7,
        valid_until=datetime.now(timezone.utc)
        + timedelta(days=15),
        status=quotation_status,
        comments="Warranty included",
    )
    db_session.add(quotation)
    db_session.flush()

    quotation_item = QuotationItem(
        quotation_id=quotation.id,
        rfq_item_id=rfq_item.id,
        unit_price=Decimal("55000.00"),
        tax_rate=Decimal("18.00"),
    )
    db_session.add(quotation_item)
    db_session.commit()
    db_session.refresh(quotation)

    return manager, vendor_user, rfq, quotation


def login_and_get_token(client, email):
    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": "TestPass123!",
        },
    )
    assert response.status_code == 200, response.text
    return response.json()["access_token"]


def evaluation_payload():
    return {
        "price_score": 90,
        "delivery_score": 80,
        "compliance_score": 100,
        "comments": "Meets the requirements",
        "decision": "RECOMMENDED",
    }


def test_manager_can_evaluate_quotation(client, db_session):
    manager, _, _, quotation = create_quotation(db_session)

    token = login_and_get_token(client, manager.email)

    response = client.patch(
        f"/quotations/{quotation.id}/evaluate",
        headers={"Authorization": f"Bearer {token}"},
        json=evaluation_payload(),
    )

    assert response.status_code == 200, response.text

    data = response.json()
    assert data["quotation_id"] == quotation.id
    assert data["evaluated_by"] == manager.id
    assert data["decision"] == "RECOMMENDED"
    assert float(data["total_score"]) == 90.00
    assert data["comments"] == "Meets the requirements"


def test_vendor_cannot_evaluate_quotation(client, db_session):
    _, vendor_user, _, quotation = create_quotation(db_session)

    token = login_and_get_token(client, vendor_user.email)

    response = client.patch(
        f"/quotations/{quotation.id}/evaluate",
        headers={"Authorization": f"Bearer {token}"},
        json=evaluation_payload(),
    )

    assert response.status_code == 403, response.text


def test_evaluating_nonexistent_quotation_returns_404(
    client,
    db_session,
):
    manager = create_user(
        db_session,
        "evaluationmissing@example.com",
        "procurement_manager",
    )

    token = login_and_get_token(client, manager.email)

    response = client.patch(
        "/quotations/99999/evaluate",
        headers={"Authorization": f"Bearer {token}"},
        json=evaluation_payload(),
    )

    assert response.status_code == 404, response.text
    assert response.json()["detail"] == "Quotation not found"


def test_evaluation_rejects_score_above_100(client, db_session):
    manager, _, _, quotation = create_quotation(db_session)

    token = login_and_get_token(client, manager.email)

    payload = evaluation_payload()
    payload["price_score"] = 101

    response = client.patch(
        f"/quotations/{quotation.id}/evaluate",
        headers={"Authorization": f"Bearer {token}"},
        json=payload,
    )

    assert response.status_code == 422, response.text


def test_rejected_quotation_cannot_be_evaluated_again(
    client,
    db_session,
):
    manager, _, _, quotation = create_quotation(
        db_session,
        quotation_status="REJECTED",
    )

    token = login_and_get_token(client, manager.email)

    response = client.patch(
        f"/quotations/{quotation.id}/evaluate",
        headers={"Authorization": f"Bearer {token}"},
        json=evaluation_payload(),
    )

    assert response.status_code == 409, response.text
    assert response.json()["detail"] == (
        "This quotation can no longer be evaluated"
    )