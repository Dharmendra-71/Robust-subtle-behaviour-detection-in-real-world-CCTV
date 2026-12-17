"""Main FastAPI application entry point."""
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import logging

from app.core.config import settings
from app.db.session import engine, Base
from app.api.routes import cameras, alerts, streams, ml, demo
from app.websocket.manager import manager
from app.services.stream_manager import stream_manager
from app.services.inference_worker import inference_worker

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting CCTV Abnormal Detection System...")
    Base.metadata.create_all(bind=engine)
    await stream_manager.start()
    await inference_worker.start()
    logger.info("System initialized successfully")
    yield
    logger.info("Shutting down...")
    await stream_manager.stop()
    await inference_worker.stop()


app = FastAPI(
    title="CCTV Abnormal Behaviour Detection",
    description="Real-time abnormal activity detection from IP cameras with ML models",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")
app.mount("/streams", StaticFiles(directory="streams"), name="streams")

app.include_router(cameras.router, prefix="/api/cameras", tags=["Cameras"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Alerts"])
app.include_router(streams.router, prefix="/api/streams", tags=["Streams"])
app.include_router(ml.router, prefix="/api/ml", tags=["ML Models"])
app.include_router(demo.router, prefix="/api/demo", tags=["Demo"])


@app.get("/")
async def root():
    return {
        "message": "CCTV Abnormal Behaviour Detection API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "cameras": len(stream_manager.active_streams),
        "inference_worker": inference_worker.is_running,
    }


@app.websocket("/ws/alerts")
async def websocket_alerts(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
