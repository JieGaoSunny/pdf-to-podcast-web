"use client";

import { useState, useRef } from "react";
import { Episode } from "@/lib/types";

export default function Player({ episodes }: { episodes: Episode[] }) {
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  function playEpisode(index: number) {
    const ep = episodes[index];
    if (ep.status !== "published" || !ep.audio_url) return;

    const audio = audioRef.current;
    if (!audio) return;

    if (currentIndex === index) {
      if (isPlaying) {
        audio.pause();
      } else {
        audio.play();
      }
      return;
    }

    setCurrentIndex(index);
    setProgress(0);
    audio.src = ep.audio_url;
    audio.play();
  }

  function handleTimeUpdate() {
    const audio = audioRef.current;
    if (!audio) return;
    setProgress(audio.currentTime);
    setDuration(audio.duration || 0);
  }

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Number(e.target.value);
  }

  function handleEnded() {
    setIsPlaying(false);
    if (currentIndex !== null && currentIndex < episodes.length - 1) {
      const next = currentIndex + 1;
      if (episodes[next].status === "published") {
        playEpisode(next);
      }
    }
  }

  function formatTime(seconds: number) {
    if (!seconds || isNaN(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  const currentEpisode =
    currentIndex !== null ? episodes[currentIndex] : null;

  return (
    <div className="w-full">
      {/* 章节列表 */}
      <div className="space-y-1">
        {episodes.map((ep, i) => {
          const isAvailable = ep.status === "published";
          const isCurrent = currentIndex === i;

          return (
            <button
              key={ep.chapter_number}
              onClick={() => playEpisode(i)}
              disabled={!isAvailable}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center gap-3 ${
                isCurrent
                  ? "bg-[var(--accent)]/10 border border-[var(--accent)]/30"
                  : isAvailable
                  ? "hover:bg-[var(--card)] border border-transparent cursor-pointer"
                  : "opacity-30 cursor-not-allowed border border-transparent"
              }`}
            >
              {/* 序号 */}
              <span
                className={`text-xs font-mono w-6 shrink-0 ${
                  isCurrent
                    ? "text-[var(--accent)]"
                    : "text-[var(--muted)]"
                }`}
              >
                {String(ep.chapter_number).padStart(2, "0")}
              </span>

              {/* 标题 */}
              <span
                className={`text-sm flex-1 ${
                  isCurrent
                    ? "text-[var(--accent)] font-medium"
                    : isAvailable
                    ? "text-[var(--foreground)]"
                    : "text-[var(--muted)]"
                }`}
              >
                {ep.chapter_title}
              </span>

              {/* 状态指示 */}
              {isCurrent && isPlaying && (
                <span className="text-[var(--accent)] text-xs">
                  ♪
                </span>
              )}
              {!isAvailable && (
                <span className="text-xs text-[var(--muted)]">
                  处理中
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 底部播放器 */}
      {currentEpisode && (
        <div className="fixed bottom-0 left-0 right-0 bg-[var(--card)] border-t border-[var(--border)] px-4 py-4">
          <div className="max-w-lg mx-auto">
            <p className="text-sm font-medium text-[var(--foreground)] mb-3 truncate">
              {currentEpisode.chapter_title}
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => playEpisode(currentIndex!)}
                className="w-9 h-9 rounded-full bg-[var(--accent)] text-[var(--background)] flex items-center justify-center shrink-0 hover:bg-[var(--accent-hover)] transition-colors"
              >
                {isPlaying ? (
                  <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor">
                    <rect x="0" y="0" width="4" height="14" rx="1" />
                    <rect x="8" y="0" width="4" height="14" rx="1" />
                  </svg>
                ) : (
                  <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor">
                    <path d="M0 0L12 7L0 14Z" />
                  </svg>
                )}
              </button>
              <span className="text-xs text-[var(--muted)] w-10 font-mono">
                {formatTime(progress)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 0}
                value={progress}
                onChange={handleSeek}
                className="flex-1 h-1"
              />
              <span className="text-xs text-[var(--muted)] w-10 text-right font-mono">
                {formatTime(duration)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 隐藏的 audio 元素 */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
      />
    </div>
  );
}
