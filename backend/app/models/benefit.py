from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class Benefit(Base):
    __tablename__ = "benefits"

    id = Column(Integer, primary_key=True, index=True)
    scheme_id = Column(Integer, ForeignKey("schemes.id", ondelete="CASCADE"), nullable=False, index=True)
    
    title = Column(String(200), nullable=False)
    benefit_type = Column(String(100), nullable=False, default="Direct Benefit Transfer")
    amount = Column(Float, nullable=True)
    frequency = Column(String(50), nullable=False, default="Per Annum")  # Per Annum, One-Time, Monthly, Course Duration
    description = Column(Text, nullable=False)

    scheme = relationship("Scheme", back_populates="benefits")
