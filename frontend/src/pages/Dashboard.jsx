import { useState, useEffect } from 'react'
import { useAlerts } from '../services/websocket'
import { api } from '../services/api'
import CameraGrid from '../components/CameraGrid'
import AlertTimeline from '../components/AlertTimeline'
import {
  LayoutDashboard,
  Video,
  AlertTriangle,
  ShieldCheck,
  Clock,
} from 'lucide-react'

const statCards = [
  {
    title: 'Active Cameras',
    value: '4',
    icon: Video,
    color: 'text-security-400',
  },
  {
    title: 'Active Alerts',
    value: '2',
    icon: AlertTriangle,
    color: 'text-amber-400',
  },
  {
    title: 'System Status',
    value: 'Online',
    icon: ShieldCheck,
    color: 'text-green-400',
  },
  {
    title: 'Last Event',
    value: '14:32',
    icon: Clock,
    color: 'text-slate-400',
  },
]

export default function Dashboard() {
  const [cameras, setCameras] = useState([])
  const [alerts, setAlerts] = useState([])
  const { lastAlert, connected } = useAlerts()

  useEffect(() => {
    const loadCameras = async () => {
      try {
        const res = await api.get('/cameras/')
        setCameras(res.data)
      } catch (e) {
        console.error('Failed to load cameras', e)
      }
    }
    const loadAlerts = async () => {
      try {
        const res = await api.get('/alerts/?limit=10')
        setAlerts(res.data)
      } catch (e) {
        console.error('Failed to load alerts', e)
      }
    }
    loadCameras()
    loadAlerts()
  }, [])

  useEffect(() => {
    if (lastAlert) {
      setAlerts((prev) => [lastAlert, ...prev.slice(0, 9)])
    }
  }, [lastAlert])

  const handleStart = async (id) => {
    await api.post(`/cameras/${id}/start`)
  }

  const handleStop = async (id) => {
    await api.post(`/cameras/${id}/stop`)
  }

  const handleResolve = async (id) => {
    await api.put(`/alerts/${id}/resolve`)
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, is_resolved: true } : a)))
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100 mb-2">Dashboard</h2>
        <p className="text-slate-400">
          Real-time monitoring and abnormal behaviour detection
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.title} className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">{stat.title}</p>
                <p className="text-2xl font-bold text-slate-100">{stat.value}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-security-900/50 flex items-center justify-center">
                <stat.icon className="w-5 h-5" style={{ color: 'currentColor' }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <Video className="w-5 h-5 text-security-400" />
            Live Camera Feeds
          </h3>
          <CameraGrid
            cameras={cameras}
            onStart={handleStart}
            onStop={handleStop}
          />
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            Recent Alerts
          </h3>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-slate-500'}`} />
            <span>WebSocket: {connected ? 'Connected' : 'Disconnected'}</span>
          </div>
          <AlertTimeline alerts={alerts} onResolve={handleResolve} />
        </div>
      </div>
    </div>
  )
}
