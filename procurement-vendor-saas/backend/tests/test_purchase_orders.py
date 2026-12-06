from datetime import datetime, timedelta, timezone
from decimal import Decimal

from app.models.user import User
from app.models.vendor import Vendor
from app.models.rfq import RFQ
from app.models.rfq_item import RFQItem
from app.models.quotation import Quotation, QuotationItem
from app.models.evaluation_score import EvaluationScore
from app.core.security import hash_password


def create_po_test_user(db_session, email, role):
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


def create_po_test_quotation(
    db_session,
    decision="RECOMMENDED",
):
    manager = create_po_test_user(
        db_session,
        "po_test_manager@example.com",
        "procurement_manager",
    )

    vendor_user = User(
        full_name="PO Test Vendor",
        email="po_test_vendor@example.com",
        hashed_password=hash_password("TestPass123!"),
        role="vendor",
        is_active=True,
    )
    db_session.add(vendor_user)
    db_session.flush()

    vendor = Vendor(
        user_id=vendor_user.id,
        company_name="PO Test Supplies",
        contact_name="PO Test Vendor",
        phone="9876543210",
        tax_id="GSTPOTEST001",
        verification_status="verified",
    )
    db_session.add(vendor)
    db_session.flush()

    rfq = RFQ(
        rfq_number="RFQ-POTEST001",
        title="Purchase Order Test RFQ",
        description="Test RFQ",
        created_by=manager.id,
        status="CLOSED",
        submission_deadline=datetime.now(timezone.utc)
        + timedelta(days=2),
        required_delivery_date=datetime.now(timezone.utc)
        + timedelta(days=10),
        terms_and_conditions="Standard terms",
    )
    db_session.add(rfq)
    db_session.flush()

    rfq_item = RFQItem(
        rfq_id=rfq.id,
        item_name="Laptop",
        description="Business laptop",
        quantity=Decimal("2.00"),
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
        status=decision,
        comments="Test quotation",
    )
    db_session.add(quotation)
    db_session.flush()

    quotation_item = QuotationItem(
        quotation_id=quotation.id,
        rfq_item_id=rfq_item.id,
        unit_price=Decimal("1000.00"),
        tax_rate=Decimal("18.00"),
    )
    db_session.add(quotation_item)

    evaluation = EvaluationScore(
        quotation_id=quotation.id,
        evaluated_by=manager.id,
        price_score=Decimal("90"),
        delivery_score=Decimal("85"),
        compliance_score=Decimal("95"),
        total_score=Decimal("90.00"),
        comments="Test evaluation",
        decision=decision,
    )
    db_session.add(evaluation)
    db_session.commit()
    db_session.refresh(quotation)

    return manager, quotation


def po_test_login(client, email):
    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": "TestPass123!",
        },
    )
    assert response.status_code == 200, response.text
    return response.json()["access_token"]


def test_manager_can_create_purchase_order(client, db_session):
    manager, quotation = create_po_test_quotation(db_session)

    token = po_test_login(client, manager.email)

    response = client.post(
        "/purchase-orders/",
        headers={"Authorization": f"Bearer {token}"},
        json={"quotation_id": quotation.id},
    )

    assert response.status_code == 201, response.text

    data = response.json()
    assert data["quotation_id"] == quotation.id
    assert data["status"] == "PENDING_APPROVAL"
    assert data["po_number"].startswith("PO-")


def test_purchase_order_amounts_are_calculated_correctly(
    client,
    db_session,
):
    manager, quotation = create_po_test_quotation(db_session)

    token = po_test_login(client, manager.email)

    response = client.post(
        "/purchase-orders/",
        headers={"Authorization": f"Bearer {token}"},
        json={"quotation_id": quotation.id},
    )

    assert response.status_code == 201, response.text

    data = response.json()
    assert Decimal(str(data["subtotal"])) == Decimal("2000.00")
    assert Decimal(str(data["tax_amount"])) == Decimal("360.00")
    assert Decimal(str(data["grand_total"])) == Decimal("2360.00")


def test_non_recommended_quotation_cannot_create_purchase_order(
    client,
    db_session,
):
    manager, quotation = create_po_test_quotation(
        db_session,
        decision="SHORTLISTED",
    )

    token = po_test_login(client, manager.email)

    response = client.post(
        "/purchase-orders/",
        headers={"Authorization": f"Bearer {token}"},
        json={"quotation_id": quotation.id},
    )

    assert response.status_code == 409, response.text
    assert response.json()["detail"] == (
        "Only recommended quotations can become purchase orders"
    )


def test_nonexistent_quotation_cannot_create_purchase_order(
    client,
    db_session,
):
    manager = create_po_test_user(
        db_session,
        "po_missing_manager@example.com",
        "procurement_manager",
    )

    token = po_test_login(client, manager.email)

    response = client.post(
        "/purchase-orders/",
        headers={"Authorization": f"Bearer {token}"},
        json={"quotation_id": 99999},
    )

    assert response.status_code == 404, response.text
    assert response.json()["detail"] == "Quotation not found"