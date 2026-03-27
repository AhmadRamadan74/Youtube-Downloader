import { getVideoInfo } from "../services/ytdlp.service.js";

export async function videoInfo(req, res, next) {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: "url is required" });

    const info = await getVideoInfo(url);
    res.json(info);
  } catch (err) {
    next(err);
  }
}
