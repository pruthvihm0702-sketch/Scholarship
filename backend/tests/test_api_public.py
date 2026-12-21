import pytest


def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"


def test_get_schemes_list(client):
    response = client.get("/api/schemes")
    assert response.status_code == 200
    data = response.json()
    assert "total" in data
    assert "items" in data
    assert data["total"] > 0
    # Check item structure
    first = data["items"][0]
    assert "code" in first
    assert "title" in first
    assert "authority_name" in first
    assert "data_confidence" in first


def test_get_schemes_search(client):
    response = client.get("/api/schemes?q=Karnataka")
    assert response.status_code == 200
    data = response.json()
    assert any("Karnataka" in s["title"] or "Karnataka" in s["short_description"] for s in data["items"])


def test_get_schemes_filter_state(client):
    response = client.get("/api/schemes?state=Karnataka")
    assert response.status_code == 200
    data = response.json()
    for item in data["items"]:
        assert item["state"] in ["Karnataka", "All-India"]


def test_get_scheme_by_code(client):
    response = client.get("/api/schemes/KA-SSP-SCST-POSTMATRIC")
    assert response.status_code == 200
    data = response.json()
    assert data["code"] == "KA-SSP-SCST-POSTMATRIC"
    assert "authority" in data
    assert len(data["rules"]) > 0
    assert len(data["documents"]) > 0
    assert len(data["benefits"]) > 0


def test_get_scheme_not_found(client):
    response = client.get("/api/schemes/NON_EXISTENT_CODE_1234")
    assert response.status_code == 404


def test_get_featured_schemes(client):
    response = client.get("/api/schemes/featured")
    assert response.status_code == 200
    schemes = response.json()
    assert len(schemes) > 0
    # All featured schemes must have verified_official confidence
    assert all(s["data_confidence"] == "verified_official" for s in schemes)


def test_get_filter_metadata(client):
    response = client.get("/api/schemes/metadata/filters")
    assert response.status_code == 200
    data = response.json()
    assert "states" in data
    assert "education_levels" in data
    assert "categories" in data
    assert "authorities" in data


def test_serves_frontend_index_and_spa_fallback(client):
    root_res = client.get("/")
    assert root_res.status_code == 200
    assert "text/html" in root_res.headers.get("content-type", "")

    spa_res = client.get("/check")
    assert spa_res.status_code == 200
    assert "text/html" in spa_res.headers.get("content-type", "")


def test_unknown_api_route_returns_404_json(client):
    res = client.get("/api/does-not-exist")
    assert res.status_code == 404
    assert "application/json" in res.headers.get("content-type", "")


def test_path_traversal_blocked(client):
    res = client.get("/..%2F..%2Fbackend%2F.env")
    assert res.status_code in (404, 400)
