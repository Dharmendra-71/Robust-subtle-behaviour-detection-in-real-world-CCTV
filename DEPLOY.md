# 🚀 Deployment Guide - CCTV Abnormal Behaviour Detection

## Architecture Overview

| Component | Platform | Cost | URL |
|-----------|----------|------|-----|
| Frontend (React) | Vercel | Free | `https://your-app.vercel.app` |
| Backend (FastAPI) | Render | Free | `https://your-backend.onrender.com` |

---

## Step 1: Push Code to GitHub (Already Done ✅)

Your code is already on GitHub:
- https://github.com/Dharmendra-71/Robust-subtle-behaviour-detection-in-real-world-CCTV

---

## Step 2: Deploy Backend to Render

### 2.1 Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up with your GitHub account

### 2.2 Create Web Service
1. Click **"New"** → **"Web Service"**
2. Select your repository: `Robust-subtle-behaviour-detection-in-real-world-CCTV`
3. Configure:
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

### 2.3 Add Environment Variables
In Render dashboard, add:
| Key | Value |
|-----|-------|
| `DATABASE_URL` | `sqlite:///./cctv_detection.db` |
| `FFMPEG_PATH` | `ffmpeg` |

### 2.4 Deploy
Click **Create Web Service** and wait 5-10 minutes.

### 2.5 Save Backend URL
After deployment, save this URL:
```
https://cctv-backend-xyz.onrender.com
```

---

## Step 3: Deploy Frontend to Vercel

### 3.1 Install Vercel CLI
```bash
cd frontend
npm install -g vercel
```

### 3.2 Login and Deploy
```bash
vercel login
vercel --prod
```

### 3.3 Configure During Setup
- **Project name**: `cctv-abnormal-detection`
- **Framework**: Vite
- **Build command**: `npm install && npm run build`
- **Output directory**: `dist`
- **Directory**: `./`
- **Override settings**: No

### 3.4 Save Frontend URL
After deployment, save this URL:
```
https://cctv-abnormal-detection.vercel.app
```

---

## Step 4: Connect Frontend to Backend

### 4.1 Get Your Backend URL
From Render dashboard, copy your backend URL:
```
https://cctv-backend-xyz.onrender.com
```

### 4.2 Update Frontend API URL
Edit `frontend/src/services/api.js`:
```javascript
const API_BASE = import.meta.env.VITE_API_URL || 'https://cctv-backend-xyz.onrender.com'
```

### 4.3 Update Vercel Config
Edit `frontend/vercel.json`:
```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://cctv-backend-xyz.onrender.com/api/$1" }
  ]
}
```

### 4.4 Redeploy Frontend
```bash
vercel --prod
```

---

## Step 5: Update Backend CORS

Edit `backend/app/main.py` and update the `allow_origins` list:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://cctv-abnormal-detection.vercel.app",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Then redeploy backend on Render.

---

## Step 6: Test Your Deployment

| Test | URL | Expected Result |
|------|-----|-----------------|
| Backend Health | `https://cctv-backend-xyz.onrender.com/health` | `{"status": "healthy"}` |
| Frontend | `https://cctv-abnormal-detection.vercel.app` | Dashboard loads |
| Webcam Demo | `https://cctv-abnormal-detection.vercel.app/demo` | Camera access prompt |
| API Cameras | `https://cctv-backend-xyz.onrender.com/api/cameras/` | JSON list |
| API Docs | `https://cctv-backend-xyz.onrender.com/docs` | Swagger UI |

---

## ⚠️ Important Notes

### WebSocket Limitations
Vercel does NOT support WebSockets. The frontend uses polling instead of WebSocket connections for alerts.

### Render Free Tier
- Backend sleeps after 30 minutes of inactivity
- First request after sleep takes ~30 seconds to wake up
- Consider upgrading to paid tier for production

### Webcam Demo
- Requires HTTPS (Vercel provides this automatically)
- Users must grant camera permissions in browser
- Works on modern browsers (Chrome, Firefox, Edge, Safari)

### FFmpeg
- Render automatically has FFmpeg available
- Backend converts RTSP streams to HLS for browser playback

---

## 📋 Quick Commands

```bash
# Frontend deployment
cd frontend
npm install -g vercel
vercel login
vercel --prod

# Backend deployment
# Done via Render dashboard (render.com)

# Update API URL
# Edit frontend/src/services/api.js with your Render backend URL
# Then: vercel --prod
```

---

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS Error | Update `allow_origins` in `backend/app/main.py` |
| Backend Sleeps | Upgrade Render plan or add keep-alive ping |
| Webcam Not Working | Ensure HTTPS, grant camera permissions |
| Build Fails | Check Vercel/Render build logs |
| API Not Found | Verify API_URL in `frontend/src/services/api.js` |

---

## 📞 Support

If you encounter issues:
1. Check Render deployment logs
2. Check Vercel deployment logs
3. Verify CORS settings
4. Test API endpoints directly in browser
