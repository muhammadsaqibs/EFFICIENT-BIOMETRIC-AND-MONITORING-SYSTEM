"""
Flask API-layer tests for the FaceShield AI engine.
Place this file in the AI-engine folder (next to app.py and test_suite.py) and run:

    pytest -v

These tests use Flask's built-in test client, so the server does not need to be running.
"""
import pytest
from app import create_app

ALLOWED_ORIGIN = "http://localhost:5000"
BLOCKED_ORIGIN = "http://malicious-site.example"


@pytest.fixture(scope="module")
def client():
    app = create_app()
    with app.test_client() as c:
        yield c


def test_health_endpoint(client):
    """UT-10: health route reports that the AI engine is running."""
    r = client.get("/health")
    assert r.status_code == 200
    assert "Running" in r.get_json()["status"]


def test_home_lists_endpoints(client):
    """UT-11: home route lists the available face-recognition endpoints."""
    r = client.get("/")
    assert r.status_code == 200
    data = r.get_json()
    assert data["name"] == "FaceShield Python AI Engine"
    assert "/api/face/verify" in data["endpoints"]
    assert "/api/face/encode" in data["endpoints"]


def test_encode_rejects_invalid_payload(client):
    """UT-12: a non-image payload must be rejected with a 4xx client error."""
    r = client.post("/api/face/encode", data="this is not an image",
                    content_type="text/plain")
    assert 400 <= r.status_code < 500


def test_verify_rejects_empty_request(client):
    """UT-13: verification without any image data must be rejected with a 4xx error."""
    r = client.post("/api/face/verify", json={})
    assert 400 <= r.status_code < 500


def _preflight(client, origin):
    return client.options(
        "/api/face/verify",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        },
    )


def test_cors_allows_backend_origin(client):
    """SEC-05: the Node.js backend origin is allowed by the CORS policy."""
    r = _preflight(client, ALLOWED_ORIGIN)
    assert r.headers.get("Access-Control-Allow-Origin") == ALLOWED_ORIGIN


def test_cors_blocks_unknown_origin(client):
    """SEC-06: an unknown origin receives no CORS permission header."""
    r = _preflight(client, BLOCKED_ORIGIN)
    assert "Access-Control-Allow-Origin" not in r.headers
