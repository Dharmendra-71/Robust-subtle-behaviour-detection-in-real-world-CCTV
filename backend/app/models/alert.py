"""Alert database model."""
from sqlalchemy import Column, Integer, String, DateTime, Text, Float, ForeignKey, Boolean
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.db.session import Base


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    severity = Column(String(50), default="medium")
    confidence = Column(Float, default=0.0)
    behavior_type = Column(String(100), nullable=True)
    snapshot_url = Column(String(500), nullable=True)
    video_clip_url = Column(String(500), nullable=True)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    camera = relationship("Camera", back_populates="alerts")


from app.models.camera import Camera  # noqa: E402
Camera.alerts = relationship("Alert", order_by="desc(Alert.created_at)", back_populates="camera")
