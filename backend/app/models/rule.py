from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class EligibilityRule(Base):
    __tablename__ = "eligibility_rules"

    id = Column(Integer, primary_key=True, index=True)
    scheme_id = Column(Integer, ForeignKey("schemes.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Matching field on applicant profile
    field_name = Column(String(100), nullable=False)
    
    # Operators: equals, not_equals, in, not_in, greater_than, greater_than_or_equal, less_than, less_than_or_equal, boolean_equals
    operator = Column(String(50), nullable=False)
    
    # Target value stored as JSON string (e.g. "[1, 2]", "true", "250000", '["SC", "ST"]')
    target_value = Column(Text, nullable=False)
    
    # Mandatory vs optional/conditional
    is_mandatory = Column(Boolean, nullable=False, default=True)
    condition_group = Column(String(50), nullable=True)  # Grouping identifier for complex OR/conditional rules
    
    criterion_name = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    failure_message = Column(String(300), nullable=False)
    missing_message = Column(String(300), nullable=True)
    source_reference = Column(String(300), nullable=True)
    rule_order = Column(Integer, nullable=False, default=0)

    scheme = relationship("Scheme", back_populates="rules")
