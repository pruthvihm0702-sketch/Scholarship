from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.audit import AdminAuditLog
from app.schemas.auth import (
    LoginRequest,
    RegisterAdminRequest,
    Token,
    UserOut,
)
from app.security.auth import (
    create_access_token,
    get_current_admin,
    get_current_user,
    get_password_hash,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register_admin(
    payload: RegisterAdminRequest,
    creator: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Create an additional administrator account. Requires an existing authenticated admin.
    The first administrator must be created privately via: python -m app.cli create-admin
    """
    identifier = payload.email.strip().lower()
    if len(identifier) < 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admin User ID or email must be at least 3 characters.",
        )

    existing = db.query(User).filter(User.email == identifier).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"An account with User ID / email '{identifier}' already exists.",
        )

    new_user = User(
        email=identifier,
        hashed_password=get_password_hash(payload.password),
        full_name=payload.full_name.strip() or "Scholarship Admin",
        role="admin",
        is_active=True,
    )
    db.add(new_user)
    db.flush()

    audit = AdminAuditLog(
        admin_id=creator.id,
        admin_email=creator.email,
        action="CREATE_ADMIN",
        entity_type="USER",
        entity_id=new_user.id,
        details=f"Admin account '{new_user.email}' created by '{creator.email}'.",
    )
    db.add(audit)
    db.commit()
    db.refresh(new_user)

    access_token = create_access_token(
        data={"sub": new_user.email, "role": new_user.role, "user_id": new_user.id}
    )
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=UserOut.model_validate(new_user),
    )


@router.post("/login", response_model=Token)
def login_for_access_token(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    identifier = login_data.email.strip().lower()
    user = db.query(User).filter(User.email == identifier).first()
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect User ID / email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user account"
        )

    user.last_login = datetime.now(timezone.utc)
    db.commit()

    audit = AdminAuditLog(
        admin_id=user.id,
        admin_email=user.email,
        action="LOGIN",
        entity_type="AUTH",
        details="Admin user logged in successfully."
    )
    db.add(audit)
    db.commit()

    access_token = create_access_token(
        data={"sub": user.email, "role": user.role, "user_id": user.id}
    )

    return Token(
        access_token=access_token,
        token_type="bearer",
        user=UserOut.model_validate(user)
    )


@router.get("/me", response_model=UserOut)
def read_users_me(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)
