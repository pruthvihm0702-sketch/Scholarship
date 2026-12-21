from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime
from app.database import Base


class AdminAuditLog(Base):
    __tablename__ = "admin_audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    admin_id = Column(Integer, nullable=True)
    admin_email = Column(String(255), nullable=False, index=True)
    action = Column(String(100), nullable=False)  # CREATE, UPDATE, DELETE, VERIFY, ARCHIVE, PUBLISH
    entity_type = Column(String(100), nullable=False)  # SCHEME, RULE, DOCUMENT, BENEFIT, AUTHORITY
    entity_id = Column(Integer, nullable=True)
    entity_code = Column(String(100), nullable=True)
    details = Column(Text, nullable=True)  # JSON formatted diff or description
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
