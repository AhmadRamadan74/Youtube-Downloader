import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:5000/api" });

export const getVideoInfo = (url) =>
  api.get("/video/info", { params: { url } }).then((r) => r.data);

export function startDownload({
  url,
  format,
  trim = null,
  onProgress,
  onDone,
  onError,
}) {
  let closed = false;
  let finished = false; // guard — onDone/onError must only fire once

  fetch("http://localhost:5000/api/download/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url,
      formatId: format.formatId,
      height: format.height,
      trim,
    }),
  })
    .then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        if (!finished) {
          finished = true;
          onError(err.error);
        }
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (!closed) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split("\n\n");
        buffer = parts.pop();

        for (const part of parts) {
          if (finished) break; // stop processing once done/error fired

          const eventLine = part.match(/event:\s*(.+)/);
          const dataLine = part.match(/data:\s*(.+)/);
          if (!eventLine || !dataLine) continue;

          const event = eventLine[1].trim();
          const data = JSON.parse(dataLine[1].trim());

          if (event === "progress") onProgress(data);
          if (event === "done" && !finished) {
            finished = true;
            closed = true;
            onDone(data);
          }
          if (event === "error" && !finished) {
            finished = true;
            closed = true;
            onError(data.message);
          }
        }
      }
    })
    .catch((err) => {
      if (!finished) {
        finished = true;
        onError(err.message);
      }
    });

  return () => {
    closed = true;
  };
}

export const getFileUrl = (filename) =>
  `http://localhost:5000/api/download/file/${filename}`;
