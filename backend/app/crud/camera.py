"""Camera CRUD operations."""
from sqlalchemy.orm import Session
from typing import Optional, List
from datetime import datetime

from app.models.camera import Camera
from app.schemas.camera import CameraCreate, CameraUpdate


def get_camera(db: Session, camera_id: int) -> Optional[Camera]:
    return db.query(Camera).filter(Camera.id == camera_id).first()


def get_camera_by_name(db: Session, name: str) -> Optional[Camera]:
    return db.query(Camera).filter(Camera.name == name).first()


def get_cameras(db: Session, skip: int = 0, limit: int = 100) -> List[Camera]:
    return db.query(Camera).offset(skip).limit(limit).all()


def get_active_cameras(db: Session) -> List[Camera]:
    return db.query(Camera).filter(Camera.is_active == True).all()


def create_camera(db: Session, camera: CameraCreate) -> Camera:
    db_camera = Camera(**camera.model_dump())
    db.add(db_camera)
    db.commit()
    db.refresh(db_camera)
    return db_camera


def update_camera(db: Session, camera_id: int, camera_update: CameraUpdate) -> Optional[Camera]:
    db_camera = get_camera(db, camera_id)
    if not db_camera:
        return None
    update_data = camera_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_camera, field, value)
    db_camera.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_camera)
    return db_camera


def delete_camera(db: Session, camera_id: int) -> bool:
    db_camera = get_camera(db, camera_id)
    if not db_camera:
        return False
    db.delete(db_camera)
    db.commit()
    return True


def update_camera_status(db: Session, camera_id: int, is_online: bool) -> Optional[Camera]:
    db_camera = get_camera(db, camera_id)
    if not db_camera:
        return None
    db_camera.is_online = is_online
    db_camera.last_seen = datetime.utcnow()
    db.commit()
    db.refresh(db_camera)
    return db_camera
