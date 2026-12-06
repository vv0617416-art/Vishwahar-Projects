from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)



def get_customer_token():
    response = client.post(
        "/auth/login",
        json={
            "email": "admin@gmail.com",
            "password": "123456",
        },
    )

    assert response.status_code == 200

    return response.json()["access_token"]


def get_auth_headers():
    token = get_customer_token()

    return {
        "Authorization": f"Bearer {token}"
    }



def test_register_user():
    response = client.post(
        "/auth/register",
        json={
            "name": "Pytest User",
            "email": "pytest_user_200@gmail.com",
            "password": "123456",
            "role": "CUSTOMER",
        },
    )

    assert response.status_code in [201, 409]


def test_login_user():
    response = client.post(
        "/auth/login",
        json={
            "email": "admin@gmail.com",
            "password": "123456",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_invalid_login():
    response = client.post(
        "/auth/login",
        json={
            "email": "admin@gmail.com",
            "password": "wrongpassword",
        },
    )

    assert response.status_code == 401




def test_get_menu():
    response = client.get("/menu")

    assert response.status_code == 200

    data = response.json()

    assert "items" in data
    assert "total" in data


def test_menu_search():
    response = client.get(
        "/menu?search=Chicken"
    )

    assert response.status_code == 200

    data = response.json()

    assert "items" in data


def test_menu_pagination():
    response = client.get(
        "/menu?page=1&limit=10"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["page"] == 1
    assert data["limit"] == 10




def test_get_cart():
    headers = get_auth_headers()

    response = client.get(
        "/cart",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert "items" in data
    assert "total" in data


def test_add_cart_item():
    headers = get_auth_headers()

    response = client.post(
        "/cart/items",
        json={
            "menu_item_id": 1,
            "quantity": 1,
        },
        headers=headers,
    )

    assert response.status_code in [201, 400]


def test_invalid_cart_quantity():
    headers = get_auth_headers()

    response = client.post(
        "/cart/items",
        json={
            "menu_item_id": 1,
            "quantity": 0,
        },
        headers=headers,
    )

    assert response.status_code in [400, 422]



def test_get_orders():
    headers = get_auth_headers()

    response = client.get(
        "/orders",
        headers=headers,
    )

    assert response.status_code == 200

    assert isinstance(
        response.json(),
        list,
    )


def test_create_order_empty_cart():
    headers = get_auth_headers()

    response = client.post(
        "/orders",
        headers=headers,
    )

    assert response.status_code in [201, 400]


def test_get_tables():
    response = client.get(
        "/reservations/tables"
    )

    assert response.status_code == 200

    assert isinstance(
        response.json(),
        list,
    )


def test_get_reservations():
    headers = get_auth_headers()

    response = client.get(
        "/reservations",
        headers=headers,
    )

    assert response.status_code == 200

    assert isinstance(
        response.json(),
        list,
    )


def test_past_reservation():
    headers = get_auth_headers()

    response = client.post(
        "/reservations",
        json={
            "table_id": 1,
            "reservation_date": "2020-01-01T19:00:00",
            "number_of_guests": 2,
        },
        headers=headers,
    )

    assert response.status_code == 400




def test_admin_analytics():
    headers = get_auth_headers()

    response = client.get(
        "/analytics/dashboard",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert "total_orders" in data
    assert "total_revenue" in data
    assert "orders_by_status" in data
    assert "top_selling_item" in data
    assert "total_reservations" in data



def test_cancelled_order_payment():
    headers = get_auth_headers()

    response = client.post(
        "/payments/create-checkout-session?order_id=2",
        headers=headers,
    )

    assert response.status_code in [400, 404]