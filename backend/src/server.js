import "dotenv/config";
import fs from "fs";
import app from "./app.js";
const PORT = process.env.PORT || 5000;

const dirs = [
  process.env.TEMP_DIR || "./temp",
  process.env.OUTPUT_DIR || "./output",
];
dirs.forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
