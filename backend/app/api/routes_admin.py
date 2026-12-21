from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.scheme import Scheme
from app.models.rule import EligibilityRule
from app.models.benefit import Benefit
from app.models.document import RequiredDocument
from app.models.authority import Authority
from app.models.audit import AdminAuditLog
from app.models.user import User
from app.schemas.scheme import (
    SchemeCreate, SchemeUpdate, SchemeDetailOut, SchemeListOut,
    EligibilityRuleCreate, EligibilityRuleOut,
)
from app.schemas.admin import DashboardStats, AuditLogOut, VerifySchemeRequest
from app.security.auth import get_current_admin

router = APIRouter(prefix="/admin", tags=["Admin Portal"])


@router.get("/stats", response_model=DashboardStats)
def get_admin_dashboard_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    total_schemes = db.query(Scheme).count()
    active_schemes = db.query(Scheme).filter(Scheme.is_active == True).count()
    verified_schemes = db.query(Scheme).filter(Scheme.data_confidence == "verified_official").count()
    demo_schemes = db.query(Scheme).filter(Scheme.data_confidence == "demo_unverified").count()
    open_applications = db.query(Scheme).filter(Scheme.application_status == "open").count()
    authorities_count = db.query(Authority).count()
    rules_count = db.query(EligibilityRule).count()

    return DashboardStats(
        total_schemes=total_schemes,
        active_schemes=active_schemes,
        verified_schemes=verified_schemes,
        demo_schemes=demo_schemes,
        open_applications=open_applications,
        authorities_count=authorities_count,
        rules_count=rules_count
    )


@router.get("/schemes", response_model=List[SchemeListOut])
def get_admin_schemes(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    schemes = db.query(Scheme).order_by(Scheme.id.desc()).all()
    return [
        SchemeListOut(
            id=s.id,
            code=s.code,
            title=s.title,
            short_description=s.short_description,
            authority_name=s.authority.name if s.authority else "Authority",
            scheme_type=s.scheme_type,
            state=s.state,
            education_level=s.education_level,
            target_categories=s.target_categories,
            gender_eligibility=s.gender_eligibility,
            max_annual_income=s.max_annual_income,
            min_percentage=s.min_percentage,
            benefit_type=s.benefit_type,
            max_benefit_amount=s.max_benefit_amount,
            benefit_summary=s.benefit_summary,
            application_status=s.application_status,
            application_end_date=s.application_end_date,
            data_confidence=s.data_confidence,
            last_verified_date=s.last_verified_date,
            official_application_url=s.official_application_url,
            official_source_url=s.official_source_url,
            is_active=s.is_active,
        )
        for s in schemes
    ]


@router.post("/schemes", response_model=SchemeDetailOut, status_code=status.HTTP_201_CREATED)
def create_scheme(
    scheme_in: SchemeCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    # Check duplicate code
    existing = db.query(Scheme).filter(Scheme.code == scheme_in.code).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Scheme with code '{scheme_in.code}' already exists."
        )

    # Verify authority exists
    auth = db.query(Authority).filter(Authority.id == scheme_in.authority_id).first()
    if not auth:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Authority with id {scheme_in.authority_id} does not exist."
        )

    scheme_dict = scheme_in.model_dump(exclude={"benefits", "documents", "rules"})
    scheme = Scheme(**scheme_dict)
    scheme.last_verified_date = datetime.utcnow()
    db.add(scheme)
    db.flush()

    for b in scheme_in.benefits or []:
        db.add(Benefit(scheme_id=scheme.id, **b.model_dump()))

    for d in scheme_in.documents or []:
        db.add(RequiredDocument(scheme_id=scheme.id, **d.model_dump()))

    for r in scheme_in.rules or []:
        db.add(EligibilityRule(scheme_id=scheme.id, **r.model_dump()))

    # Audit log
    audit = AdminAuditLog(
        admin_id=admin.id,
        admin_email=admin.email,
        action="CREATE",
        entity_type="SCHEME",
        entity_id=scheme.id,
        entity_code=scheme.code,
        details=f"Created scheme '{scheme.title}' ({scheme.code})."
    )
    db.add(audit)
    db.commit()
    db.refresh(scheme)
    return scheme


