"""Alert Pydantic schemas."""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AlertBase(BaseModel):
    camera_id: int
    title: str
    description: Optional[str] = None
    severity: Optional[str] = "medium"
    confidence: Optional[float] = 0.0
    behavior_type: Optional[str] = None


class AlertCreate(AlertBase):
    pass


class AlertResponse(AlertBase):
    id: int
    snapshot_url: Optional[str] = None
    video_clip_url: Optional[str] = None
    is_resolved: bool
    created_at: datetime
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AlertUpdate(BaseModel):
    is_resolved: Optional[bool] = None
