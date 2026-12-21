from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class AuditLogOut(BaseModel):
    id: int
    admin_id: Optional[int] = None
    admin_email: str
    action: str
    entity_type: str
    entity_id: Optional[int] = None
    entity_code: Optional[str] = None
    details: Optional[str] = None
    timestamp: datetime
    model_config = ConfigDict(from_attributes=True)


class DashboardStats(BaseModel):
    total_schemes: int
    active_schemes: int
    verified_schemes: int
    demo_schemes: int
    open_applications: int
    authorities_count: int
    rules_count: int


class VerifySchemeRequest(BaseModel):
    verified_notes: Optional[str] = None
    data_confidence: str = "verified_official"  # verified_official or demo_unverified
