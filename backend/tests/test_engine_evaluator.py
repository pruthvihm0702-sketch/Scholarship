import pytest
from app.engine.evaluator import evaluate_scheme, evaluate_criterion
from app.engine.types import CriterionStatus, EligibilityStatus


class MockRule:
    def __init__(self, id, field_name, operator, target_value, is_mandatory=True,
                 condition_group=None, criterion_name="Criterion", description="Rule desc",
                 failure_message="Failed requirement", missing_message=None, source_reference="Ref 1"):
        self.id = id
        self.field_name = field_name
        self.operator = operator
        self.target_value = target_value
        self.is_mandatory = is_mandatory
        self.condition_group = condition_group
        self.criterion_name = criterion_name
        self.description = description
        self.failure_message = failure_message
        self.missing_message = missing_message
        self.source_reference = source_reference


class MockAuthority:
    name = "Ministry of Education"


class MockScheme:
    def __init__(self, code="TEST-SCHEME", title="Test Scheme", rules=None,
                 data_confidence="verified_official", application_status="open"):
        self.id = 1
        self.code = code
        self.title = title
        self.scheme_type = "Central"
        self.state = "All-India"
        self.authority = MockAuthority()
        self.rules = rules or []
        self.data_confidence = data_confidence
        self.application_status = application_status
        self.official_application_url = "https://scholarships.gov.in"
        self.official_source_url = "https://gov.in"
        self.last_verified_date = None
        self.benefit_summary = "Test benefit"
        self.max_benefit_amount = 10000.0


def test_evaluator_all_mandatory_pass():
    rules = [
        MockRule(1, "domicile_state", "in", '["Karnataka"]', criterion_name="State Domicile"),
        MockRule(2, "social_category", "in", '["SC", "ST"]', criterion_name="Category"),
        MockRule(3, "annual_family_income", "less_than_or_equal", "250000", criterion_name="Income Cap")
    ]
    scheme = MockScheme(rules=rules)
    profile = {
        "domicile_state": "Karnataka",
        "social_category": "SC",
        "annual_family_income": 180000.0
    }

    result = evaluate_scheme(scheme, profile)
    assert result.overall_status == EligibilityStatus.MEETS_CRITERIA
    assert result.passed_criteria_count == 3
    assert result.failed_criteria_count == 0
    assert result.unknown_criteria_count == 0
    assert len(result.missing_information) == 0
    assert len(result.disqualifying_criteria) == 0


def test_evaluator_mandatory_fails_income_exceeded():
    rules = [
        MockRule(1, "domicile_state", "in", '["Karnataka"]'),
        MockRule(2, "annual_family_income", "less_than_or_equal", "250000", failure_message="Income exceeds 2.5L")
    ]
    scheme = MockScheme(rules=rules)
    profile = {
        "domicile_state": "Karnataka",
        "annual_family_income": 350000.0
    }

    result = evaluate_scheme(scheme, profile)
    assert result.overall_status == EligibilityStatus.DOES_NOT_MEET
    assert result.failed_criteria_count == 1
    assert "Income exceeds 2.5L" in result.disqualifying_criteria


def test_evaluator_missing_mandatory_information():
    rules = [
        MockRule(1, "domicile_state", "in", '["Karnataka"]'),
        MockRule(2, "annual_family_income", "less_than_or_equal", "250000", criterion_name="Income Cap")
    ]
    scheme = MockScheme(rules=rules)
    profile = {
        "domicile_state": "Karnataka",
        "annual_family_income": None  # Student did not provide income
    }

    result = evaluate_scheme(scheme, profile)
    assert result.overall_status == EligibilityStatus.POTENTIAL_MATCH
    assert result.unknown_criteria_count == 1
    assert len(result.missing_information) == 1
    assert "Income Cap" in result.missing_information[0]


def test_evaluator_unverified_demo_record():
    rules = [
        MockRule(1, "domicile_state", "in", '["Karnataka"]')
    ]
    scheme = MockScheme(rules=rules, data_confidence="demo_unverified")
    profile = {"domicile_state": "Karnataka"}

    result = evaluate_scheme(scheme, profile)
    # Even if passes, unverified demo data must be POTENTIAL_MATCH
    assert result.overall_status == EligibilityStatus.POTENTIAL_MATCH
    assert "demo" in result.summary_reason.lower()


def test_evaluator_empty_rules():
    scheme = MockScheme(rules=[])
    profile = {"domicile_state": "Karnataka"}
    result = evaluate_scheme(scheme, profile)
    assert result.overall_status == EligibilityStatus.POTENTIAL_MATCH
    assert "incomplete" in result.summary_reason.lower()


def test_evaluator_or_condition_group():
    rules = [
        MockRule(1, "education_level", "equals", "Undergraduate (UG)", condition_group="higher_ed"),
        MockRule(2, "education_level", "equals", "Diploma / Polytechnic", condition_group="higher_ed")
    ]
    scheme = MockScheme(rules=rules)
    # Profile matches one of the group rules
    profile = {"education_level": "Diploma / Polytechnic"}
    result = evaluate_scheme(scheme, profile)
    assert result.overall_status == EligibilityStatus.MEETS_CRITERIA
    assert result.passed_criteria_count >= 1
    assert len(result.disqualifying_criteria) == 0
