import logging
from sqlalchemy.orm import Session
from app.database import SessionLocal, Base, engine
from app.models.authority import Authority
from app.models.scheme import Scheme
from app.models.rule import EligibilityRule
from app.models.benefit import Benefit
from app.models.document import RequiredDocument
from app.models.user import User
from app.models.audit import AdminAuditLog
from app.security.auth import get_password_hash
from app.seed.data import AUTHORITIES_DATA, SCHEMES_DATA
from app.config import settings

logger = logging.getLogger(__name__)


def init_db(db: Session = None, create_default_admin: bool = False, admin_password: str = None):
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    close_db = False
    if db is None:
        db = SessionLocal()
        close_db = True

    try:
        # 1. Seed Authorities
        authorities_map = {}
        for auth_data in AUTHORITIES_DATA:
            existing = db.query(Authority).filter(Authority.code == auth_data["code"]).first()
            if not existing:
                auth = Authority(**auth_data)
                db.add(auth)
                db.flush()
                authorities_map[auth.code] = auth
            else:
                authorities_map[existing.code] = existing

        # 2. Seed Schemes with Rules, Benefits, Documents
        for s_data in SCHEMES_DATA:
            existing_scheme = db.query(Scheme).filter(Scheme.code == s_data["code"]).first()
            if not existing_scheme:
                auth = authorities_map.get(s_data["authority_code"])
                if not auth:
                    continue
                
                scheme = Scheme(
                    code=s_data["code"],
                    authority_id=auth.id,
                    title=s_data["title"],
                    short_description=s_data["short_description"],
                    full_description=s_data.get("full_description"),
                    scheme_type=s_data.get("scheme_type", "Central"),
                    state=s_data.get("state", "All-India"),
                    education_level=s_data.get("education_level", "All"),
                    target_categories=s_data.get("target_categories", "All"),
                    gender_eligibility=s_data.get("gender_eligibility", "All"),
                    max_annual_income=s_data.get("max_annual_income"),
                    min_percentage=s_data.get("min_percentage"),
                    benefit_type=s_data.get("benefit_type", "Composite"),
                    max_benefit_amount=s_data.get("max_benefit_amount"),
                    benefit_summary=s_data["benefit_summary"],
                    application_status=s_data.get("application_status", "open"),
                    application_start_date=s_data.get("application_start_date"),
                    application_end_date=s_data.get("application_end_date"),
                    academic_year=s_data.get("academic_year", "2025-2026"),
                    official_application_url=s_data["official_application_url"],
                    official_source_url=s_data["official_source_url"],
                    official_guidelines_url=s_data.get("official_guidelines_url"),
                    data_confidence=s_data.get("data_confidence", "verified_official"),
                    last_verified_date=s_data.get("last_verified_date"),
                    verifier_notes=s_data.get("verifier_notes"),
                    exclusions=s_data.get("exclusions"),
                    application_steps=s_data.get("application_steps"),
                    is_active=True
                )
                db.add(scheme)
                db.flush()

                # Add benefits
                for b in s_data.get("benefits", []):
                    benefit = Benefit(scheme_id=scheme.id, **b)
                    db.add(benefit)

                # Add documents
                for d in s_data.get("documents", []):
                    doc = RequiredDocument(scheme_id=scheme.id, **d)
                    db.add(doc)

                # Add eligibility rules
                for r in s_data.get("rules", []):
                    rule = EligibilityRule(scheme_id=scheme.id, **r)
                    db.add(rule)

        # 3. Create Admin only when explicitly configured (no hardcoded default password)
        admin_email = settings.ADMIN_DEFAULT_EMAIL.strip().lower()
        pwd = admin_password or settings.ADMIN_DEFAULT_PASSWORD
        if pwd:
            existing_admin = db.query(User).filter(User.email == admin_email).first()
            if not existing_admin:
                admin_user = User(
                    email=admin_email,
                    hashed_password=get_password_hash(pwd),
                    full_name="National Scheme Administrator",
                    role="superadmin",
                    is_active=True
                )
                db.add(admin_user)
                db.flush()

                audit = AdminAuditLog(
                    admin_id=admin_user.id,
                    admin_email=admin_user.email,
                    action="INITIALIZE",
                    entity_type="SYSTEM",
                    details="Seeded initial schemes and superadmin user."
                )
                db.add(audit)

        db.commit()
        print("Database initialized and seeded successfully.")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        if close_db:
            db.close()


if __name__ == "__main__":
    init_db()
