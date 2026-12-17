"""Camera database model."""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float
from sqlalchemy.sql import func

from app.db.session import Base


class Camera(Base):
    __tablename__ = "cameras"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    rtsp_url = Column(String(500), nullable=False)
    location = Column(String(255), default="Unknown")
    is_active = Column(Boolean, default=True)
    is_online = Column(Boolean, default=False)
    fps = Column(Float, default=25.0)
    resolution = Column(String(50), default="1920x1080")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_seen = Column(DateTime(timezone=True), nullable=True)
    detection_enabled = Column(Boolean, default=True)
    sensitivity = Column(Float, default=0.7)
