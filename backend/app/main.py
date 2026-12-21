import time
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import engine, Base
from app.seed.seeder import init_db
from app.api import public_router, eligibility_router, auth_router, admin_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure database tables are created and seeded
    Base.metadata.create_all(bind=engine)
    init_db()
    yield
    # Shutdown


app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "Production-minded REST API for discovering Indian Central & Karnataka State "
        "scholarships and government welfare schemes matching student academic, financial, "
        "and demographic criteria using a deterministic rule engine."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


# Security and Latency headers middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = f"{process_time:.4f}s"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


# Validation error handler
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        field = " -> ".join(str(loc) for loc in err["loc"])
        errors.append({"field": field, "message": err["msg"]})
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "Validation error in request payload", "errors": errors}
    )


# Include Routers under /api
app.include_router(public_router, prefix="/api")
app.include_router(eligibility_router, prefix="/api")
app.include_router(auth_router, prefix="/api")
app.include_router(admin_router, prefix="/api")


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "environment": settings.ENV,
        "timestamp": time.time()
    }


@app.get("/api", tags=["General"])
def api_root():
    return {
        "message": "Welcome to the Scholarship & Government Scheme Eligibility API",
        "documentation": "/api/docs",
        "version": "1.0.0",
        "authorities_supported": ["National Scholarship Portal (NSP)", "Karnataka State Scholarship Portal (SSP)", "AICTE", "DST", "DEPwD"]
    }


# Serve built React frontend (single-server mode)
FRONTEND_DIST_DIR = (Path(__file__).resolve().parents[2] / "frontend" / "dist").resolve()
ASSETS_DIR = FRONTEND_DIST_DIR / "assets"
if ASSETS_DIR.is_dir():
    app.mount("/assets", StaticFiles(directory=str(ASSETS_DIR)), name="assets")


@app.get("/{full_path:path}", include_in_schema=False)
def serve_frontend(full_path: str):
    if full_path == "api" or full_path.startswith("api/"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not Found")

    index_file = FRONTEND_DIST_DIR / "index.html"
    if not index_file.is_file():
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "detail": "Frontend build not found. Run 'npm run build' inside the frontend/ directory or launch with run-dev.ps1."
            },
        )

    if full_path:
        candidate = (FRONTEND_DIST_DIR / full_path).resolve()
        if not candidate.is_relative_to(FRONTEND_DIST_DIR):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not Found")
        if candidate.is_file():
            return FileResponse(str(candidate))

    return FileResponse(str(index_file))
