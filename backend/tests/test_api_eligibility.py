import pytest


def test_eligibility_check_karnataka_sc_student(client):
    payload = {
        "domicile_state": "Karnataka",
        "education_level": "Undergraduate (UG)",
        "current_course": "B.Tech / B.E.",
        "current_year": 2,
        "institution_type": "Government",
        "marks_percentage": 75.0,
        "annual_family_income": 180000.0,
        "social_category": "SC",
        "gender": "Male",
        "disability_status": False,
        "is_day_scholar_or_hosteller": "Hosteller"
    }

    response = client.post("/api/eligibility/check", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["total_evaluated"] > 0
    assert "meets_criteria" in data
    assert "potential_matches" in data
    assert "does_not_meet" in data

    meets_codes = [s["scheme_code"] for s in data["meets_criteria"]]
    assert "KA-SSP-SCST-POSTMATRIC" in meets_codes

    # Check criterion reasoning
    ka_match = next(s for s in data["meets_criteria"] if s["scheme_code"] == "KA-SSP-SCST-POSTMATRIC")
    assert ka_match["passed_criteria_count"] >= 3
    assert len(ka_match["criterion_results"]) >= 3
    assert ka_match["disclaimer"] is not None


def test_eligibility_check_aicte_pragati_female(client):
    payload = {
        "domicile_state": "Maharashtra",
        "education_level": "Undergraduate (UG)",
        "current_course": "B.Tech Computer Science",
        "current_year": 1,
        "institution_type": "Government-Aided",
        "marks_percentage": 82.0,
        "annual_family_income": 350000.0,
        "social_category": "General",
        "gender": "Female",
        "disability_status": False
    }

    response = client.post("/api/eligibility/check", json=payload)
    assert response.status_code == 200
    data = response.json()

    meets_codes = [s["scheme_code"] for s in data["meets_criteria"]]
    assert "CENTRAL-AICTE-PRAGATI" in meets_codes


def test_eligibility_check_high_income_disqualification(client):
    payload = {
        "domicile_state": "Karnataka",
        "education_level": "Undergraduate (UG)",
        "current_course": "B.Com",
        "current_year": 1,
        "institution_type": "Private",
        "marks_percentage": 65.0,
        "annual_family_income": 1200000.0,  # 12 Lakhs - exceeds all means-tested ceilings
        "social_category": "General",
        "gender": "Male",
        "disability_status": False
    }

    response = client.post("/api/eligibility/check", json=payload)
    assert response.status_code == 200
    data = response.json()

    # Should not qualify for means-tested scholarships
    meets_codes = [s["scheme_code"] for s in data["meets_criteria"]]
    assert "KA-SSP-SCST-POSTMATRIC" not in meets_codes
    assert "CENTRAL-NSP-CSSS" not in meets_codes


def test_eligibility_check_missing_income_results_in_potential_match(client):
    payload = {
        "domicile_state": "Karnataka",
        "education_level": "Undergraduate (UG)",
        "social_category": "SC",
        "annual_family_income": None  # student skipped income
    }

    response = client.post("/api/eligibility/check", json=payload)
    assert response.status_code == 200
    data = response.json()

    potential_codes = [s["scheme_code"] for s in data["potential_matches"]]
    assert "KA-SSP-SCST-POSTMATRIC" in potential_codes

    ssp_match = next(s for s in data["potential_matches"] if s["scheme_code"] == "KA-SSP-SCST-POSTMATRIC")
    assert any("Income" in info for info in ssp_match["missing_information"])
