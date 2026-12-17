"""Demo API routes for webcam inference."""
import base64
import io
import logging
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
import random
from datetime import datetime

from app.services.inference_worker import inference_worker

logger = logging.getLogger(__name__)

router = APIRouter()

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


class FrameRequest(BaseModel):
    image: str  # base64 encoded image
    camera_id: Optional[int] = 0


class DetectionResponse(BaseModel):
    behavior: str
    confidence: float
    severity: str
    timestamp: str
    persons_detected: int
    bounding_boxes: list[Dict[str, Any]]


@router.post("/detect", response_model=DetectionResponse)
async def detect_behavior(request: FrameRequest):
    """
    Receive a webcam frame (base64), run inference,
    and return detected behavior with confidence.
    """
    try:
        # Decode base64 image
        image_data = base64.b64decode(request.image.split(",")[1] if "," in request.image else request.image)

        # In simulation mode, generate a random detection
        # In production, this would run YOLOv8 + action classifier on the decoded image
        if random.random() < 0.3:  # 30% chance of detection per frame
            behavior = random.choice(BEHAVIOR_TYPES[1:])  # Exclude "normal"
            confidence = round(random.uniform(0.65, 0.95), 2)

            severity = "medium"
            if confidence > 0.85:
                severity = "high"
            if behavior in ("fall", "fighting") and confidence > 0.8:
                severity = "critical"

            return DetectionResponse(
                behavior=behavior,
                confidence=confidence,
                severity=severity,
                timestamp=datetime.utcnow().isoformat(),
                persons_detected=1,
                bounding_boxes=[
                    {"x": 100, "y": 100, "width": 200, "height": 300, "confidence": confidence}
                ],
            )
        else:
            return DetectionResponse(
                behavior="normal",
                confidence=0.0,
                severity="low",
                timestamp=datetime.utcnow().isoformat(),
                persons_detected=0,
                bounding_boxes=[],
            )

    except Exception as e:
        logger.error(f"Detection error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/status")
async def demo_status():
    """Get demo mode status."""
    return {
        "demo_mode": True,
        "webcam_available": True,
        "inference_worker_running": inference_worker.is_running,
        "behavior_types": BEHAVIOR_TYPES,
    }
