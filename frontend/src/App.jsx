import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Cameras from './pages/Cameras'
import Alerts from './pages/Alerts'
import Settings from './pages/Settings'
import Demo from './pages/Demo'
import { useAlerts } from './services/websocket'

function App() {
  const [user, setUser] = useState({ name: 'Operator', role: 'security' })

  useEffect(() => {
    setUser({ name: 'Operator', role: 'security' })
  }, [])

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-security-950 text-slate-100">
        <Routes>
          <Route
            path="/"
            element={
              <Layout user={user}>
                <Dashboard />
              </Layout>
            }
          />
          <Route
            path="/cameras"
            element={
              <Layout user={user}>
                <Cameras />
              </Layout>
            }
          />
          <Route
            path="/alerts"
            element={
              <Layout user={user}>
                <Alerts />
              </Layout>
            }
          />
          <Route
            path="/settings"
            element={
              <Layout user={user}>
                <Settings />
              </Layout>
            }
          />
          <Route
            path="/demo"
            element={
              <Layout user={user}>
                <Demo />
              </Layout>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
