export default function AlertTimeline({ alerts, onResolve }) {
  if (alerts.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center py-12">
        <div className="w-12 h-12 bg-security-900/50 rounded-full flex items-center justify-center mb-4">
          <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-slate-300 font-medium">No alerts</h3>
        <p className="text-slate-500 text-sm">All clear. System monitoring normally.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <AlertCard key={alert.id} alert={alert} onResolve={onResolve} />
      ))}
    </div>
  )
}
