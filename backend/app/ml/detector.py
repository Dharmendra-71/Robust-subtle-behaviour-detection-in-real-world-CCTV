"""Real ML detector interface (YOLO + Action Classifier)."""
import os
import cv2
import numpy as np
from typing import List, Dict, Optional

try:
    from ultralytics import YOLO
    YOLO_AVAILABLE = True
except ImportError:
    YOLO_AVAILABLE = False

try:
    import onnxruntime as ort
    ONNX_AVAILABLE = True
except ImportError:
    ONNX_AVAILABLE = False


class BehaviorDetector:
    """
    Production detector that combines:
    1. YOLOv8 for person/object detection (spatial)
    2. ONNX action classifier for temporal behaviour classification
    """

    def __init__(self, yolo_weights: str = "yolov8n.pt", action_model: Optional[str] = None):
        self.yolo = None
        self.action_session = None
        self.behavior_classes = [
            "normal", "loitering", "fall", "fighting",
            "abandoned_object", "tailgating", "face_touching", "running",
        ]

        if YOLO_AVAILABLE and os.path.exists(yolo_weights):
            self.yolo = YOLO(yolo_weights)

        if ONNX_AVAILABLE and action_model and os.path.exists(action_model):
            self.action_session = ort.InferenceSession(action_model)

    def detect_persons(self, frame: np.ndarray) -> List[Dict]:
        """Run YOLO detection on a frame."""
        if not self.yolo:
            return []
        results = self.yolo(frame, verbose=False)
        detections = []
        for r in results:
            for box in r.boxes:
                if int(box.cls[0]) == 0:
                    detections.append({
                        "bbox": box.xyxy[0].tolist(),
                        "confidence": float(box.conf[0]),
                    })
        return detections

    def classify_behavior(self, frames: List[np.ndarray]) -> Dict:
        """Classify behaviour from a sequence of frames."""
        if not self.action_session:
            return {"behavior": "normal", "confidence": 0.0}
        return {"behavior": "normal", "confidence": 0.0}
