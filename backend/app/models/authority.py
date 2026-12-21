from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from app.database import Base


class Authority(Base):
    __tablename__ = "authorities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    code = Column(String(100), unique=True, nullable=False, index=True)
    level = Column(String(50), nullable=False, default="Central")  # Central, State
    state = Column(String(100), nullable=True)  # Karnataka, All-India, etc.
    portal_url = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    contact_email = Column(String(255), nullable=True)
    helpline_number = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    schemes = relationship("Scheme", back_populates="authority", cascade="all, delete-orphan")
