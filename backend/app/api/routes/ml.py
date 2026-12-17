"""ML model API routes."""
from fastapi import APIRouter, HTTPException
from app.services.inference_worker import inference_worker

router = APIRouter()


@router.get("/status")
def ml_status():
    """Get ML inference worker status."""
    return {
        "running": inference_worker.is_running,
        "model_loaded": inference_worker.model_loaded,
        "camera_windows": list(inference_worker.camera_windows.keys()),
    }


@router.post("/reload")
def reload_model():
    """Reload ML models."""
    try:
        inference_worker.load_models()
        return {"message": "Models reloaded successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
