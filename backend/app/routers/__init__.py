from app.routers.auth import router as auth_router
from app.routers.health import router as health_router
from app.routers.analysis import router as analysis_router
from app.routers.trends import router as trends_router
from app.routers.reports import router as reports_router
from app.routers.admin import router as admin_router

__all__ = [
    "auth_router", "health_router", "analysis_router",
    "trends_router", "reports_router", "admin_router"
]
