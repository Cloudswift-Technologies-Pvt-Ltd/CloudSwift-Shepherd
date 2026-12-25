from fastapi.testclient import TestClient

from app.core.errors import ForbiddenError, NotFoundError, UpstreamError
from app.main import create_app


def test_shepherd_errors_return_structured_json():
    app = create_app()

    @app.get("/_test/not-found")
    def raise_not_found():
        raise NotFoundError("Device not found")

    @app.get("/_test/forbidden")
    def raise_forbidden():
        raise ForbiddenError()

    @app.get("/_test/upstream")
    def raise_upstream():
        raise UpstreamError("MeshCentral unreachable")

    client = TestClient(app)

    not_found = client.get("/_test/not-found")
    assert not_found.status_code == 404
    assert not_found.json() == {"error": {"code": "not_found", "detail": "Device not found"}}

    forbidden = client.get("/_test/forbidden")
    assert forbidden.status_code == 403
    assert forbidden.json() == {"error": {"code": "forbidden", "detail": "Permission denied"}}

    upstream = client.get("/_test/upstream")
    assert upstream.status_code == 502
    assert upstream.json() == {
        "error": {"code": "upstream_error", "detail": "MeshCentral unreachable"}
    }
