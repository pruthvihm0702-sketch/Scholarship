from typing import Any, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from app.database import get_db
from app.models.scheme import Scheme
from app.schemas.eligibility import StudentProfileInput, EligibilityCheckResponse
from app.engine.evaluator import evaluate_scheme
from app.engine.types import EligibilityStatus

router = APIRouter(prefix="/eligibility", tags=["Eligibility Engine"])


@router.post("/check", response_model=EligibilityCheckResponse)
def check_student_eligibility(
    profile: StudentProfileInput,
    db: Session = Depends(get_db)
):
    """
    Deterministically evaluates all active scholarship schemes against the student's profile.
    Privacy Guarantee: Student responses are evaluated in-memory and are NOT stored in the database.
    Results are grouped into 3 deterministic categories:
    1. Meets listed criteria
    2. Potential match — verification needed
    3. Does not meet listed criteria
    """
    profile_dict: Dict[str, Any] = profile.model_dump()

    # Query all active schemes with pre-fetched rules and authorities
    schemes = db.query(Scheme).filter(Scheme.is_active == True).all()

    meets_criteria = []
    potential_matches = []
    does_not_meet = []

    for scheme in schemes:
        eval_result = evaluate_scheme(scheme, profile_dict)
        if eval_result.overall_status == EligibilityStatus.MEETS_CRITERIA:
            meets_criteria.append(eval_result)
        elif eval_result.overall_status == EligibilityStatus.POTENTIAL_MATCH:
            potential_matches.append(eval_result)
        else:
            does_not_meet.append(eval_result)

    # Sort each list: verified schemes first, then by max benefit amount descending
    meets_criteria.sort(key=lambda x: (x.data_confidence == "verified_official", x.max_benefit_amount or 0), reverse=True)
    potential_matches.sort(key=lambda x: (x.data_confidence == "verified_official", x.max_benefit_amount or 0), reverse=True)
    does_not_meet.sort(key=lambda x: (x.data_confidence == "verified_official", x.max_benefit_amount or 0), reverse=True)

    return EligibilityCheckResponse(
        total_evaluated=len(schemes),
        meets_criteria=meets_criteria,
        potential_matches=potential_matches,
        does_not_meet=does_not_meet,
        evaluated_at=datetime.utcnow(),
        profile_summary={
            "domicile_state": profile.domicile_state,
            "education_level": profile.education_level,
            "current_course": profile.current_course,
            "social_category": profile.social_category,
            "annual_family_income": profile.annual_family_income,
            "marks_percentage": profile.marks_percentage,
            "gender": profile.gender,
            "disability_status": profile.disability_status,
        }
    )
