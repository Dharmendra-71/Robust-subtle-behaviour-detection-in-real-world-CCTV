"""FFmpeg stream manager for RTSP to HLS conversion."""
import asyncio
import logging
import os
import subprocess
from typing import Dict, Optional

logger = logging.getLogger(__name__)


class StreamManager:
    def __init__(self):
        self.active_streams: Dict[int, subprocess.Popen] = {}
        self.hls_dir = "streams"
        os.makedirs(self.hls_dir, exist_ok=True)

    async def start(self):
        logger.info("Stream manager started")

    async def stop(self):
        for camera_id, proc in list(self.active_streams.items()):
            self.remove_stream(camera_id)
        logger.info("Stream manager stopped")

    def add_stream(self, camera_id: int, rtsp_url: str) -> bool:
        """Start FFmpeg to convert RTSP to HLS."""
        if camera_id in self.active_streams:
            return True

        camera_hls_dir = os.path.join(self.hls_dir, str(camera_id))
        os.makedirs(camera_hls_dir, exist_ok=True)
        playlist_path = os.path.join(camera_hls_dir, "playlist.m3u8")

        cmd = [
            "ffmpeg",
            "-y",
            "-rtsp_transport", "tcp",
            "-i", rtsp_url,
            "-c:v", "copy",
            "-f", "hls",
            "-hls_time", "2",
            "-hls_list_size", "5",
            "-hls_flags", "delete_segments",
            playlist_path,
        ]

        try:
            proc = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
            )
            self.active_streams[camera_id] = proc
            logger.info(f"Started stream for camera {camera_id}")
            return True
        except Exception as e:
            logger.error(f"Failed to start stream for camera {camera_id}: {e}")
            return False

    def remove_stream(self, camera_id: int):
        """Stop FFmpeg process for a camera."""
        if camera_id in self.active_streams:
            proc = self.active_streams[camera_id]
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
            del self.active_streams[camera_id]
            logger.info(f"Stopped stream for camera {camera_id}")

    def get_hls_url(self, camera_id: int) -> Optional[str]:
        """Get HLS playlist URL for a camera."""
        if camera_id in self.active_streams:
            return f"/streams/{camera_id}/playlist.m3u8"
        return None


stream_manager = StreamManager()
