from enum import Enum
from typing import Any, List, Optional
from datetime import datetime
from pydantic import BaseModel, Field


class CriterionStatus(str, Enum):
    PASS = "PASS"
    FAIL = "FAIL"
    UNKNOWN = "UNKNOWN"
    NOT_APPLICABLE = "NOT_APPLICABLE"


class EligibilityStatus(str, Enum):
    MEETS_CRITERIA = "Meets listed criteria"
    POTENTIAL_MATCH = "Potential match — verification needed"
    DOES_NOT_MEET = "Does not meet listed criteria"


class CriterionEvaluationResult(BaseModel):
    rule_id: Optional[int] = None
    field_name: str
    criterion_name: str
    status: CriterionStatus
    is_mandatory: bool
    operator: str
    expected_value: Any
    actual_value: Any = None
    reason: str
    source_reference: Optional[str] = None


class SchemeEvaluationResult(BaseModel):
    scheme_id: int
    scheme_code: str
    scheme_title: str
    authority_name: str
    scheme_type: str
    state: str
    overall_status: EligibilityStatus
    summary_reason: str
    passed_criteria_count: int
    failed_criteria_count: int
    unknown_criteria_count: int
    missing_information: List[str] = Field(default_factory=list)
    disqualifying_criteria: List[str] = Field(default_factory=list)
    criterion_results: List[CriterionEvaluationResult] = Field(default_factory=list)
    data_confidence: str
    application_status: str
    official_application_url: str
    official_source_url: str
    last_verified_date: Optional[datetime] = None
    benefit_summary: str
    max_benefit_amount: Optional[float] = None
    disclaimer: str = (
        "Final eligibility and award amounts are determined solely by the administering government authority "
        "upon document verification. This portal provides guidance based on published rules and does not guarantee approval."
    )
