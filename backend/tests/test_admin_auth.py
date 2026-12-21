def test_register_admin_requires_auth(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "intruder", "password": "Password123!", "full_name": "Intruder"},
    )
    assert response.status_code == 401


def test_register_additional_admin_with_auth_and_login(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    reg = client.post(
        "/api/auth/register",
        headers=headers,
        json={"email": "officer1", "password": "OfficerPassword123!", "full_name": "Officer One"},
    )
    assert reg.status_code == 201
    data = reg.json()
    assert data["user"]["email"] == "officer1"
    assert data["user"]["role"] == "admin"

    login = client.post(
        "/api/auth/login",
        json={"email": "officer1", "password": "OfficerPassword123!"},
    )
    assert login.status_code == 200
    assert login.json()["user"]["email"] == "officer1"


def test_admin_login_success(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "admin@schemechecker.gov.in", "password": "AdminSecure@2026"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "admin@schemechecker.gov.in"
    assert data["user"]["role"] in ["admin", "superadmin"]


def test_admin_login_wrong_password(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "admin@schemechecker.gov.in", "password": "WrongPassword123"}
    )
    assert response.status_code == 401


def test_admin_endpoints_require_auth(client):
    response = client.get("/api/admin/stats")
    assert response.status_code == 401


def test_admin_get_stats(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    response = client.get("/api/admin/stats", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["total_schemes"] > 0
    assert data["authorities_count"] > 0
    assert data["rules_count"] > 0


def test_admin_verify_scheme(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    verify_payload = {
        "data_confidence": "verified_official",
        "verified_notes": "Manually verified with official gazette notification."
    }
    response = client.post(
        "/api/admin/schemes/1/verify",
        headers=headers,
        json=verify_payload
    )
    assert response.status_code == 200
    data = response.json()
    assert data["data_confidence"] == "verified_official"
    assert data["verifier_notes"] == "Manually verified with official gazette notification."


def test_admin_get_audit_logs(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    response = client.get("/api/admin/audit-logs", headers=headers)
    assert response.status_code == 200
    logs = response.json()
    assert isinstance(logs, list)
    assert len(logs) > 0
