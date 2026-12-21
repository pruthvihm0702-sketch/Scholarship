from app.api.routes_public import router as public_router
from app.api.routes_eligibility import router as eligibility_router
from app.api.routes_auth import router as auth_router
from app.api.routes_admin import router as admin_router

__all__ = [
    "public_router",
    "eligibility_router",
    "auth_router",
    "admin_router",
]
