export default function ProgressBar({ phase, percent }) {
  const label = phase === 'trim' ? 'Trimming...' : 'Downloading...'
  const display = Math.round(percent || 0)

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-sm text-[#888] font-mono uppercase tracking-widest text-xs">
          {label}
        </span>
        <span className="text-white font-mono text-sm">{display}%</span>
      </div>

      <div className="h-1 bg-[#2a2a2a] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#ff3b5c] rounded-full transition-all duration-300 ease-out"
          style={{ width: `${display}%` }}
        />
      </div>

      {phase === 'download' && percent < 100 && (
        <p className="text-xs text-[#444] font-mono text-center">
          Video will be available instantly once downloaded
        </p>
      )}
    </div>
  )
}