@router.put("/schemes/{scheme_id}", response_model=SchemeDetailOut)
def update_scheme(
    scheme_id: int,
    scheme_update: SchemeUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")

    update_data = scheme_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(scheme, field, value)

    scheme.updated_at = datetime.utcnow()

    audit = AdminAuditLog(
        admin_id=admin.id,
        admin_email=admin.email,
        action="UPDATE",
        entity_type="SCHEME",
        entity_id=scheme.id,
        entity_code=scheme.code,
        details=f"Updated scheme fields: {list(update_data.keys())}"
    )
    db.add(audit)
    db.commit()
    db.refresh(scheme)
    return scheme


@router.delete("/schemes/{scheme_id}")
def delete_scheme(
    scheme_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")

    code = scheme.code
    title = scheme.title

    db.delete(scheme)
    
    audit = AdminAuditLog(
        admin_id=admin.id,
        admin_email=admin.email,
        action="DELETE",
        entity_type="SCHEME",
        entity_id=scheme_id,
        entity_code=code,
        details=f"Deleted scheme '{title}' ({code})."
    )
    db.add(audit)
    db.commit()
    return {"message": f"Scheme '{code}' deleted successfully."}


@router.post("/schemes/{scheme_id}/verify", response_model=SchemeDetailOut)
def verify_scheme(
    scheme_id: int,
    verify_req: VerifySchemeRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")

    scheme.data_confidence = verify_req.data_confidence
    scheme.last_verified_date = datetime.utcnow()
    if verify_req.verified_notes:
        scheme.verifier_notes = verify_req.verified_notes

    audit = AdminAuditLog(
        admin_id=admin.id,
        admin_email=admin.email,
        action="VERIFY",
        entity_type="SCHEME",
        entity_id=scheme.id,
        entity_code=scheme.code,
        details=f"Verified scheme. Confidence: {verify_req.data_confidence}. Notes: {verify_req.verified_notes}"
    )
    db.add(audit)
    db.commit()
    db.refresh(scheme)
    return scheme


@router.post("/schemes/{scheme_id}/rules", response_model=EligibilityRuleOut, status_code=status.HTTP_201_CREATED)
def add_scheme_rule(
    scheme_id: int,
    rule_in: EligibilityRuleCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")

    rule = EligibilityRule(scheme_id=scheme.id, **rule_in.model_dump())
    db.add(rule)
    db.flush()

    audit = AdminAuditLog(
        admin_id=admin.id,
        admin_email=admin.email,
        action="CREATE",
        entity_type="RULE",
        entity_id=rule.id,
        entity_code=scheme.code,
        details=f"Added rule '{rule.criterion_name}' ({rule.field_name} {rule.operator} {rule.target_value}) to scheme {scheme.code}."
    )
    db.add(audit)
    db.commit()
    db.refresh(rule)
    return rule


@router.put("/rules/{rule_id}", response_model=EligibilityRuleOut)
def update_scheme_rule(
    rule_id: int,
    rule_in: EligibilityRuleCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    rule = db.query(EligibilityRule).filter(EligibilityRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")

    for k, v in rule_in.model_dump().items():
        setattr(rule, k, v)

    audit = AdminAuditLog(
        admin_id=admin.id,
        admin_email=admin.email,
        action="UPDATE",
        entity_type="RULE",
        entity_id=rule.id,
        details=f"Updated rule {rule_id}: {rule.criterion_name}"
    )
    db.add(audit)
    db.commit()
    db.refresh(rule)
    return rule


@router.delete("/rules/{rule_id}")
def delete_scheme_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    rule = db.query(EligibilityRule).filter(EligibilityRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")

    scheme_id = rule.scheme_id
    db.delete(rule)
    
    audit = AdminAuditLog(
        admin_id=admin.id,
        admin_email=admin.email,
        action="DELETE",
        entity_type="RULE",
        entity_id=rule_id,
        details=f"Deleted rule {rule_id} from scheme {scheme_id}"
    )
    db.add(audit)
    db.commit()
    return {"message": "Rule deleted successfully"}


@router.get("/audit-logs", response_model=List[AuditLogOut])
def get_audit_logs(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    logs = db.query(AdminAuditLog).order_by(AdminAuditLog.timestamp.desc()).limit(limit).all()
    return logs
