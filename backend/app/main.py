"""
FastAPI main application
"""
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import time
from typing import AsyncGenerator

from app.core.config import settings
from app.core.logging import logger
from app.core.exceptions import DXModelerException
from app.infrastructure.database.database import init_db, close_db
from app.infrastructure.cache.redis import redis_client

# Import API routes
from app.api.v1 import auth, strategy, okr, ai, initiative, workstream, system, kpi, member


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator:
    """Application lifespan events"""
    # Startup
    logger.info("Starting DX-Modeler application")

    # Initialize database
    await init_db()
    logger.info("Database initialized")

    # Connect to Redis
    await redis_client.connect()

    yield

    # Shutdown
    logger.info("Shutting down DX-Modeler application")

    # Close database connections
    await close_db()

    # Close Redis connection
    await redis_client.close()


# Create FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="Digital Transformation Delivery Model Design Tool",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log all requests"""
    start_time = time.time()

    # Generate request ID
    request_id = f"{int(start_time * 1000)}"
    request.state.request_id = request_id

    # Log request
    logger.info(
        f"Request started",
        extra={
            "request_id": request_id,
            "method": request.method,
            "url": str(request.url),
        }
    )

    response = await call_next(request)

    # Calculate processing time
    process_time = time.time() - start_time

    # Log response
    logger.info(
        f"Request completed",
        extra={
            "request_id": request_id,
            "method": request.method,
            "url": str(request.url),
            "status_code": response.status_code,
            "process_time": f"{process_time:.3f}s",
        }
    )

    response.headers["X-Request-ID"] = request_id
    response.headers["X-Process-Time"] = f"{process_time:.3f}"

    return response


# Exception handlers
@app.exception_handler(DXModelerException)
async def dx_modeler_exception_handler(request: Request, exc: DXModelerException):
    """Handle custom exceptions"""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": {
                "code": exc.__class__.__name__,
                "message": exc.message,
                "details": exc.details,
            },
            "meta": {
                "timestamp": time.time(),
                "request_id": getattr(request.state, "request_id", None),
            }
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle general exceptions"""
    logger.error(
        f"Unhandled exception: {exc}",
        exc_info=True,
        extra={"request_id": getattr(request.state, "request_id", None)}
    )

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "error": {
                "code": "InternalServerError",
                "message": "An unexpected error occurred",
                "details": str(exc) if settings.DEBUG else None,
            },
            "meta": {
                "timestamp": time.time(),
                "request_id": getattr(request.state, "request_id", None),
            }
        }
    )


# Health check endpoints
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "success": True,
        "data": {
            "status": "healthy",
            "version": settings.VERSION,
        }
    }


@app.get("/ready")
async def readiness_check():
    """Readiness check endpoint"""
    # TODO: Add database and Redis connectivity checks
    return {
        "success": True,
        "data": {
            "status": "ready",
        }
    }


# Root endpoint
@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "success": True,
        "data": {
            "name": settings.APP_NAME,
            "version": settings.VERSION,
            "description": "Digital Transformation Delivery Model Design Tool",
            "documentation": "/docs",
        }
    }


# Include API routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(strategy.router, prefix="/api/v1/strategies", tags=["Strategy"])
app.include_router(okr.router, prefix="/api/v1/okrs", tags=["OKR"])
app.include_router(ai.router, prefix="/api/v1", tags=["AI"])
app.include_router(initiative.router, prefix="/api/v1", tags=["Initiatives"])
app.include_router(workstream.router, prefix="/api/v1", tags=["Workstreams"])
app.include_router(system.router, prefix="/api/v1", tags=["Systems"])
app.include_router(kpi.router, prefix="/api/v1", tags=["KPIs"])
app.include_router(member.router, prefix="/api/v1", tags=["Members"])
