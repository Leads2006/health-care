from app.schemas.auth import UserRegister, UserLogin, UserResponse, UserUpdate, Token
from app.schemas.health import (
    HealthRecordCreate, 
    HealthRecordResponse, 
    HealthAnalysisResponse, 
    TrendsResponse, 
    AdminStatsResponse
)

__all__ = [
    "UserRegister", "UserLogin", "UserResponse", "UserUpdate", "Token",
    "HealthRecordCreate", "HealthRecordResponse", "HealthAnalysisResponse",
    "TrendsResponse", "AdminStatsResponse"
]
