import fs from "fs";
import path from "path";
import { getFileHash } from "./ytdlp.service.js";

const TEMP_DIR = process.env.TEMP_DIR || "./temp";
const OUTPUT_DIR = process.env.OUTPUT_DIR || "./output";
const MAX_AGE_MS = (process.env.MAX_FILE_AGE_HOURS || 2) * 60 * 60 * 1000;

export function getCachedDownload(url, formatId) {
  const hash = getFileHash(url + formatId);
  const filePath = path.join(TEMP_DIR, `${hash}.mp4`);

  if (!fs.existsSync(filePath)) return null;

  const age = Date.now() - fs.statSync(filePath).mtimeMs;
  if (age > MAX_AGE_MS) {
    fs.unlinkSync(filePath); 
    return null;
  }

  return filePath;
}

export function cleanupOldFiles() {
  const dirs = [TEMP_DIR, OUTPUT_DIR];

  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;

    fs.readdirSync(dir).forEach((file) => {
      const filePath = path.join(dir, file);
      try {
        const age = Date.now() - fs.statSync(filePath).mtimeMs;
        if (age > MAX_AGE_MS) fs.unlinkSync(filePath);
      } catch {

      }
    });
  }
}

setInterval(cleanupOldFiles, 60 * 60 * 1000);
