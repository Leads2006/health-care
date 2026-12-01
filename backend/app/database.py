import logging
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import settings

logger = logging.getLogger("uvicorn.error")

engine = None
active_db_type = "mysql"

try:
    # Attempt connecting to MySQL with pool pre-ping
    engine = create_engine(
        settings.DATABASE_URL,
        pool_pre_ping=True,
        pool_recycle=3600
    )
    # Test connection
    with engine.connect() as conn:
        logger.info("[Database] Connected successfully to MySQL database.")
except Exception as e:
    logger.warning(
        f"[Database] Could not connect to MySQL at '{settings.DATABASE_URL}' ({e}). "
        "Falling back to local SQLite database 'intelligent_health.db'. "
        "To use MySQL, make sure MySQL server is running and database exists."
    )
    # Fallback SQLite engine for resilient offline/development execution
    active_db_type = "sqlite"
    engine = create_engine(
        "sqlite:///./intelligent_health.db",
        connect_args={"check_same_thread": False}
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
