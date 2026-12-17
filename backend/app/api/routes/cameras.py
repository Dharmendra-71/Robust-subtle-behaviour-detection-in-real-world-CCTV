"""Camera API routes."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.api.deps import get_db
from app.crud import camera as camera_crud
from app.schemas.camera import CameraCreate, CameraUpdate, CameraResponse, CameraStatus
from app.services.stream_manager import stream_manager

router = APIRouter()


@router.get("/", response_model=List[CameraResponse])
def list_cameras(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    """List all cameras."""
    return camera_crud.get_cameras(db, skip=skip, limit=limit)


@router.post("/", response_model=CameraResponse)
def create_camera(camera: CameraCreate, db: Session = Depends(get_db)):
    """Add a new camera."""
    existing = camera_crud.get_camera_by_name(db, camera.name)
    if existing:
        raise HTTPException(status_code=400, detail="Camera with this name already exists")
    return camera_crud.create_camera(db, camera)


@router.get("/{camera_id}", response_model=CameraResponse)
def get_camera(camera_id: int, db: Session = Depends(get_db)):
    """Get a single camera by ID."""
    db_camera = camera_crud.get_camera(db, camera_id)
    if not db_camera:
        raise HTTPException(status_code=404, detail="Camera not found")
    return db_camera


@router.put("/{camera_id}", response_model=CameraResponse)
def update_camera(
    camera_id: int,
    camera_update: CameraUpdate,
    db: Session = Depends(get_db),
):
    """Update camera settings."""
    db_camera = camera_crud.update_camera(db, camera_id, camera_update)
    if not db_camera:
        raise HTTPException(status_code=404, detail="Camera not found")
    return db_camera


@router.delete("/{camera_id}")
def delete_camera(camera_id: int, db: Session = Depends(get_db)):
    """Delete a camera."""
    success = camera_crud.delete_camera(db, camera_id)
    if not success:
        raise HTTPException(status_code=404, detail="Camera not found")
    return {"message": "Camera deleted successfully"}


@router.get("/{camera_id}/status", response_model=CameraStatus)
def get_camera_status(camera_id: int, db: Session = Depends(get_db)):
    """Get camera online status."""
    db_camera = camera_crud.get_camera(db, camera_id)
    if not db_camera:
        raise HTTPException(status_code=404, detail="Camera not found")
    is_online = camera_id in stream_manager.active_streams
    return CameraStatus(
        id=db_camera.id,
        name=db_camera.name,
        is_online=is_online,
        is_active=db_camera.is_active,
        fps=db_camera.fps,
    )


@router.post("/{camera_id}/start")
def start_camera_stream(camera_id: int, db: Session = Depends(get_db)):
    """Start streaming from a camera."""
    db_camera = camera_crud.get_camera(db, camera_id)
    if not db_camera:
        raise HTTPException(status_code=404, detail="Camera not found")
    success = stream_manager.add_stream(camera_id, db_camera.rtsp_url)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to start stream")
    camera_crud.update_camera_status(db, camera_id, True)
    return {"message": "Stream started"}


@router.post("/{camera_id}/stop")
def stop_camera_stream(camera_id: int, db: Session = Depends(get_db)):
    """Stop streaming from a camera."""
    db_camera = camera_crud.get_camera(db, camera_id)
    if not db_camera:
        raise HTTPException(status_code=404, detail="Camera not found")
    stream_manager.remove_stream(camera_id)
    camera_crud.update_camera_status(db, camera_id, False)
    return {"message": "Stream stopped"}
