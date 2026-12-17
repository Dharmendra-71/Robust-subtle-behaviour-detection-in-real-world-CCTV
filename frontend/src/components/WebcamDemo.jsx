import { useState, useEffect, useRef } from 'react'
import { api } from '../services/api'
import { Camera, AlertCircle, CheckCircle2, Play, Square, Monitor, RefreshCcw } from 'lucide-react'

const SEVERITY_STYLES = {
  critical: { color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30' },
  high: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  medium: { color: 'text-security-400', bg: 'bg-security-500/10', border: 'border-security-500/30' },
  low: { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30' },
}

export default function WebcamDemo() {
  const [isStreaming, setIsStreaming] = useState(false)
  const [detection, setDetection] = useState(null)
  const [isDetecting, setIsDetecting] = useState(false)
  const [error, setError] = useState(null)
  const [detectionHistory, setDetectionHistory] = useState([])
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const animationRef = useRef(null)
  const detectionIntervalRef = useRef(null)

  const behaviorLabels = {
    normal: 'Normal Activity',
    loitering: 'Loitering Detected',
    fall: 'Fall Detected',
    fighting: 'Fighting Detected',
    abandoned_object: 'Abandoned Object',
    tailgating: 'Tailgating Detected',
    face_touching: 'Face Touching',
    running: 'Running Detected',
  }

  useEffect(() => {
    return () => {
      stopStream()
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current)
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  const startStream = async () => {
    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
      })
      streamRef.current = stream
      videoRef.current.srcObject = stream
      setIsStreaming(true)
    } catch (err) {
      setError('Camera access denied or camera not available. Please allow camera permissions.')
      console.error('Camera error:', err)
    }
  }

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsStreaming(false)
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current)
      detectionIntervalRef.current = null
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
  }

  const startDetection = () => {
    if (!isStreaming) return
    setIsDetecting(true)
    detectionIntervalRef.current = setInterval(() => {
      sendFrameForDetection()
    }, 2000) // Run detection every 2 seconds
  }

  const stopDetection = () => {
    setIsDetecting(false)
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current)
      detectionIntervalRef.current = null
    }
  }

  const sendFrameForDetection = async () => {
    if (!videoRef.current || !canvasRef.current) return

    const canvas = canvasRef.current
    canvas.width = videoRef.current.videoWidth || 640
    canvas.height = videoRef.current.videoHeight || 480
    const ctx = canvas.getContext('2d')
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)

    const imageData = canvas.toDataURL('image/jpeg', 0.7)

    try {
      const response = await api.post('/demo/detect', {
        image: imageData,
        camera_id: 0,
      })
      const newDetection = response.data
      setDetection(newDetection)

      if (newDetection.behavior !== 'normal') {
        setDetectionHistory((prev) => [
          { ...newDetection, id: Date.now() },
          ...prev.slice(0, 9),
        ])
      }
    } catch (err) {
      console.error('Detection error:', err)
    }
  }

  const resetDemo = () => {
    setDetection(null)
    setDetectionHistory([])
    setError(null)
  }

  if (error) {
    return (
      <div className="card p-8 text-center">
        <AlertCircle className="w-12 h-12 text-rose-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-slate-100 mb-2">Camera Access Error</h3>
        <p className="text-slate-400 mb-4">{error}</p>
        <button
          onClick={startStream}
          className="btn-green px-6 py-2"
        >
          <Play className="w-4 h-4 mr-2" /> Retry Camera Access
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Webcam Demo</h2>
          <p className="text-slate-400">
            Real-time abnormal behaviour detection using your laptop webcam
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded text-xs font-bold ${
            isStreaming ? 'bg-green-500/20 text-green-400' : 'bg-slate-700/20 text-slate-400'
          }`}>
            {isStreaming ? 'CAMERA LIVE' : 'CAMERA OFF'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Webcam Feed */}
        <div className="card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
              <Monitor className="w-5 h-5 text-security-400" />
              Live Webcam Feed
            </h3>
            <div className="flex items-center gap-2">
              {!isStreaming ? (
                <button
                  onClick={startStream}
                  className="btn-green px-4 py-2"
                >
                  <Play className="w-4 h-4 mr-2" /> Start Camera
                </button>
              ) : (
                <button
                  onClick={stopStream}
                  className="btn-outline px-4 py-2"
                >
                  <Square className="w-4 h-4 mr-2" /> Stop Camera
                </button>
              )}
            </div>
          </div>

          <div className="relative aspect-video rounded-xl bg-black overflow-hidden border border-slate-700 mb-4">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
              style={{ display: isStreaming ? 'block' : 'none' }}
            />
            {!isStreaming && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
                <Camera className="w-16 h-16 text-slate-600" />
                <p className="mt-2 text-slate-500 text-sm">Click "Start Camera" to begin</p>
              </div>
            )}
            {isDetecting && (
              <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 rounded-full bg-security-900 border border-security-500/50 backdrop-blur-sm animate-pulse">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs text-security-400 font-medium">DETECTING...</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={isStreaming ? startDetection : () => {}}
              onMouseLeave={stopDetection}
              onMouseEnter={startDetection}
              disabled={!isStreaming || isDetecting}
              className={`btn-green px-4 py-2 w-full ${
                !isStreaming ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isDetecting ? (
                <>
                  <RefreshCcw className="w-4 h-4 mr-2 animate-spin" />
                  Hover to Detect
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 mr-2" />
                  Start Detection
                </>
              )}
            </button>
            <button
              onClick={resetDemo}
              className="btn-outline px-4 py-2"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Detection Results */}
        <div className="card p-4">
          <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-security-400" />
            Detection Results
          </h3>

          <div className="space-y-4">
            {detection ? (
              <div className={`p-4 rounded-xl border ${SEVERITY_STYLES[detection.severity]?.border || 'border-security-500/30'}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${SEVERITY_STYLES[detection.severity]?.bg || 'bg-security-500/10'}`}>
                      <AlertCircle className={`w-4 h-4 ${SEVERITY_STYLES[detection.severity]?.color || 'text-security-400'}`} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-100">{behaviorLabels[detection.behavior] || detection.behavior}</h4>
                      <p className="text-xs text-slate-500">{new Date(detection.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${SEVERITY_STYLES[detection.severity]?.color || 'text-security-400'}`}>
                    {detection.severity.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div>
                    <p className="text-slate-500 uppercase text-xs tracking-wider">Confidence</p>
                    <p className="font-mono text-slate-100">{Math.round(detection.confidence * 100)}%</p>
                  </div>
                  <div>
                    <p className="text-slate-500 uppercase text-xs tracking-wider">Persons</p>
                    <p className="font-mono text-slate-100">{detection.persons_detected}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No detections yet. Start camera and enable detection.</p>
              </div>
            )}

            <div>
              <h4 className="text-sm font-semibold text-slate-300 mb-2 uppercase tracking-wider">Detection History</h4>
              {detectionHistory.length > 0 ? (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {detectionHistory.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-2 bg-security-900/50 rounded-lg border border-slate-800/50 text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full ${SEVERITY_STYLES[item.severity]?.color || 'text-security-400'}`} />
                        <span className="text-slate-200">{behaviorLabels[item.behavior] || item.behavior}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-slate-500">{Math.round(item.confidence * 100)}%</span>
                        <span className="text-xs text-slate-500">{new Date(item.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center">No abnormal behavior detected.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card p-4 bg-security-900/50 border border-slate-800/50">
        <h4 className="text-sm font-semibold text-slate-300 mb-2 uppercase tracking-wider">How to Use</h4>
        <ul className="text-sm text-slate-400 space-y-2 list-disc pl-5">
          <li>Click <strong>Start Camera</strong> to access your webcam</li>
          <li>Allow camera permissions when prompted by your browser</li>
          <li>Hover over <strong>Start Detection</strong> to enable real-time inference</li>
          <li>Watch for abnormal behavior alerts appear in the results panel</li>
          <li>All processing happens in real-time using ML models</li>
        </ul>
      </div>
    </div>
  )
}
