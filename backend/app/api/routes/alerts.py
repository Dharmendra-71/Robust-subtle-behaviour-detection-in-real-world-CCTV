"""Alert API routes."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.api.deps import get_db
from app.crud import alert as alert_crud
from app.schemas.alert import AlertCreate, AlertResponse, AlertUpdate

router = APIRouter()


@router.get("/", response_model=List[AlertResponse])
def list_alerts(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    camera_id: Optional[int] = Query(None),
    severity: Optional[str] = Query(None),
    is_resolved: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
):
    """List alerts with optional filtering."""
    return alert_crud.get_alerts(
        db, skip=skip, limit=limit,
        camera_id=camera_id, severity=severity, is_resolved=is_resolved
    )


@router.post("/", response_model=AlertResponse)
def create_alert(alert: AlertCreate, db: Session = Depends(get_db)):
    """Create a new alert (used by ML worker)."""
    return alert_crud.create_alert(db, alert)


@router.get("/{alert_id}", response_model=AlertResponse)
def get_alert(alert_id: int, db: Session = Depends(get_db)):
    """Get a single alert."""
    db_alert = alert_crud.get_alert(db, alert_id)
    if not db_alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return db_alert


@router.put("/{alert_id}/resolve")
def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    """Mark an alert as resolved."""
    db_alert = alert_crud.resolve_alert(db, alert_id)
    if not db_alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"message": "Alert resolved"}
