"""Stream API routes."""
from fastapi import APIRouter, HTTPException
from app.services.stream_manager import stream_manager

router = APIRouter()


@router.get("/status")
def stream_status():
    """Get status of all active streams."""
    return {
        "active_streams": list(stream_manager.active_streams.keys()),
        "count": len(stream_manager.active_streams),
    }


@router.post("/{camera_id}/start")
def start_stream(camera_id: int, rtsp_url: str):
    """Start HLS stream for a camera."""
    success = stream_manager.add_stream(camera_id, rtsp_url)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to start stream")
    return {"message": "Stream started", "hls_url": f"/streams/{camera_id}/playlist.m3u8"}


@router.post("/{camera_id}/stop")
def stop_stream(camera_id: int):
    """Stop HLS stream for a camera."""
    stream_manager.remove_stream(camera_id)
    return {"message": "Stream stopped"}
