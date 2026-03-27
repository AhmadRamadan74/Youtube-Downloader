import { spawn } from 'child_process'
import path from 'path'
import crypto from 'crypto'

const OUTPUT_DIR = process.env.OUTPUT_DIR || './output'

export function trimVideo(inputPath, start, end, onProgress) {
  return new Promise((resolve, reject) => {
    const duration   = end - start
    const hash       = crypto.createHash('md5').update(`${inputPath}${start}${end}`).digest('hex')
    const outputPath = path.join(OUTPUT_DIR, `${hash}.mp4`)

    // -ss after -i = frame-accurate seek (slower but no artifacts)
    // -c:v libx264 -c:a aac = re-encode to fix keyframe boundary issues.
    // -c copy was fast but caused corrupted/hallucinated frames when the
    // trim point fell between keyframes. Re-encoding is the only reliable fix.
    // -crf 18 = near-lossless quality (0=lossless, 51=worst, 18 is visually transparent)
    const args = [
      '-y',
      '-i', inputPath,
      '-ss', String(start),
      '-t', String(duration),
      '-c:v', 'libx264',
      '-crf', '18',
      '-preset', 'fast',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-avoid_negative_ts', 'make_zero',
      '-progress', 'pipe:1',
      outputPath,
    ]

    const proc = spawn('ffmpeg', args)

    let errRaw = ''

    proc.stderr.on('data', chunk => { errRaw += chunk.toString() })

    proc.stdout.on('data', chunk => {
      const lines = chunk.toString().split('\n')
      for (const line of lines) {
        const match = line.match(/out_time_ms=(\d+)/)
        if (match && onProgress) {
          const processedSec = parseInt(match[1]) / 1_000_000
          const percent = Math.min((processedSec / duration) * 100, 100)
          onProgress(percent)
        }
      }
    })

    proc.on('close', code => {
      if (code !== 0) return reject(new Error(errRaw || 'ffmpeg trim failed'))
      resolve(outputPath)
    })
  })
}