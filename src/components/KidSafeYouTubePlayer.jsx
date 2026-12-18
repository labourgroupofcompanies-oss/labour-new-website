import React, { useEffect, useRef, useState, useCallback, useId } from 'react';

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
 * Kid-safe YouTube Player:
 * - Responsive viewport-fitted 16:9 frame (never clipped on laptops, full-width on phones)
 * - Uses YouTube's official postMessage API for Play/Pause/Seek/Restart/Mute + live time/state tracking
 * - Blocks all clicks on the YouTube iframe (no "More videos", title links, or end-screen suggestions)
 * - Intercepts 0.6s before the end (and on state === 0) to immediately cover the frame and advance
 * - Fullscreen / Expanded toggle keeps the click-shield & kid-safe controls active
 */
export default function KidSafeYouTubePlayer({
  youtubeId,
  title = 'Lesson Video',
  autoPlay = true,
  onEnded,
}) {
  const domId = useId().replace(/:/g, '');
  const wrapperRef = useRef(null);
  const iframeRef = useRef(null);
  const endedFiredRef = useRef(false);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;

  const [playing, setPlaying] = useState(Boolean(autoPlay));
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExpandedFallback, setIsExpandedFallback] = useState(false);
  const [showFsHint, setShowFsHint] = useState(() => !hasSeenFsHint());

  const sendCommand = useCallback((func, args = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        JSON.stringify({
          event: 'command',
          func,
          args,
        }),
        '*'
      );
    } catch {
      // ignore cross-origin postMessage errors
    }
  }, []);

  const triggerEndedOnce = useCallback(() => {
    if (endedFiredRef.current) return;
    endedFiredRef.current = true;
    setPlaying(false);
    setEnded(true);
    sendCommand('pauseVideo');
    if (typeof onEndedRef.current === 'function') {
      onEndedRef.current();
    }
  }, [sendCommand]);

  // Reset state whenever youtubeId changes
  useEffect(() => {
    endedFiredRef.current = false;
    setPlaying(Boolean(autoPlay));
    setEnded(false);
    setCurrentTime(0);
    setDuration(0);
  }, [youtubeId, autoPlay]);

  // Fullscreen change listener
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

  // Listen to YouTube postMessage events (infoDelivery & onStateChange)
  useEffect(() => {
    const handleMessage = (event) => {
      if (
        typeof event.origin !== 'string' ||
        (!event.origin.includes('youtube.com') && !event.origin.includes('youtube-nocookie.com'))
      ) {
        return;
      }
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) {
        return;
      }

      let data = event.data;
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (!data || typeof data !== 'object') return;

      if (data.event === 'onReady') {
        if (autoPlay && !endedFiredRef.current) {
          sendCommand('playVideo');
        }
      } else if (data.event === 'onStateChange') {
        const st = Number(data.info);
        if (st === 1) {
          setPlaying(true);
          setEnded(false);
          endedFiredRef.current = false;
        } else if (st === 2) {
          setPlaying(false);
        } else if (st === 0) {
          triggerEndedOnce();
        }
      } else if (data.event === 'infoDelivery' && data.info) {
        const info = data.info;
        if (typeof info.playerState === 'number') {
          if (info.playerState === 1) {
            setPlaying(true);
            setEnded(false);
          } else if (info.playerState === 2) {
            setPlaying(false);
          } else if (info.playerState === 0) {
            triggerEndedOnce();
          }
        }
        if (typeof info.duration === 'number' && info.duration > 0) {
          setDuration(info.duration);
        }
        if (typeof info.currentTime === 'number') {
          setCurrentTime(info.currentTime);
          const d = typeof info.duration === 'number' && info.duration > 0 ? info.duration : duration;
          // Intercept 0.6s before the end so YouTube never shows related-video suggestions
          if (d > 2 && info.currentTime >= d - 0.6) {
            triggerEndedOnce();
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [autoPlay, duration, sendCommand, triggerEndedOnce]);

  // Subscribe to YouTube iframe events once loaded
  const handleIframeLoad = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    const subscribe = () => {
      try {
        win.postMessage(JSON.stringify({ event: 'listening', id: domId }), '*');
        win.postMessage(
          JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onReady'] }),
          '*'
        );
        win.postMessage(
          JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }),
          '*'
        );
      } catch {
        // ignore
      }
    };
    subscribe();
    setTimeout(subscribe, 350);
    setTimeout(subscribe, 900);
    if (autoPlay) {
      setTimeout(() => sendCommand('playVideo'), 350);
      setTimeout(() => sendCommand('playVideo'), 950);
    }
  };

  const handleTogglePlay = () => {
    if (ended) {
      endedFiredRef.current = false;
      setEnded(false);
      setCurrentTime(0);
      sendCommand('seekTo', [0, true]);
      sendCommand('playVideo');
      setPlaying(true);
      return;
    }
    if (playing) {
      sendCommand('pauseVideo');
      setPlaying(false);
    } else {
      sendCommand('playVideo');
      setPlaying(true);
    }
  };

  const handleRewind10 = () => {
    endedFiredRef.current = false;
    setEnded(false);
    const nextTime = Math.max(0, currentTime - 10);
    setCurrentTime(nextTime);
    sendCommand('seekTo', [nextTime, true]);
    sendCommand('playVideo');
    setPlaying(true);
  };

  const handleRestart = () => {
    endedFiredRef.current = false;
    setEnded(false);
    setCurrentTime(0);
    sendCommand('seekTo', [0, true]);
    sendCommand('playVideo');
    setPlaying(true);
  };

  const handleToggleMute = () => {
    if (muted) {
      sendCommand('unMute');
      setMuted(false);
    } else {
      sendCommand('mute');
      setMuted(true);
    }
  };

  const handleSeek = (e) => {
    if (duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.min(0.98, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetTime = pct * duration;
    endedFiredRef.current = false;
    setEnded(false);
    setCurrentTime(targetTime);
    sendCommand('seekTo', [targetTime, true]);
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

  const originParam =
    typeof window !== 'undefined' ? `&origin=${encodeURIComponent(window.location.origin)}` : '';
  const embedSrc = `https://www.youtube.com/embed/${encodeURIComponent(
    youtubeId
  )}?enablejsapi=1&controls=0&rel=0&modestbranding=1&iv_load_policy=3&fs=0&disablekb=1&playsinline=1${
    autoPlay ? '&autoplay=1' : ''
  }${originParam}`;

  const isExpanded = isFullscreen || isExpandedFallback;
  const progressPct = duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 100)) : 0;

  return (
    <div className="kid-video-stage">
      <div
        ref={wrapperRef}
        className={`kid-video-shell ${isExpanded ? 'is-expanded' : ''}`}
      >
        {/* 16:9 Video Frame with Full Click-Shield (blocks all YouTube overlays & suggestions) */}
        <div className="kid-video-frame">
          <iframe
            ref={iframeRef}
            id={`yt-player-${domId}`}
            src={embedSrc}
            title={title}
            onLoad={handleIframeLoad}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            className="kid-video-media"
          />

          {/* Interactive Click-Shield Overlay: taps toggle Play/Pause instead of hitting YouTube UI */}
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
