from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .settings import settings
from .routers import auth, board, delivery, prenatal
from .db import engine
from .models import Base

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="L&D Overlay API",
    description="Labor & Delivery EMR System API",
    version="1.0.0",
    docs_url="/docs" if settings.app_env == "development" else None,
    redoc_url="/redoc" if settings.app_env == "development" else None,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["authentication"])
app.include_router(board.router, prefix="/api", tags=["board"])
app.include_router(delivery.router, prefix="/api/delivery", tags=["delivery"])
# app.include_router(exports.router, prefix="/api", tags=["exports"])  # Temporarily disabled due to WeasyPrint dependencies
app.include_router(prenatal.router, prefix="/api/prenatal", tags=["prenatal"])


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok"}


@app.get("/")
async def root():
    """Root endpoint"""
    return {"message": "L&D Overlay API", "version": "1.0.0"}