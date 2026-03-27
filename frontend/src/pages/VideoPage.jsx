import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import VideoCard from "../components/VideoCard";
import QualitySelector from "../components/QualitySelector";
import TrimControls from "../components/TrimControls";
import ProgressBar from "../components/ProgressBar";
import { getVideoInfo, startDownload } from "../services/api";

const TABS = ["Download", "Trim & Download"];

export default function VideoPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { url } = state || {};

  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(0);
  const [format, setFormat] = useState(null);
  const [trim, setTrim] = useState({ start: 0, end: 0 });
  const [progress, setProgress] = useState(null); // { phase, percent }
  const [working, setWorking] = useState(false);
  const downloadingRef = useRef(false); // guard against double-fire

  useEffect(() => {
    if (!url) {
      navigate("/");
      return;
    }

    getVideoInfo(url)
      .then((data) => {
        setInfo(data);
        if (data.formats?.length > 0) setFormat(data.formats[0]);
        setTrim({ start: 0, end: data.duration || 60 });
      })
      .catch((err) => setError(err.response?.data?.error || err.message))
      .finally(() => setLoading(false));
  }, [url]);

  const handleGo = () => {
    if (!format || downloadingRef.current) return;
    downloadingRef.current = true;
    setWorking(true);
    setProgress({ phase: "download", percent: 0 });

    const cleanup = startDownload({
      url,
      format: format,
      trim: tab === 1 ? trim : null,
      onProgress: (data) => setProgress(data),
      onDone: ({ filename }) => {
        downloadingRef.current = false;
        setWorking(false);
        navigate("/result", {
          state: { filename, info, trim: tab === 1 ? trim : null },
        });
      },
      onError: (msg) => {
        downloadingRef.current = false;
        setWorking(false);
        setProgress(null);
        setError(msg);
      },
    });

    return cleanup;
  };

  // ─── Loading state ──────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-3 text-center">
          <div className="w-8 h-8 border-2 border-[#ff3b5c] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[#555] text-sm font-mono">
            Fetching video info...
          </p>
        </div>
      </div>
    );
  }

  // ─── Error state ─────────────────────────────────────────────────
  if (error && !info) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center space-y-4 max-w-sm">
          <p className="text-[#ff3b5c] font-mono text-sm">{error}</p>
          <button
            onClick={() => navigate("/")}
            className="text-[#555] hover:text-white text-sm underline"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-12">
      <div className="max-w-xl mx-auto space-y-6">
        {/* Back */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-[#555] hover:text-white text-sm transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </button>

        {/* Video info card */}
        <VideoCard info={info} />

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl">
          {TABS.map((t, i) => (
            <button
              key={t}
              onClick={() => setTab(i)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                ${
                  tab === i
                    ? "bg-[#ff3b5c] text-white"
                    : "text-[#555] hover:text-white"
                }`}
              style={{ fontFamily: "Syne, sans-serif" }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Panel */}
        <div className="p-5 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl space-y-5">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-[#555] mb-3">
              Quality
            </p>
            <QualitySelector
              formats={info?.formats}
              selected={format}
              onChange={setFormat}
            />
          </div>

          {tab === 1 && info?.duration && (
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-[#555] mb-3">
                Trim
              </p>
              <TrimControls
                duration={info.duration}
                trim={trim}
                onChange={setTrim}
              />
            </div>
          )}

          {/* Progress */}
          {progress && (
            <ProgressBar phase={progress.phase} percent={progress.percent} />
          )}

          {/* Error inline */}
          {error && <p className="text-[#ff3b5c] text-xs font-mono">{error}</p>}

          {/* CTA */}
          <button
            onClick={handleGo}
            disabled={working || !format}
            className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200
              bg-[#ff3b5c] hover:bg-[#e02f4e] text-white
              disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            {working
              ? progress?.phase === "trim"
                ? "Trimming..."
                : "Downloading..."
              : tab === 1
                ? "Trim & Download"
                : "Download"}
          </button>
        </div>
      </div>
    </div>
  );
}
