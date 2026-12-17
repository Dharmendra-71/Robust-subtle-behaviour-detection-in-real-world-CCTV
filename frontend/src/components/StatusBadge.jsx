export default function StatusBadge({ status }) {
  const variants = {
    normal: 'bg-green-500/10 text-green-400 border-green-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    critical: 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse',
    offline: 'bg-slate-700/20 text-slate-400 border-slate-700/30',
  }

  return (
    <span className={`badge border ${variants[status] || variants.normal}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}
