
def test_health_endpoint(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_authenticated_user_can_view_profile(client, seeded):
    response = client.get("/auth/me")

    assert response.status_code == 200
    assert response.json()["email"] == "test@example.com"


def test_invalid_token_is_rejected(client):
    client.headers["Authorization"] = "Bearer invalid-token"

    response = client.get("/auth/me")

    assert response.status_code == 401


def test_user_can_list_own_workspaces(client, seeded):
    response = client.get("/workspaces")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Test Workspace"


def test_non_member_cannot_access_workspace(
    client,
    seeded,
    db_session,
):
    from app.models.user import User
    from app.models.workspace import Workspace
    from app.models.workspace_member import WorkspaceMember

    outsider = User(
        full_name="Other User",
        email="other@example.com",
        hashed_password="unused",
        role="member",
        is_active=True,
    )
    db_session.add(outsider)
    db_session.commit()
    db_session.refresh(outsider)

    other_workspace = Workspace(
        name="Private Workspace",
        owner_id=outsider.id,
    )
    db_session.add(other_workspace)
    db_session.commit()
    db_session.refresh(other_workspace)

    db_session.add(
        WorkspaceMember(
            workspace_id=other_workspace.id,
            user_id=outsider.id,
            role="owner",
        )
    )
    db_session.commit()

    response = client.get(
        f"/workspaces/{other_workspace.id}"
    )

    assert response.status_code == 404


def test_duplicate_registration_is_rejected(
    client,
    seeded,
):
    response = client.post(
        "/auth/register",
        json={
            "full_name": "Duplicate User",
            "email": "test@example.com",
            "password": "StrongPass123",
        },
    )

    assert response.status_code == 409
