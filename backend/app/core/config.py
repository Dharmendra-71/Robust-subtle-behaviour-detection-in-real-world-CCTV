"""Application configuration."""
import os
from typing import List


class Settings:
    API_V1_STR: str = "/api"
    PROJECT_NAME: str = "CCTV Abnormal Detection"
    VERSION: str = "1.0.0"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./cctv_detection.db")
    MODEL_PATH: str = os.getenv("MODEL_PATH", "./ml_models")
    YOLO_WEIGHTS: str = os.getenv("YOLO_WEIGHTS", "yolov8n.pt")
    ACTION_MODEL: str = os.getenv("ACTION_MODEL", "action_classifier.onnx")
    INFERENCE_INTERVAL: float = float(os.getenv("INFERENCE_INTERVAL", "0.5"))
    CONFIDENCE_THRESHOLD: float = float(os.getenv("CONFIDENCE_THRESHOLD", "0.5"))
    ABNORMAL_THRESHOLD: float = float(os.getenv("ABNORMAL_THRESHOLD", "0.7"))
    FFMPEG_PATH: str = os.getenv("FFMPEG_PATH", "ffmpeg")
    HLS_SEGMENT_DURATION: int = int(os.getenv("HLS_SEGMENT_DURATION", "2"))
    HLS_PLAYLIST_SIZE: int = int(os.getenv("HLS_PLAYLIST_SIZE", "5"))
    STREAM_TIMEOUT: int = int(os.getenv("STREAM_TIMEOUT", "30"))
    BACKEND_CORS_ORIGINS: List[str] = ["*"]


settings = Settings()
