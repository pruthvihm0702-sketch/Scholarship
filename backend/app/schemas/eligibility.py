from typing import Dict, List, Optional, Any
from datetime import datetime
from pydantic import BaseModel, Field
from app.engine.types import SchemeEvaluationResult


class StudentProfileInput(BaseModel):
    # Core demographic & academic fields
    domicile_state: str = Field(..., description="Domicile state of the student e.g. Karnataka, Delhi, Maharashtra")
    education_level: str = Field(..., description="Current education level e.g. Post-Matric (Class 11-12), Undergraduate (UG), Postgraduate (PG), Diploma / Polytechnic, Ph.D / Research")
    current_course: Optional[str] = Field(None, description="Course name e.g. B.Tech / B.E., B.Sc, MBBS, Class 11, etc.")
    current_year: Optional[int] = Field(None, ge=1, le=10, description="Current year of study e.g. 1, 2, 3")
    institution_type: Optional[str] = Field(None, description="Type of institution e.g. Government, Government-Aided, Private")
    
    # Financial & Performance
    marks_percentage: Optional[float] = Field(None, ge=0, le=100, description="Marks / percentage obtained in qualifying exam")
    annual_family_income: Optional[float] = Field(None, ge=0, description="Total annual family income in INR")
    
    # Category & Demographics
    social_category: str = Field(..., description="Social category e.g. General, OBC, SC, ST, EWS, Minority")
    gender: Optional[str] = Field(None, description="Gender e.g. Female, Male, Transgender")
    disability_status: Optional[bool] = Field(None, description="Benchmark disability (>= 40%) voluntarily provided")
    is_day_scholar_or_hosteller: Optional[str] = Field(None, description="Day Scholar or Hosteller")
    single_girl_child: Optional[bool] = Field(None, description="Whether student is a single girl child in family")
    first_graduate: Optional[bool] = Field(None, description="First graduate in the family")


class EligibilityCheckResponse(BaseModel):
    total_evaluated: int
    meets_criteria: List[SchemeEvaluationResult]
    potential_matches: List[SchemeEvaluationResult]
    does_not_meet: List[SchemeEvaluationResult]
    evaluated_at: datetime = Field(default_factory=datetime.utcnow)
    profile_summary: Dict[str, Any]
    disclaimer: str = (
        "Eligibility assessment is conducted deterministically using published scheme criteria. "
        "Approval, verification of claims, and disbursement are strictly performed by the respective Government authorities."
    )
