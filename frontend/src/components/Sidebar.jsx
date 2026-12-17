import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Video,
  AlertTriangle,
  Settings,
  Users,
  LogOut,
  ShieldAlert,
  Monitor,
} from 'lucide-react'

const NAV = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'Live Cameras', icon: Video, path: '/cameras' },
  { name: 'Alerts', icon: AlertTriangle, path: '/alerts' },
  { name: 'Webcam Demo', icon: Monitor, path: '/demo' },
  { name: 'System Health', icon: ShieldAlert, path: '/settings' },
]

export default function Sidebar({ user }) {
  const location = useLocation()

  return (
    <aside className="w-64 bg-security-900 border-r border-slate-800 flex flex-col z-20 shrink-0">
      <div className="h-16 flex items-center justify-center border-b border-slate-800 bg-security-950">
        <span className="text-security-400 font-bold text-xl tracking-tight flex items-center gap-2">
          <div className="w-6 h-6 bg-security-500 rounded-lg shadow-green" />
          CCTV<span className="text-slate-300">AI</span>
        </span>
      </div>

      <nav className="flex-1 py-6 space-y-1 px-3 overflow-y-auto">
        {NAV.map((item) => {
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-security-500/20 text-security-300 border border-security-500/30'
                  : 'text-slate-400 hover:bg-security-500/10 hover:text-security-300'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer">
          <LogOut className="w-5 h-5" />
          Sign Out
        </div>
      </div>
    </aside>
  )
}
