import express from "express";
import { corsMiddleware } from "./middleware/cors.js";
import { errorHandler } from "./middleware/errorHandler.js";
import videoRoutes from "./routes/video.routes.js";
import downloadRoutes from "./routes/download.routes.js";

const app = express();

app.use(corsMiddleware);
app.use(express.json());

app.use("/api/video", videoRoutes);
app.use("/api/download", downloadRoutes);

app.use(errorHandler);

export default app;
