import { useState, useEffect } from 'react'

const WS_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const WS_URL = WS_BASE.replace('http', 'ws') + '/ws/alerts'

export function useAlerts() {
  const [lastAlert, setLastAlert] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const ws = new WebSocket(WS_URL)

    ws.onopen = () => {
      setConnected(true)
    }

    ws.onclose = () => {
      setConnected(false)
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'new_alert') {
          setLastAlert(data.alert)
        }
      } catch (e) {
        console.error('Failed to parse WebSocket message', e)
      }
    }

    return () => {
      ws.close()
    }
  }, [])

  return { lastAlert, connected }
}
