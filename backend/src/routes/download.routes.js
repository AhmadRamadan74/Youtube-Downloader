import { Router } from "express";
import {
  startDownload,
  serveFile,
} from "../controllers/download.controller.js";

const router = Router();

router.post("/start", startDownload);
router.get("/file/:filename", serveFile);

export default router;
