from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_version_returns_version_and_environment():
    response = client.get("/version")

    assert response.status_code == 200
    body = response.json()
    assert "version" in body
    assert "environment" in body
