from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging

from app.config import settings
from app.database import engine, Base, active_db_type
from app.routers.auth import router as auth_router
from app.routers.health import router as health_router
from app.routers.analysis import router as analysis_router
from app.routers.trends import router as trends_router
from app.routers.reports import router as reports_router
from app.routers.admin import router as admin_router

# Setup Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("health_analysis_api")

# Initialize database schema tables
try:
    Base.metadata.create_all(bind=engine)
    logger.info(f"Database schema initialized successfully using active engine ({active_db_type}).")
except Exception as e:
    logger.error(f"Error initializing database schema: {e}")

app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "Production-grade RESTful API for the Intelligent Health Parameter Analysis Web Application. "
        "Performs biometric calculation, multi-parameter health risk assessment, trend analytics, "
        "and automated PDF clinical summary generation."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local dev flexibility
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Error Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled Exception at {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected internal server error occurred. Please try again."}
    )

# Include Routers with /api prefix
app.include_router(auth_router, prefix="/api")
app.include_router(health_router, prefix="/api")
app.include_router(analysis_router, prefix="/api")
app.include_router(trends_router, prefix="/api")
app.include_router(reports_router, prefix="/api")
app.include_router(admin_router, prefix="/api")

@app.get("/", tags=["Root"])
def root():
    return {
        "app": settings.APP_NAME,
        "status": "online",
        "version": "1.0.0",
        "database": active_db_type,
        "docs": "/docs"
    }

@app.get("/api/health-check", tags=["Root"])
def health_check():
    return {
        "status": "healthy",
        "database": active_db_type,
        "service": settings.APP_NAME
    }
