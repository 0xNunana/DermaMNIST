import io
import pytest
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture(scope="module")
def client():
    # Entering the client runs the app's startup, which is where the model is loaded.
    with TestClient(app) as c:
        yield c

def generate_mock_image_bytes():
    img = Image.new("RGB", (28, 28), color=(128, 64, 64))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()

def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
    assert response.json()["model_loaded"] is True

def test_predict_valid_image(client):
    image_bytes = generate_mock_image_bytes()
    response = client.post(
        "/predict",
        files={"file": ("test.jpg", image_bytes, "image/jpeg")}
    )
    assert response.status_code == 200
    data = response.json()
    assert "prediction" in data
    assert len(data["probabilities"]) == 7
    assert data["confidence"] >= 0.0 and data["confidence"] <= 1.0

def test_predict_invalid_file_type(client):
    response = client.post(
        "/predict",
        files={"file": ("test.txt", b"not-an-image", "text/plain")}
    )
    assert response.status_code == 415

def test_predict_undecodable_image(client):
    response = client.post(
        "/predict",
        files={"file": ("broken.png", b"not-an-image", "image/png")}
    )
    assert response.status_code == 400

def test_predict_oversized_file(client):
    response = client.post(
        "/predict",
        files={"file": ("large.png", b"0" * (10 * 1024 * 1024 + 1), "image/png")}
    )
    assert response.status_code == 413

def test_predict_without_model(client, monkeypatch):
    monkeypatch.setattr("app.main.MODEL", None)
    response = client.post(
        "/predict",
        files={"file": ("test.jpg", generate_mock_image_bytes(), "image/jpeg")}
    )
    assert response.status_code == 503
