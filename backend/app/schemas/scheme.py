from typing import List, Optional
from datetime import datetime, date
from pydantic import BaseModel, Field, ConfigDict


class AuthorityBase(BaseModel):
    name: str
    code: str
    level: str = "Central"  # Central, State
    state: Optional[str] = None
    portal_url: str
    description: Optional[str] = None
    contact_email: Optional[str] = None
    helpline_number: Optional[str] = None


class AuthorityCreate(AuthorityBase):
    pass


class AuthorityOut(AuthorityBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class BenefitBase(BaseModel):
    title: str
    benefit_type: str = "Direct Benefit Transfer"
    amount: Optional[float] = None
    frequency: str = "Per Annum"
    description: str


class BenefitCreate(BenefitBase):
    pass


class BenefitOut(BenefitBase):
    id: int
    scheme_id: int
    model_config = ConfigDict(from_attributes=True)


class RequiredDocumentBase(BaseModel):
    document_name: str
    description: Optional[str] = None
    is_mandatory: bool = True
    issuing_authority: Optional[str] = None


class RequiredDocumentCreate(RequiredDocumentBase):
    pass


class RequiredDocumentOut(RequiredDocumentBase):
    id: int
    scheme_id: int
    model_config = ConfigDict(from_attributes=True)


class EligibilityRuleBase(BaseModel):
    field_name: str
    operator: str
    target_value: str
    is_mandatory: bool = True
    condition_group: Optional[str] = None
    criterion_name: str
    description: str
    failure_message: str
    missing_message: Optional[str] = None
    source_reference: Optional[str] = None
    rule_order: int = 0


class EligibilityRuleCreate(EligibilityRuleBase):
    pass


class EligibilityRuleOut(EligibilityRuleBase):
    id: int
    scheme_id: int
    model_config = ConfigDict(from_attributes=True)


class SchemeBase(BaseModel):
    code: str
    title: str
    short_description: str
    full_description: Optional[str] = None
    authority_id: int
    scheme_type: str = "Central"
    state: str = "All-India"
    education_level: str = "All"
    target_categories: str = "All"
    gender_eligibility: str = "All"
    max_annual_income: Optional[float] = None
    min_percentage: Optional[float] = None
    benefit_type: str = "Composite"
    max_benefit_amount: Optional[float] = None
    benefit_summary: str
    application_status: str = "open"
    application_start_date: Optional[date] = None
    application_end_date: Optional[date] = None
    academic_year: str = "2025-2026"
    official_application_url: str
    official_source_url: str
    official_guidelines_url: Optional[str] = None
    data_confidence: str = "verified_official"
    verifier_notes: Optional[str] = None
    exclusions: Optional[str] = None
    application_steps: Optional[str] = None
    is_active: bool = True


class SchemeCreate(SchemeBase):
    benefits: Optional[List[BenefitCreate]] = Field(default_factory=list)
    documents: Optional[List[RequiredDocumentCreate]] = Field(default_factory=list)
    rules: Optional[List[EligibilityRuleCreate]] = Field(default_factory=list)


class SchemeUpdate(BaseModel):
    code: Optional[str] = None
    title: Optional[str] = None
    short_description: Optional[str] = None
    full_description: Optional[str] = None
    authority_id: Optional[int] = None
    scheme_type: Optional[str] = None
    state: Optional[str] = None
    education_level: Optional[str] = None
    target_categories: Optional[str] = None
    gender_eligibility: Optional[str] = None
    max_annual_income: Optional[float] = None
    min_percentage: Optional[float] = None
    benefit_type: Optional[str] = None
    max_benefit_amount: Optional[float] = None
    benefit_summary: Optional[str] = None
    application_status: Optional[str] = None
    application_start_date: Optional[date] = None
    application_end_date: Optional[date] = None
    academic_year: Optional[str] = None
    official_application_url: Optional[str] = None
    official_source_url: Optional[str] = None
    official_guidelines_url: Optional[str] = None
    data_confidence: Optional[str] = None
    verifier_notes: Optional[str] = None
    exclusions: Optional[str] = None
    application_steps: Optional[str] = None
    is_active: Optional[bool] = None


class SchemeListOut(BaseModel):
    id: int
    code: str
    title: str
    short_description: str
    authority_name: str
    scheme_type: str
    state: str
    education_level: str
    target_categories: str
    gender_eligibility: str
    max_annual_income: Optional[float] = None
    min_percentage: Optional[float] = None
    benefit_type: str
    max_benefit_amount: Optional[float] = None
    benefit_summary: str
    application_status: str
    application_end_date: Optional[date] = None
    data_confidence: str
    last_verified_date: datetime
    official_application_url: str
    official_source_url: str
    is_active: bool
    model_config = ConfigDict(from_attributes=True)


class SchemeDetailOut(BaseModel):
    id: int
    code: str
    title: str
    short_description: str
    full_description: Optional[str] = None
    authority: AuthorityOut
    scheme_type: str
    state: str
    education_level: str
    target_categories: str
    gender_eligibility: str
    max_annual_income: Optional[float] = None
    min_percentage: Optional[float] = None
    benefit_type: str
    max_benefit_amount: Optional[float] = None
    benefit_summary: str
    application_status: str
    application_start_date: Optional[date] = None
    application_end_date: Optional[date] = None
    academic_year: str
    official_application_url: str
    official_source_url: str
    official_guidelines_url: Optional[str] = None
    data_confidence: str
    last_verified_date: datetime
    verifier_notes: Optional[str] = None
    exclusions: Optional[str] = None
    application_steps: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    rules: List[EligibilityRuleOut] = Field(default_factory=list)
    benefits: List[BenefitOut] = Field(default_factory=list)
    documents: List[RequiredDocumentOut] = Field(default_factory=list)
    model_config = ConfigDict(from_attributes=True)


class SchemeFilterParams(BaseModel):
    q: Optional[str] = None
    state: Optional[str] = None
    scheme_type: Optional[str] = None
    education_level: Optional[str] = None
    category: Optional[str] = None
    max_income: Optional[float] = None
    benefit_type: Optional[str] = None
    application_status: Optional[str] = None
    data_confidence: Optional[str] = None
    page: int = 1
    page_size: int = 20
