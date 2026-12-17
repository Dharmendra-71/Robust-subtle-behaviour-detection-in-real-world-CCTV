"""Camera Pydantic schemas."""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CameraBase(BaseModel):
    name: str
    rtsp_url: str
    location: Optional[str] = "Unknown"
    fps: Optional[float] = 25.0
    resolution: Optional[str] = "1920x1080"
    detection_enabled: Optional[bool] = True
    sensitivity: Optional[float] = 0.7


class CameraCreate(CameraBase):
    pass


class CameraUpdate(BaseModel):
    name: Optional[str] = None
    rtsp_url: Optional[str] = None
    location: Optional[str] = None
    is_active: Optional[bool] = None
    fps: Optional[float] = None
    resolution: Optional[str] = None
    detection_enabled: Optional[bool] = None
    sensitivity: Optional[float] = None


class CameraResponse(CameraBase):
    id: int
    is_online: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    last_seen: Optional[datetime] = None

    class Config:
        from_attributes = True


class CameraStatus(BaseModel):
    id: int
    name: str
    is_online: bool
    is_active: bool
    fps: float
