import { useState, useEffect } from 'react'
import { api } from '../services/api'
import CameraGrid from '../components/CameraGrid'
import { Plus, Video, RefreshCcw } from 'lucide-react'

export default function Cameras() {
  const [cameras, setCameras] = useState([])
  const [newCamera, setNewCamera] = useState({
    name: '',
    rtsp_url: '',
    location: '',
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadCameras()
  }, [])

  const loadCameras = async () => {
    try {
      const res = await api.get('/cameras/')
      setCameras(res.data)
    } catch (e) {
      console.error(e)
    }
  }

  const handleAddCamera = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/cameras/', newCamera)
      setNewCamera({ name: '', rtsp_url: '', location: '' })
      loadCameras()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to add camera')
    } finally {
      setLoading(false)
    }
  }

  const handleStart = async (id) => {
    await api.post(`/cameras/${id}/start`)
    loadCameras()
  }

  const handleStop = async (id) => {
    await api.post(`/cameras/${id}/stop`)
    loadCameras()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Camera Management</h2>
          <p className="text-slate-400">Add and monitor IP cameras</p>
        </div>
        <button
          onClick={loadCameras}
          className="btn-outline"
        >
          <RefreshCcw className="w-4 h-4 mr-2" /> Refresh
        </button>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-security-400" />
          Add New Camera
        </h3>
        <form onSubmit={handleAddCamera} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Camera Name</label>
              <input
                className="input"
                value={newCamera.name}
                onChange={(e) => setNewCamera({ ...newCamera, name: e.target.value })}
                placeholder="e.g. Lobby Camera"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">RTSP URL</label>
              <input
                className="input"
                value={newCamera.rtsp_url}
                onChange={(e) => setNewCamera({ ...newCamera, rtsp_url: e.target.value })}
                placeholder="rtsp://user:pass@ip:554/stream"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Location</label>
              <input
                className="input"
                value={newCamera.location}
                onChange={(e) => setNewCamera({ ...newCamera, location: e.target.value })}
                placeholder="e.g. Main Entrance"
              />
            </div>
          </div>
          <button type="submit" className="btn-green" disabled={loading}>
            {loading ? 'Adding...' : 'Add Camera'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-slate-100 mb-4">
          <Video className="w-5 h-5 text-security-400 mr-2" />
          Active Cameras
        </h3>
        <CameraGrid
          cameras={cameras}
          onStart={handleStart}
          onStop={handleStop}
        />
        {cameras.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500">No cameras configured. Add your first camera above.</p>
          </div>
        )}
      </div>
    </div>
  )
}
