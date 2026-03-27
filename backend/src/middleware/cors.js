import cors from "cors";

const allowedOrigins = [
  "http://localhost:5173", 
  "http://localhost:4173", 
];

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: origin ${origin} not allowed`));
    }
  },
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"],
});
