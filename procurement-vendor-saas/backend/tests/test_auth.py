def test_register_vendor_success(client):
    response = client.post(
        "/auth/register",
        json={
            "full_name": "Test Vendor",
            "email": "newvendor@example.com",
            "password": "TestPass123!",
            "role": "vendor",
            "company_name": "Test Supplies",
            "contact_name": "Test Vendor",
            "phone": "9876543210",
            "tax_id": "GSTTEST999",
        },
    )

    assert response.status_code in (200, 201), response.text


def test_register_duplicate_email(client):
    payload = {
        "full_name": "Test Vendor",
        "email": "duplicate@example.com",
        "password": "TestPass123!",
        "role": "vendor",
        "company_name": "Test Supplies",
        "contact_name": "Test Vendor",
        "phone": "9876543210",
        "tax_id": "GSTDUP001",
    }

    first_response = client.post(
        "/auth/register",
        json=payload,
    )

    assert first_response.status_code in (200, 201), (
        first_response.text
    )

    second_payload = {
        **payload,
        "company_name": "Another Supplies",
        "tax_id": "GSTDUP002",
    }

    second_response = client.post(
        "/auth/register",
        json=second_payload,
    )

    assert second_response.status_code == 409, (
        second_response.text
    )

    assert second_response.json()["detail"] == (
        "Email is already registered"
    )


def test_login_success(client):
    register_response = client.post(
        "/auth/register",
        json={
            "full_name": "Login Vendor",
            "email": "loginvendor@example.com",
            "password": "TestPass123!",
            "role": "vendor",
            "company_name": "Login Supplies",
            "contact_name": "Login Vendor",
            "phone": "9876543210",
            "tax_id": "GSTLOGIN001",
        },
    )

    assert register_response.status_code in (200, 201), (
        register_response.text
    )

    login_response = client.post(
        "/auth/login",
        json={
            "email": "loginvendor@example.com",
            "password": "TestPass123!",
        },
    )

    assert login_response.status_code == 200, (
        login_response.text
    )

    data = login_response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "loginvendor@example.com"
    assert data["user"]["role"] == "vendor"


def test_login_invalid_password(client):
    register_response = client.post(
        "/auth/register",
        json={
            "full_name": "Invalid Password Vendor",
            "email": "invalidpass@example.com",
            "password": "CorrectPass123!",
            "role": "vendor",
            "company_name": "Invalid Password Supplies",
            "contact_name": "Invalid Password Vendor",
            "phone": "9876543210",
            "tax_id": "GSTPASS001",
        },
    )

    assert register_response.status_code in (200, 201), (
        register_response.text
    )

    response = client.post(
        "/auth/login",
        json={
            "email": "invalidpass@example.com",
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401, response.text