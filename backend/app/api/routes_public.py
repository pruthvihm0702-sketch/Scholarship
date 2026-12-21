from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.scheme import Scheme
from app.models.authority import Authority
from app.schemas.scheme import (
    SchemeListOut,
    SchemeDetailOut,
)

router = APIRouter(prefix="/schemes", tags=["Public Schemes"])


@router.get("", response_model=dict)
def get_schemes(
    q: Optional[str] = Query(None, description="Keyword search in title, code, description"),
    state: Optional[str] = Query(None, description="State domicile e.g. Karnataka, All-India"),
    scheme_type: Optional[str] = Query(None, description="Central or State"),
    education_level: Optional[str] = Query(None, description="Education level"),
    category: Optional[str] = Query(None, description="Target category e.g. SC, ST, OBC, General, Minority"),
    max_income: Optional[float] = Query(None, description="Filter schemes allowing income up to this amount"),
    benefit_type: Optional[str] = Query(None, description="Benefit type"),
    application_status: Optional[str] = Query(None, description="open, closed, upcoming, rolling"),
    data_confidence: Optional[str] = Query(None, description="verified_official, demo_unverified"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(Scheme).filter(Scheme.is_active == True)

    if q and q.strip():
        term = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Scheme.title.ilike(term),
                Scheme.short_description.ilike(term),
                Scheme.code.ilike(term),
                Scheme.benefit_summary.ilike(term)
            )
        )

    if state and state.strip() and state.strip().lower() != "all":
        query = query.filter(
            or_(
                Scheme.state.ilike(f"%{state.strip()}%"),
                Scheme.state == "All-India"
            )
        )

    if scheme_type and scheme_type.strip() and scheme_type.strip().lower() != "all":
        query = query.filter(Scheme.scheme_type.ilike(f"%{scheme_type.strip()}%"))

    if education_level and education_level.strip() and education_level.strip().lower() != "all":
        query = query.filter(
            or_(
                Scheme.education_level.ilike(f"%{education_level.strip()}%"),
                Scheme.education_level == "All"
            )
        )

    if category and category.strip() and category.strip().lower() != "all":
        query = query.filter(
            or_(
                Scheme.target_categories.ilike(f"%{category.strip()}%"),
                Scheme.target_categories == "All"
            )
        )

    if max_income is not None and max_income > 0:
        query = query.filter(
            or_(
                Scheme.max_annual_income == None,
                Scheme.max_annual_income >= max_income
            )
        )

    if benefit_type and benefit_type.strip() and benefit_type.strip().lower() != "all":
        query = query.filter(Scheme.benefit_type.ilike(f"%{benefit_type.strip()}%"))

    if application_status and application_status.strip() and application_status.strip().lower() != "all":
        query = query.filter(Scheme.application_status == application_status.strip().lower())

    if data_confidence and data_confidence.strip() and data_confidence.strip().lower() != "all":
        query = query.filter(Scheme.data_confidence == data_confidence.strip().lower())

    total = query.count()
    items = query.order_by(Scheme.data_confidence.desc(), Scheme.id.asc()).offset((page - 1) * page_size).limit(page_size).all()

    # Format result with authority name
    results = []
    for item in items:
        results.append(
            SchemeListOut(
                id=item.id,
                code=item.code,
                title=item.title,
                short_description=item.short_description,
                authority_name=item.authority.name if item.authority else "Government of India",
                scheme_type=item.scheme_type,
                state=item.state,
                education_level=item.education_level,
                target_categories=item.target_categories,
                gender_eligibility=item.gender_eligibility,
                max_annual_income=item.max_annual_income,
                min_percentage=item.min_percentage,
                benefit_type=item.benefit_type,
                max_benefit_amount=item.max_benefit_amount,
                benefit_summary=item.benefit_summary,
                application_status=item.application_status,
                application_end_date=item.application_end_date,
                data_confidence=item.data_confidence,
                last_verified_date=item.last_verified_date,
                official_application_url=item.official_application_url,
                official_source_url=item.official_source_url,
                is_active=item.is_active,
            )
        )

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size if total > 0 else 1,
        "items": results
    }


@router.get("/featured", response_model=List[SchemeListOut])
def get_featured_schemes(db: Session = Depends(get_db)):
    schemes = db.query(Scheme).filter(
        Scheme.is_active == True,
        Scheme.data_confidence == "verified_official"
    ).order_by(Scheme.id.asc()).limit(6).all()

    return [
        SchemeListOut(
            id=item.id,
            code=item.code,
            title=item.title,
            short_description=item.short_description,
            authority_name=item.authority.name if item.authority else "Government of India",
            scheme_type=item.scheme_type,
            state=item.state,
            education_level=item.education_level,
            target_categories=item.target_categories,
            gender_eligibility=item.gender_eligibility,
            max_annual_income=item.max_annual_income,
            min_percentage=item.min_percentage,
            benefit_type=item.benefit_type,
            max_benefit_amount=item.max_benefit_amount,
            benefit_summary=item.benefit_summary,
            application_status=item.application_status,
            application_end_date=item.application_end_date,
            data_confidence=item.data_confidence,
            last_verified_date=item.last_verified_date,
            official_application_url=item.official_application_url,
            official_source_url=item.official_source_url,
            is_active=item.is_active,
        )
        for item in schemes
    ]


@router.get("/metadata/filters")
def get_filter_metadata(db: Session = Depends(get_db)):
    authorities = db.query(Authority).all()
    return {
        "states": ["All-India", "Karnataka", "Maharashtra", "Tamil Nadu", "Delhi", "Uttar Pradesh", "West Bengal", "Kerala", "Telangana", "Andhra Pradesh", "Gujarat", "Rajasthan", "Bihar", "Madhya Pradesh", "Punjab", "Haryana", "Odisha", "Assam"],
        "education_levels": [
            "School (Class 9-10)",
            "Post-Matric (Class 11-12)",
            "Undergraduate (UG)",
            "Postgraduate (PG)",
            "Diploma / Polytechnic",
            "Ph.D / Research"
        ],
        "categories": ["General", "OBC", "SC", "ST", "EWS", "Minority"],
        "scheme_types": ["Central", "State"],
        "benefit_types": ["Direct Benefit Transfer", "Tuition Fee Waiver", "Maintenance Allowance", "Research Grant", "Composite"],
        "application_statuses": ["open", "closed", "upcoming", "rolling"],
        "authorities": [{"id": a.id, "name": a.name, "code": a.code, "level": a.level} for a in authorities]
    }


@router.get("/{identifier}", response_model=SchemeDetailOut)
def get_scheme_detail(identifier: str, db: Session = Depends(get_db)):
    scheme = None
    if identifier.isdigit():
        scheme = db.query(Scheme).filter(Scheme.id == int(identifier)).first()
    if not scheme:
        scheme = db.query(Scheme).filter(Scheme.code == identifier).first()

    if not scheme:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Scheme with identifier '{identifier}' not found."
        )

    return scheme
