
def test_dashboard_stats_requires_authentication(client):
    response = client.get("/dashboard/stats")

    assert response.status_code in (401, 403)


def test_dashboard_stats_with_invalid_token(client):
    response = client.get(
        "/dashboard/stats",
        headers={"Authorization": "Bearer invalid-token"},
    )

    assert response.status_code in (401, 403)
