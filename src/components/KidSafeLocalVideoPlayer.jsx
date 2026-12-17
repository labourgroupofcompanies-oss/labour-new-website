import React, { useEffect, useRef, useState } from 'react';

function formatTime(secs) {
  const safe = Math.max(0, Math.floor(Number(secs) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

/**
 * Clean kid-friendly HTML5 <video> player matching KidSafeYouTubePlayer's exact UI:
 * - 16:9 frame with tap-to-play/pause overlay & green completion banner
 * - Custom Font Awesome controls bar (Play/Pause, Restart, Progress Bar, Mute)
 */
export default function KidSafeLocalVideoPlayer({
  src,
  title = 'Lesson Video',
  autoPlay = true,
  onEnded,
  videoRef: externalRef = null,
}) {
  const internalRef = useRef(null);
  const activeRef = externalRef || internalRef;

  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    setEnded(false);
    setCurrentTime(0);
    setDuration(0);
    const el = activeRef.current;
    if (!el) return;
    if (autoPlay) {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => setPlaying(false));
      }
    }
  }, [src, autoPlay, activeRef]);

  const handleTogglePlay = () => {
    const el = activeRef.current;
    if (!el) return;
    if (ended) {
      setEnded(false);
      el.currentTime = 0;
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return;
    }
    if (el.paused) {
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      el.pause();
    }
  };

  const handleRestart = () => {
    const el = activeRef.current;
    if (!el) return;
    setEnded(false);
    setCurrentTime(0);
    el.currentTime = 0;
    const p = el.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  };

  const handleToggleMute = () => {
    const el = activeRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  const progressPct = duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 100)) : 0;

  return (
    <div
      style={{
        borderRadius: 16,
        overflow: 'hidden',
        border: '1px solid #e2e8f0',
        background: '#0f172a',
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.1)',
      }}
    >
      {/* 16:9 Video Frame */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9',
          background: '#0f172a',
          overflow: 'hidden',
        }}
      >
        <video
          ref={activeRef}
          src={src}
          aria-label={title}
          playsInline
          preload="auto"
          onPlay={() => {
            setPlaying(true);
            setEnded(false);
          }}
          onPause={() => setPlaying(false)}
          onLoadedMetadata={(e) => {
            const d = Number(e.currentTarget.duration) || 0;
            if (d > 0) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(Number(e.currentTarget.currentTime) || 0);
            const d = Number(e.currentTarget.duration) || 0;
            if (d > 0 && d !== duration) setDuration(d);
          }}
          onEnded={() => {
            setPlaying(false);
            setEnded(true);
            if (typeof onEnded === 'function') onEnded();
          }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            background: '#000000',
            pointerEvents: 'none',
          }}
        />

        {/* Tap-to-Play/Pause Overlay */}
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={playing ? 'Pause video' : 'Play video'}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 5,
            width: '100%',
            height: '100%',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            background: ended
              ? 'rgba(15, 23, 42, 0.92)'
              : !playing
              ? 'rgba(15, 23, 42, 0.28)'
              : 'transparent',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.65rem',
            color: '#ffffff',
            transition: 'background 0.2s ease',
          }}
        >
          {ended ? (
            <>
              <span
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '999px',
                  background: '#16a34a',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.6rem',
                  boxShadow: '0 8px 20px rgba(22, 163, 74, 0.4)',
                }}
              >
                <i className="fa-solid fa-check" aria-hidden="true" />
              </span>
              <span style={{ fontWeight: 700, fontSize: '1rem' }}>
                Video Complete! Moving to next...
              </span>
            </>
          ) : !playing ? (
            <span
              style={{
                width: 68,
                height: 68,
                borderRadius: '999px',
                background: 'rgba(37, 99, 235, 0.95)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.55rem',
                paddingLeft: 4,
                boxShadow: '0 10px 26px rgba(15, 23, 42, 0.45)',
              }}
            >
              <i className="fa-solid fa-play" aria-hidden="true" />
            </span>
          ) : null}
        </button>
      </div>

      {/* Clean Custom Controls Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.7rem 0.95rem',
          background: '#ffffff',
          borderTop: '1px solid #e2e8f0',
        }}
      >
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={playing ? 'Pause' : 'Play'}
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: 'none',
            background: '#1d4ed8',
            color: '#ffffff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <i className={playing ? 'fa-solid fa-pause' : 'fa-solid fa-play'} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleRestart}
          aria-label="Restart video"
          title="Restart"
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            border: '1px solid #e2e8f0',
            background: '#f8fafc',
            color: '#334155',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <i className="fa-solid fa-rotate-left" aria-hidden="true" />
        </button>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div
            style={{
              height: 6,
              borderRadius: 999,
              background: '#e2e8f0',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                borderRadius: 999,
                background: '#2563eb',
                transition: 'width 0.25s linear',
              }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.72rem',
              fontWeight: 600,
              color: '#64748b',
            }}
          >
            <span>{formatTime(currentTime)}</span>
            <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted ? 'Unmute' : 'Mute'}
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            border: '1px solid #e2e8f0',
            background: '#f8fafc',
            color: '#334155',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <i className={muted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high'} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
