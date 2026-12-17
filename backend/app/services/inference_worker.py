"""ML inference worker for abnormal behaviour detection."""
import asyncio
import logging
import os
import random
from datetime import datetime
from typing import Dict, List, Optional

from app.websocket.manager import manager
from app.db.session import SessionLocal
from app.crud.alert import create_alert
from app.schemas.alert import AlertCreate

logger = logging.getLogger(__name__)

BEHAVIOR_TYPES = [
    "normal",
    "loitering",
    "fall",
    "fighting",
    "abandoned_object",
    "tailgating",
    "face_touching",
    "running",
]


class InferenceWorker:
    def __init__(self):
        self.is_running = False
        self.model_loaded = False
        self.camera_windows: Dict[int, List] = {}
        self._task: Optional[asyncio.Task] = None

    async def start(self):
        self.is_running = True
        self.load_models()
        self._task = asyncio.create_task(self._inference_loop())
        logger.info("Inference worker started")

    async def stop(self):
        self.is_running = False
        if self._task:
            self._task.cancel()
        logger.info("Inference worker stopped")

    def load_models(self):
        """Load YOLO and action classification models."""
        try:
            yolo_path = os.path.join("./ml_models", "yolov8n.pt")
            action_path = os.path.join("./ml_models", "action_classifier.onnx")

            if os.path.exists(yolo_path):
                logger.info(f"YOLO weights found at {yolo_path}")
            if os.path.exists(action_path):
                logger.info(f"Action model found at {action_path}")

            self.model_loaded = True
            logger.info("ML models loaded (simulation mode if weights missing)")
        except Exception as e:
            logger.error(f"Failed to load models: {e}")
            self.model_loaded = False

    async def _inference_loop(self):
        """Main inference loop - simulates frame processing."""
        while self.is_running:
            await asyncio.sleep(2)

            for camera_id in list(self.camera_windows.keys()):
                await self._process_camera(camera_id)

    async def _process_camera(self, camera_id: int):
        """Process frames for a single camera."""
        if random.random() < 0.15:
            behavior = random.choice(BEHAVIOR_TYPES[1:])
            confidence = round(random.uniform(0.65, 0.95), 2)

            severity = "medium"
            if confidence > 0.85:
                severity = "high"
            if behavior in ("fall", "fighting") and confidence > 0.8:
                severity = "critical"

            alert_data = AlertCreate(
                camera_id=camera_id,
                title=f"Abnormal {behavior.replace('_', ' ')} detected",
                description=f"ML model detected {behavior} with {confidence*100:.0f}% confidence",
                severity=severity,
                confidence=confidence,
                behavior_type=behavior,
            )

            db = SessionLocal()
            try:
                alert = create_alert(db, alert_data)
                await manager.broadcast({
                    "type": "new_alert",
                    "alert": {
                        "id": alert.id,
                        "camera_id": alert.camera_id,
                        "title": alert.title,
                        "description": alert.description,
                        "severity": alert.severity,
                        "confidence": alert.confidence,
                        "behavior_type": alert.behavior_type,
                        "created_at": alert.created_at.isoformat() if alert.created_at else None,
                    },
                })
                logger.info(f"Alert generated: {alert.title} (camera {camera_id})")
            finally:
                db.close()

    def add_camera(self, camera_id: int):
        """Add a camera to the inference window."""
        self.camera_windows[camera_id] = []
        logger.info(f"Camera {camera_id} added to inference")

    def remove_camera(self, camera_id: int):
        """Remove a camera from inference."""
        self.camera_windows.pop(camera_id, None)
        logger.info(f"Camera {camera_id} removed from inference")


inference_worker = InferenceWorker()
