# CCTV Abnormal Behaviour Detection

A complete web-based system for detecting abnormal/subtle behaviours in real-world CCTV footage.

## Features

- **Camera Management**: Add IP cameras via RTSP, view online/offline status
- **Live Streaming**: RTSP-to-HLS conversion via FFmpeg for browser playback
- **ML Detection**: YOLOv8 person detection + temporal behaviour classification
- **Real-time Alerts**: WebSocket-powered alert notifications
- **Green Theme**: Dark security-ops dashboard with emerald accents
- **Alert Timeline**: Filterable history of detected events

## Tech Stack

- **Backend**: FastAPI, SQLAlchemy, SQLite/PostgreSQL
- **Frontend**: React, Tailwind CSS, Vite, Lucide React
- **Streaming**: FFmpeg (RTSP → HLS)
- **ML**: PyTorch, Ultralytics YOLOv8, ONNX Runtime
- **Real-time**: WebSockets

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- FFmpeg installed on your system

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Using Docker

```bash
docker-compose up --build
```

## Access

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Adding a Camera

1. Go to the Cameras page
2. Click "Add Camera"
3. Enter the RTSP URL (e.g., rtsp://admin:password@192.168.1.100:554/stream)
4. The system will start HLS streaming and ML inference automatically

## ML Models

Place your model files in `backend/ml_models/`:
- `yolov8n.pt` - YOLOv8 nano weights for person detection
- `action_classifier.onnx` - Temporal action classification model

The system runs in simulation mode if no model weights are found, generating random alerts for demonstration.
