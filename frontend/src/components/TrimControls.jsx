function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function TrimControls({ duration, trim, onChange }) {
  const handleStart = (e) => {
    const val = Number(e.target.value)
    if (val >= trim.end) return
    onChange({ ...trim, start: val })
  }

  const handleEnd = (e) => {
    const val = Number(e.target.value)
    if (val <= trim.start) return
    onChange({ ...trim, end: val })
  }

  const trimDuration = trim.end - trim.start

  return (
    <div className="space-y-4">
      <div className="relative h-2 bg-[#2a2a2a] rounded-full">
        <div
          className="absolute h-full bg-[#ff3b5c] rounded-full"
          style={{
            left:  `${(trim.start / duration) * 100}%`,
            width: `${((trim.end - trim.start) / duration) * 100}%`,
          }}
        />
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs font-mono text-[#555]">
          <span>Start</span>
          <span className="text-[#ff3b5c]">{formatTime(trim.start)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={duration}
          step={1}
          value={trim.start}
          onChange={handleStart}
          className="w-full"
        />
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs font-mono text-[#555]">
          <span>End</span>
          <span className="text-[#ff3b5c]">{formatTime(trim.end)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={duration}
          step={1}
          value={trim.end}
          onChange={handleEnd}
          className="w-full"
        />
      </div>

      <p className="text-xs font-mono text-[#555] text-center">
        Clip duration: <span className="text-white">{formatTime(trimDuration)}</span>
      </p>
    </div>
  )
}