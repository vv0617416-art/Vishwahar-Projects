
def test_maintenance_tasks_requires_authentication(client):
    response = client.get("/maintenance/tasks")

    assert response.status_code in (401, 403)


def test_maintenance_task_details_requires_authentication(client):
    response = client.get("/maintenance/tasks/1")

    assert response.status_code in (401, 403)
