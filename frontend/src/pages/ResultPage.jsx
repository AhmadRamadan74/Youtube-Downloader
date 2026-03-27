import { useState, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getFileUrl } from '../services/api'

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function ResultPage() {
  const { state }  = useLocation()
  const navigate   = useNavigate()
  const { filename, info, trim } = state || {}
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)

  if (!filename) {
    navigate('/')
    return null
  }

  const handleSave = async () => {
    // Guard against double-clicks
    if (savingRef.current) return
    savingRef.current = true
    setSaving(true)

    try {
      const fileUrl = getFileUrl(filename)
      const res = await fetch(fileUrl)
      const blob = await res.blob()

      // Create a temporary object URL and trigger download exactly once
      const blobUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = blobUrl
      a.download = filename
      document.body.appendChild(a)
      a.click()

      // Clean up
      setTimeout(() => {
        URL.revokeObjectURL(blobUrl)
        document.body.removeChild(a)
      }, 100)
    } catch (err) {
      console.error('Download failed:', err)
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#ff3b5c] opacity-[0.04] blur-[120px] pointer-events-none" />

      <div className="w-full max-w-xl space-y-6 relative z-10">

        <div className="flex items-center justify-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-emerald-400 text-xs font-mono uppercase tracking-widest">
            Ready
          </span>
        </div>

        <h1
          className="text-3xl font-bold text-white text-center"
          style={{ fontFamily: 'Syne, sans-serif' }}
        >
          Your video is ready.
        </h1>

        {info && (
          <div className="flex items-center gap-4 p-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl">
            <img
              src={info.thumbnail}
              alt={info.title}
              className="w-20 h-14 object-cover rounded-lg flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="text-white text-sm font-medium line-clamp-2 leading-snug">
                {info.title}
              </p>
              {trim && (
                <p className="text-[#555] text-xs font-mono mt-1">
                  Trimmed: {formatTime(trim.start)} — {formatTime(trim.end)}
                </p>
              )}
            </div>
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center justify-center gap-2 w-full py-4 bg-[#ff3b5c] hover:bg-[#e02f4e] text-white font-bold rounded-xl transition-colors duration-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ fontFamily: 'Syne, sans-serif' }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
          </svg>
          {saving ? 'Saving...' : 'Save to device'}
        </button>

        <div className="flex gap-3">
          <button
            onClick={() => navigate('/video', { state: { url: info?.url } })}
            className="flex-1 py-3 border border-[#2a2a2a] hover:border-[#444] text-[#888] hover:text-white text-sm rounded-xl transition-all duration-200"
          >
            Different quality
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-1 py-3 border border-[#2a2a2a] hover:border-[#444] text-[#888] hover:text-white text-sm rounded-xl transition-all duration-200"
          >
            New video
          </button>
        </div>

        <p className="text-center text-[#333] text-xs font-mono">
          File will be deleted from server after 2 hours.
        </p>
      </div>
    </div>
  )
}