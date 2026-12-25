from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_ui_serves_shell_page():
    response = client.get("/ui")

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    assert "<nav>" in response.text
    assert "CloudSwift Shepherd" in response.text
