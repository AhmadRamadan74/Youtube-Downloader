import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PlatformSelector from '../components/PlatformSelector'

export default function HomePage() {
  const [url, setPlatform]   = useState('')
  const [platform, setPlatformId] = useState('youtube')
  const [error, setError]    = useState('')
  const navigate             = useNavigate()

  const handleSubmit = () => {
    const trimmed = url.trim()
    if (!trimmed) { setError('Paste a video URL first'); return }
    setError('')
    navigate('/video', { state: { url: trimmed, platform } })
  }

  const handleKey = (e) => { if (e.key === 'Enter') handleSubmit() }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#ff3b5c] opacity-[0.04] blur-[120px] pointer-events-none" />

      <div className="w-full max-w-xl space-y-10 relative z-10">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-[#ff3b5c]" />
            <span className="text-[#555] text-xs font-mono uppercase tracking-[0.2em]">
              video downloader
            </span>
            <div className="w-2 h-2 rounded-full bg-[#ff3b5c]" />
          </div>
          <h1
            className="text-5xl font-extrabold text-white leading-none"
            style={{ fontFamily: 'Syne, sans-serif' }}
          >
            Grab any video.
            <br />
            <span className="text-[#ff3b5c]">Trim it too.</span>
          </h1>
          <p className="text-[#555] text-sm mt-3">
            YouTube, X, Instagram, Facebook — download and trim for free.
          </p>
        </div>

        <PlatformSelector selected={platform} onChange={setPlatformId} />

        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={url}
              onChange={e => { setPlatform(e.target.value); setError('') }}
              onKeyDown={handleKey}
              placeholder="Paste video URL here..."
              className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3.5 text-white text-sm placeholder-[#444] outline-none focus:border-[#ff3b5c] transition-colors duration-200 font-mono"
            />
            <button
              onClick={handleSubmit}
              className="px-6 py-3.5 bg-[#ff3b5c] hover:bg-[#e02f4e] text-white font-semibold rounded-xl transition-colors duration-200 text-sm whitespace-nowrap"
              style={{ fontFamily: 'Syne, sans-serif' }}
            >
              Fetch
            </button>
          </div>

          {error && (
            <p className="text-[#ff3b5c] text-xs font-mono pl-1">{error}</p>
          )}
        </div>

        <p className="text-center text-[#333] text-xs font-mono">
          For personal use only. Respect content creators.
        </p>
      </div>
    </div>
  )
}