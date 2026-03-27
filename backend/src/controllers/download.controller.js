import path from 'path'
import fs from 'fs'
import { downloadVideo } from '../services/ytdlp.service.js'
import { trimVideo } from '../services/ffmpeg.service.js'
import { getCachedDownload } from '../services/cache.service.js'

// ── In-flight request tracker (prevents duplicate concurrent downloads) ──
const inFlight = new Map()

function getRequestKey(url, formatId, trim) {
  const trimKey = trim ? `${trim.start}-${trim.end}` : 'full'
  return `${url}|${formatId}|${trimKey}`
}

function sendEvent(res, event, data) {
  if (!res.writableEnded) {
    res.write(`event: ${event}\n`)
    res.write(`data: ${JSON.stringify(data)}\n\n`)
  }
}

// POST /api/download/start
// Body: { url, formatId, height, trim: { start, end } | null }
export async function startDownload(req, res, next) {
  const { url, formatId, height, trim } = req.body

  if (!url || !formatId) {
    return res.status(400).json({ error: 'url and formatId are required' })
  }

  // ── Deduplication: reject if an identical request is already in progress ──
  const key = getRequestKey(url, formatId, trim)
  if (inFlight.has(key)) {
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.flushHeaders()
    sendEvent(res, 'error', { message: 'This download is already in progress' })
    res.end()
    return
  }
  inFlight.set(key, Date.now())

  res.setHeader('Content-Type',  'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection',    'keep-alive')
  res.flushHeaders()

  // Clean up the in-flight tracker when the connection closes (any reason)
  const cleanup = () => inFlight.delete(key)
  res.on('close', cleanup)

  try {
    let filePath = getCachedDownload(url, formatId)

    if (filePath) {
      sendEvent(res, 'progress', { phase: 'download', percent: 100, cached: true })
    } else {
      // Pass height so yt-dlp uses height-based format selection
      filePath = await downloadVideo(url, formatId, height, (percent) => {
        sendEvent(res, 'progress', { phase: 'download', percent })
      })
    }

    let finalPath = filePath

    if (trim && trim.start !== undefined && trim.end !== undefined) {
      sendEvent(res, 'progress', { phase: 'trim', percent: 0 })

      finalPath = await trimVideo(filePath, trim.start, trim.end, (percent) => {
        sendEvent(res, 'progress', { phase: 'trim', percent })
      })
    }

    const filename = path.basename(finalPath)
    sendEvent(res, 'done', { filename })
    res.end()

  } catch (err) {
    sendEvent(res, 'error', { message: err.message })
    res.end()
  }
}

// GET /api/download/file/:filename
export function serveFile(req, res, next) {
  const { filename } = req.params
  const safeName = path.basename(filename)
  const dirs     = [process.env.OUTPUT_DIR || './output', process.env.TEMP_DIR || './temp']

  let filePath = null
  for (const dir of dirs) {
    const candidate = path.join(dir, safeName)
    if (fs.existsSync(candidate)) { filePath = candidate; break }
  }

  if (!filePath) return res.status(404).json({ error: 'File not found' })

  res.download(filePath, safeName)
}