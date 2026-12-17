import { useState, useEffect } from 'react'
import { api } from '../services/api'
import { useAlerts } from '../services/websocket'
import AlertTimeline from '../components/AlertTimeline'
import { Filter, Clock, RotateCcw } from 'lucide-react'

export default function Alerts() {
  const [alerts, setAlerts] = useState([])
  const [filter, setFilter] = useState({ severity: '', resolved: false })
  const { lastAlert } = useAlerts()

  useEffect(() => {
    loadAlerts()
  }, [filter.severity, filter.resolved])

  useEffect(() => {
    if (lastAlert) {
      setAlerts((prev) => [lastAlert, ...prev])
    }
  }, [lastAlert])

  const loadAlerts = async () => {
    try {
      const params = new URLSearchParams()
      if (filter.severity) params.set('severity', filter.severity)
      if (filter.resolved !== undefined) params.set('is_resolved', String(filter.resolved))
      const res = await api.get(`/alerts/?${params.toString()}`)
      setAlerts(res.data)
    } catch (e) {
      console.error(e)
    }
  }

  const handleResolve = async (id) => {
    await api.put(`/alerts/${id}/resolve`)
    loadAlerts()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Alerts</h2>
          <p className="text-slate-400">Detected abnormal behaviour events</p>
        </div>
        <button
          onClick={loadAlerts}
          className="btn-outline"
        >
          <RotateCcw className="w-4 h-4 mr-2" /> Refresh
        </button>
      </div>

      <div className="card">
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setFilter({ ...filter, severity: '' })}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter.severity === ''
                ? 'bg-security-500/20 text-security-300 border border-security-500/30'
                : 'bg-slate-800/50 text-slate-400 border border-slate-700 hover:text-slate-200'
            }`}
          >
            All Severity
          </button>
          {['critical', 'high', 'medium', 'low'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilter({ ...filter, severity: sev })}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter.severity === sev
                  ? 'bg-security-500/20 text-security-300 border border-security-500/30'
                  : 'bg-slate-800/50 text-slate-400 border border-slate-700 hover:text-slate-200'
              }`}
            >
              {sev.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <AlertTimeline alerts={alerts} onResolve={handleResolve} />
    </div>
  )
}
