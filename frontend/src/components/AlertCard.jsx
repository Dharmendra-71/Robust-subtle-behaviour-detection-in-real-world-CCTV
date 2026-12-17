import { Clock, Camera, ChevronRight } from 'lucide-react'

const SEVERITY_STYLES = {
  critical: {
    color: 'border-rose-500 bg-rose-500/10 text-rose-400',
    icon: '🔴',
  },
  high: {
    color: 'border-amber-500 bg-amber-500/10 text-amber-400',
    icon: '🟠',
  },
  medium: {
    color: 'border-security-500 bg-security-500/10 text-security-400',
    icon: '🟢',
  },
  low: {
    color: 'border-slate-500 bg-slate-500/10 text-slate-400',
    icon: '⚪',
  },
}

export default function AlertCard({ alert, onResolve }) {
  const style = SEVERITY_STYLES[alert.severity] || SEVERITY_STYLES.medium

  return (
    <div className="card border-l-4 ${style.color.split(' ')[0]}">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{style.icon}</span>
            <span className={`font-bold ${style.color.split(' ').pop()}`}>
              {alert.severity.toUpperCase()}
            </span>
            <span className="ml-auto text-xs text-slate-500">
              <Clock className="w-3 h-3 mr-1 inline" />
              {new Date(alert.created_at).toLocaleString()}
            </span>
          </div>
          <h3 className="font-semibold text-slate-100 mb-1">{alert.title}</h3>
          <p className="text-sm text-slate-400 mb-3">{alert.description}</p>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Camera className="w-3 h-3" />
            <span>Camera {alert.camera_id}</span>
            <span>•</span>
            <span>{alert.behavior_type || 'unknown'}</span>
            <span>•</span>
            <span>{Math.round(alert.confidence * 100)}% confidence</span>
          </div>
        </div>
        {!alert.is_resolved && (
          <button
            onClick={onResolve}
            className="btn-green px-3 py-1.5 text-xs"
          >
            Resolve
          </button>
        )}
      </div>
    </div>
  )
}
