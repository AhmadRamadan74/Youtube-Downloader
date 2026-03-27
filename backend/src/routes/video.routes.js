import { Router } from "express";
import { videoInfo } from "../controllers/video.controller.js";

const router = Router();

router.get("/info", videoInfo);

export default router;
