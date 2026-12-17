import { Play, AlertCircle, WifiOff, Cctv } from 'lucide-react'

const statusColors = {
  online: 'bg-green-500/20 text-green-400 border-green-500/30',
  offline: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  alert: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
}

export default function CameraCard({ camera, onView, onStart, onStop }) {
  return (
    <div className="card group cursor-pointer">
      <div className="aspect-video rounded-xl bg-black overflow-hidden relative mb-4 border border-slate-700">
        {camera.hlsUrl ? (
          <video
            className="w-full h-full object-cover"
            autoPlay
            muted
            playsInline
            poster="https://via.placeholder.com/640x360?text=Camera+Feed"
          >
            <source src={camera.hlsUrl} type="application/vnd.apple.mpegurl" />
          </video>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-900">
            <Cctv className="w-12 h-12 text-slate-600" />
          </div>
        )}
        <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full backdrop-blur-sm border border-white/10 bg-black/50">
          <div
            className={`w-2 h-2 rounded-full ${
              camera.is_online ? 'bg-green-400 animate-pulse' : 'bg-slate-500'
            }`}
          />
          <span className="text-xs font-medium text-slate-200">
            {camera.is_online ? 'LIVE' : 'OFFLINE'}
          </span>
        </div>
        {camera.hasAlert && (
          <div className="absolute top-3 right-3 p-2 rounded-lg bg-rose-900/90 border border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-pulse">
            <AlertCircle className="w-5 h-5 text-rose-400" />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-100">{camera.name}</h3>
          <p className="text-xs text-slate-500">{camera.location}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`badge text-xs ${statusColors[camera.is_online ? 'online' : 'offline']}`}>
            {camera.is_online ? 'ONLINE' : 'OFFLINE'}
          </span>
          {camera.is_online && (
            <button
              onClick={onStop}
              className="btn-outline px-3 py-1.5 text-xs"
            >
              <WifiOff className="w-3 h-3 mr-1" /> Stop
            </button>
          )}
          {!camera.is_online && (
            <button
              onClick={onStart}
              className="btn-green px-3 py-1.5 text-xs"
            >
              <Play className="w-3 h-3 mr-1" /> Start
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
