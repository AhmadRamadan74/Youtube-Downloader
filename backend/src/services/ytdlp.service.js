import { spawn } from 'child_process'
import path from 'path'
import crypto from 'crypto'

const TEMP_DIR = process.env.TEMP_DIR || './temp'

export function getFileHash(url) {
  return crypto.createHash('md5').update(url).digest('hex')
}

export function getVideoInfo(url) {
  return new Promise((resolve, reject) => {
    const proc = spawn('yt-dlp', ['--dump-json', '--no-playlist', url])

    let raw = ''
    let errRaw = ''

    proc.stdout.on('data', chunk => { raw += chunk.toString() })
    proc.stderr.on('data', chunk => { errRaw += chunk.toString() })

    proc.on('close', code => {
      if (code !== 0) return reject(new Error(errRaw || 'yt-dlp failed'))

      try {
        const data = JSON.parse(raw)

        const info = {
          title:      data.title,
          thumbnail:  data.thumbnail,
          duration:   data.duration,
          channel:    data.channel || data.uploader,
          channelUrl: data.channel_url || data.uploader_url,
          viewCount:  data.view_count,
          uploadDate: data.upload_date,
          platform:   data.extractor_key,
          formats: (data.formats || [])
            .filter(f => f.vcodec !== 'none' && f.ext === 'mp4')
            .map(f => ({
              formatId: f.format_id,
              quality:  f.height ? `${f.height}p` : f.format_id,
              height:   f.height,
              fps:      f.fps,
              hasAudio: f.acodec !== 'none',
            }))
            .filter((f, i, arr) =>
              arr.findIndex(x => x.quality === f.quality) === i
            )
            .sort((a, b) => (b.height || 0) - (a.height || 0)),
        }

        resolve(info)
      } catch (e) {
        reject(new Error('Failed to parse video info'))
      }
    })
  })
}

export function downloadVideo(url, formatId, height, onProgress) {
  return new Promise((resolve, reject) => {
    const hash     = getFileHash(url + formatId)
    const filePath = path.join(TEMP_DIR, `${hash}.mp4`)

    // Pin exact height first, then fall back to the raw formatId.
    // Using height= (exact) as the primary prevents yt-dlp from picking
    // a higher quality stream when the format ID lookup is ambiguous.
    const formatSelector = height
      ? `bestvideo[height=${height}][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height=${height}]+bestaudio/${formatId}+bestaudio/${formatId}`
      : `${formatId}+bestaudio[ext=m4a]/${formatId}+bestaudio/${formatId}`

    const args = [
      '--no-playlist',
      '-f', formatSelector,
      '--merge-output-format', 'mp4',
      '--newline',
      '-o', filePath,
      url,
    ]

    const proc = spawn('yt-dlp', args)
    let errRaw = ''

    proc.stderr.on('data', chunk => { errRaw += chunk.toString() })

    proc.stdout.on('data', chunk => {
      const line = chunk.toString()
      const match = line.match(/(\d+\.?\d*)%/)
      if (match && onProgress) onProgress(parseFloat(match[1]))
    })

    proc.on('close', code => {
      if (code !== 0) return reject(new Error(errRaw || 'Download failed'))
      resolve(filePath)
    })
  })
}