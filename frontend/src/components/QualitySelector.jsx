export default function QualitySelector({ formats, selected, onChange }) {
  if (!formats || formats.length === 0) {
    return <p className="text-[#555] text-sm">No formats available</p>
  }

  return (
    <div className="flex flex-wrap gap-2">
      {formats.map(f => (
        <button
          key={f.formatId}
          onClick={() => onChange(f)}
          className={`px-4 py-2 rounded-lg text-sm font-mono transition-all duration-150 border
            ${selected?.formatId === f.formatId
              ? 'bg-[#ff3b5c] border-[#ff3b5c] text-white'
              : 'bg-transparent border-[#2a2a2a] text-[#888] hover:border-[#444] hover:text-white'
            }`}
        >
          {f.quality}
          {f.fps && f.fps > 30 && (
            <span className="ml-1 opacity-60 text-xs">{f.fps}fps</span>
          )}
        </button>
      ))}
    </div>
  )
}