import { useState, useEffect } from 'react'
import { api } from '../services/api'
import { Settings as SettingsIcon, ShieldAlert, Monitor, Server } from 'lucide-react'

export default function SettingsPage() {
  const [mlStatus, setMlStatus] = useState(null)
  const [streamStatus, setStreamStatus] = useState(null)

  useEffect(() => {
    loadStatus()
  }, [])

  const loadStatus = async () => {
    try {
      const [mlRes, streamRes] = await Promise.all([
        api.get('/ml/status'),
        api.get('/streams/status'),
      ])
      setMlStatus(mlRes.data)
      setStreamStatus(streamRes.data)
    } catch (e) {
      console.error(e)
    }
  }

  const reloadModel = async () => {
    try {
      await api.post('/ml/reload')
      loadStatus()
      alert('Models reloaded successfully')
    } catch (e) {
      alert('Failed to reload models')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">System Settings</h2>
        <p className="text-slate-400">Configure ML models and system health</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-security-400" />
            ML Model Status
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-security-900 rounded-xl border border-slate-800">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Inference Worker</p>
                <p className="text-slate-100 font-medium">
                  {mlStatus?.running ? 'Running' : 'Stopped'}
                </p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-bold ${
                mlStatus?.running ? 'bg-green-500/20 text-green-400' : 'bg-rose-500/20 text-rose-400'
              }`}>
                {mlStatus?.running ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-security-900 rounded-xl border border-slate-800">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Model Loaded</p>
                <p className="text-slate-100 font-medium">
                  {mlStatus?.model_loaded ? 'Yes' : 'No (Simulation Mode)'}
                </p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-bold ${
                mlStatus?.model_loaded ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'
              }`}>
                {mlStatus?.model_loaded ? 'LOADED' : 'SIMULATION'}
              </span>
            </div>
            <button
              onClick={reloadModel}
              className="btn-green w-full"
            >
              <SettingsIcon className="w-4 h-4 mr-2" /> Reload ML Models
            </button>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <Monitor className="w-5 h-5 text-security-400" />
            Active Streams
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-security-900 rounded-xl border border-slate-800">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Active Streams</p>
                <p className="text-slate-100 font-medium">{streamStatus?.count || 0}</p>
              </div>
              <span className="text-xs text-slate-500">
                {streamStatus?.active_streams?.length || 0} cameras streaming
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
