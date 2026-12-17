import { Bell, Menu, Sun, Moon } from 'lucide-react'

export default function Header({ user }) {
  return (
    <header className="sticky top-0 z-30 bg-security-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-4">
          <button className="text-slate-400 hover:text-security-300 transition-colors md:hidden">
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-security-400 font-bold text-lg tracking-tight flex items-center gap-2">
            CCTV AI Monitor
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <p className="text-sm font-medium text-slate-200">{user.name}</p>
            <p className="text-xs text-security-400">{user.role}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-security-600 border border-security-400/30 flex items-center justify-center text-xs font-bold text-white">
            {user.name.charAt(0)}
          </div>
        </div>
      </div>
    </header>
  )
}
