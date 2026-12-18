import React, { useEffect, useRef, useState, useCallback } from 'react';

const FS_HINT_STORAGE_KEY = 'labour_video_fs_hint_seen_v1';

function hasSeenFsHint() {
  try {
    return localStorage.getItem(FS_HINT_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

function markFsHintSeen() {
  try {
    localStorage.setItem(FS_HINT_STORAGE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

function formatTime(secs) {
  const safe = Math.max(0, Math.floor(Number(secs) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

/**
 * Clean kid-friendly HTML5 <video> player matching KidSafeYouTubePlayer's exact UI:
 * - Responsive viewport-fitted 16:9 frame (never clipped on laptops, full-width on phones)
 * - Tap-to-play/pause overlay & green completion banner
 * - Custom Font Awesome controls bar (Play/Pause, -10s Replay, Restart, Scrubbable Progress, Mute, Fullscreen)
 */
export default function KidSafeLocalVideoPlayer({
  src,
  title = 'Lesson Video',
  autoPlay = true,
  onEnded,
  videoRef: externalRef = null,
}) {
  const wrapperRef = useRef(null);
  const internalRef = useRef(null);
  const activeRef = externalRef || internalRef;

  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExpandedFallback, setIsExpandedFallback] = useState(false);
  const [showFsHint, setShowFsHint] = useState(() => !hasSeenFsHint());

  useEffect(() => {
    setEnded(false);
    setCurrentTime(0);
    setDuration(0);
    const el = activeRef.current;
    if (!el) return undefined;
    if (!autoPlay) return undefined;

    const tryPlay = () => {
      if (!el.paused) return;
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => setPlaying(false));
      }
    };

    tryPlay();
    el.addEventListener('canplay', tryPlay);
    return () => el.removeEventListener('canplay', tryPlay);
  }, [src, autoPlay, activeRef]);

  useEffect(() => {
    const handleFsChange = () => {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      setIsFullscreen(Boolean(fsEl && fsEl === wrapperRef.current));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
    };
  }, []);

  useEffect(() => {
    if (!isExpandedFallback) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsExpandedFallback(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isExpandedFallback]);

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

  const handleRewind10 = () => {
    const el = activeRef.current;
    if (!el) return;
    setEnded(false);
    const nextTime = Math.max(0, (Number(el.currentTime) || 0) - 10);
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
    if (el.paused) {
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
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

  const handleSeek = (e) => {
    const el = activeRef.current;
    if (!el || duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetTime = pct * duration;
    setEnded(false);
    el.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  useEffect(() => {
    if (!showFsHint || !playing) return undefined;
    const timer = setTimeout(() => {
      setShowFsHint(false);
      markFsHintSeen();
    }, 8500);
    return () => clearTimeout(timer);
  }, [showFsHint, playing]);

  const handleToggleFullscreen = useCallback(async () => {
    if (showFsHint) {
      setShowFsHint(false);
      markFsHintSeen();
    }
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    if (isExpandedFallback) {
      setIsExpandedFallback(false);
      return;
    }

    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) {
      try {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } catch {
        setIsExpandedFallback(false);
      }
      return;
    }

    try {
      if (wrapper.requestFullscreen) {
        await wrapper.requestFullscreen();
      } else if (wrapper.webkitRequestFullscreen) {
        wrapper.webkitRequestFullscreen();
      } else {
        setIsExpandedFallback(true);
      }
    } catch {
      setIsExpandedFallback(true);
    }
  }, [isExpandedFallback, showFsHint]);

  const isExpanded = isFullscreen || isExpandedFallback;
  const progressPct = duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 100)) : 0;

  return (
    <div className="kid-video-stage">
      <div
        ref={wrapperRef}
        className={`kid-video-shell ${isExpanded ? 'is-expanded' : ''}`}
      >
        {/* 16:9 Video Frame */}
        <div className="kid-video-frame">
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
            className="kid-video-media"
          />

          {/* Tap-to-Play/Pause Overlay */}
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={playing ? 'Pause video' : 'Play video'}
            className={`kid-video-overlay ${ended ? 'is-ended' : !playing ? 'is-paused' : ''}`}
          >
            {ended ? (
              <>
                <span className="kid-video-status-badge is-complete">
                  <i className="fa-solid fa-check" aria-hidden="true" />
                </span>
                <span className="kid-video-status-text">
                  Video Complete! Moving to next...
                </span>
              </>
            ) : !playing ? (
              <span className="kid-video-status-badge is-play">
                <i className="fa-solid fa-play" aria-hidden="true" />
              </span>
            ) : null}
          </button>
        </div>

        {/* Clean Custom Controls Bar */}
        <div className="kid-video-controls">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={playing ? 'Pause' : 'Play'}
            title={playing ? 'Pause' : 'Play'}
            className="kid-video-btn primary"
          >
            <i className={playing ? 'fa-solid fa-pause' : 'fa-solid fa-play'} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleRewind10}
            aria-label="Replay last 10 seconds"
            title="Back 10s"
            className="kid-video-btn"
          >
            <i className="fa-solid fa-backward-step" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleRestart}
            aria-label="Restart video"
            title="Restart"
            className="kid-video-btn"
          >
            <i className="fa-solid fa-rotate-left" aria-hidden="true" />
          </button>

          <div className="kid-video-progress-wrap">
            <div
              role="slider"
              tabIndex={0}
              aria-label="Video progress"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration || 0)}
              aria-valuenow={Math.round(currentTime || 0)}
              onClick={handleSeek}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') handleRewind10();
              }}
              className="kid-video-progress-track"
            >
              <div
                className="kid-video-progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="kid-video-time-row">
              <span>{formatTime(currentTime)}</span>
              <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            title={muted ? 'Unmute' : 'Mute'}
            className="kid-video-btn"
          >
            <i className={muted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high'} aria-hidden="true" />
          </button>

          <div className="kid-video-fs-wrap">
            {showFsHint && !isExpanded && (
              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="kid-video-fs-tooltip"
                aria-label="Tap for full screen for a better experience"
              >
                <i className="fa-solid fa-expand" aria-hidden="true" />
                Tap for Full Screen!
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isExpanded ? 'Exit fullscreen' : 'Fullscreen'}
              title={isExpanded ? 'Exit fullscreen' : 'Fullscreen'}
              className={`kid-video-btn ${showFsHint && !isExpanded ? 'is-fs-hint' : ''}`}
            >
              <i className={isExpanded ? 'fa-solid fa-compress' : 'fa-solid fa-expand'} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
