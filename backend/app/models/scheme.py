from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, Boolean, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class Scheme(Base):
    __tablename__ = "schemes"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(100), unique=True, nullable=False, index=True)
    title = Column(String(300), nullable=False, index=True)
    short_description = Column(Text, nullable=False)
    full_description = Column(Text, nullable=True)
    
    authority_id = Column(Integer, ForeignKey("authorities.id", ondelete="RESTRICT"), nullable=False, index=True)
    scheme_type = Column(String(50), nullable=False, default="Central")  # Central, State, Centrally Sponsored
    state = Column(String(100), nullable=False, default="All-India")  # All-India, Karnataka, etc.
    
    # Metadata for indexing and quick filters
    education_level = Column(String(100), nullable=False, default="All")  # Class 11-12, UG, PG, Technical/Diploma, Ph.D, All
    target_categories = Column(String(200), nullable=False, default="All")  # SC, ST, OBC, EWS, General, Minority, All
    gender_eligibility = Column(String(50), nullable=False, default="All")  # All, Female, Male, Transgender
    max_annual_income = Column(Float, nullable=True)  # Upper threshold in INR if applicable
    min_percentage = Column(Float, nullable=True)  # Minimum marks percentage if applicable
    
    benefit_type = Column(String(100), nullable=False, default="Composite")  # Direct Benefit Transfer, Tuition Waiver, Maintenance Allowance, Composite
    max_benefit_amount = Column(Float, nullable=True)  # Maximum estimated benefit per year in INR
    benefit_summary = Column(String(500), nullable=False)
    
    # Application window
    application_status = Column(String(50), nullable=False, default="open")  # open, closed, upcoming, rolling, unknown
    application_start_date = Column(Date, nullable=True)
    application_end_date = Column(Date, nullable=True)
    academic_year = Column(String(20), nullable=False, default="2025-2026")
    
    # Official Source & Application links
    official_application_url = Column(String(500), nullable=False)
    official_source_url = Column(String(500), nullable=False)
    official_guidelines_url = Column(String(500), nullable=True)
    
    # Verification & Trust
    data_confidence = Column(String(50), nullable=False, default="verified_official")  # verified_official, demo_unverified
    last_verified_date = Column(DateTime, nullable=False, default=datetime.utcnow)
    verifier_notes = Column(Text, nullable=True)
    
    # Structured context
    exclusions = Column(Text, nullable=True)
    application_steps = Column(Text, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True, index=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    authority = relationship("Authority", back_populates="schemes")
    rules = relationship("EligibilityRule", back_populates="scheme", cascade="all, delete-orphan", order_by="EligibilityRule.rule_order")
    benefits = relationship("Benefit", back_populates="scheme", cascade="all, delete-orphan")
    documents = relationship("RequiredDocument", back_populates="scheme", cascade="all, delete-orphan")
