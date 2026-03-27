// Formats seconds to HH:MM:SS or MM:SS
function formatDuration(seconds) {
  if (!seconds) return '--:--'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

function formatDate(str) {
  if (!str) return ''
  return `${str.slice(0, 4)}-${str.slice(4, 6)}-${str.slice(6, 8)}`
}

function formatViews(n) {
  if (!n) return ''
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M views`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}K views`
  return `${n} views`
}

export default function VideoCard({ info }) {
  return (
    <div className="flex gap-5 p-5 rounded-2xl bg-[#1a1a1a] border border-[#2a2a2a]">
      <div className="relative flex-shrink-0">
        <img
          src={info.thumbnail}
          alt={info.title}
          className="w-44 h-28 object-cover rounded-xl"
        />
        <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-mono px-1.5 py-0.5 rounded">
          {formatDuration(info.duration)}
        </span>
      </div>

      <div className="flex flex-col justify-between min-w-0">
        <div>
          <h2
            className="text-white font-semibold text-base leading-snug line-clamp-2"
            style={{ fontFamily: 'Syne, sans-serif' }}
          >
            {info.title}
          </h2>
          {info.channel && (
            <p className="text-[#888] text-sm mt-1">{info.channel}</p>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-[#555] font-mono">
          {info.platform && (
            <span className="uppercase tracking-widest">{info.platform}</span>
          )}
          {info.viewCount > 0 && <span>{formatViews(info.viewCount)}</span>}
          {info.uploadDate  && <span>{formatDate(info.uploadDate)}</span>}
        </div>
      </div>
    </div>
  )
}