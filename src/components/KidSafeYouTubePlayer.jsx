import React, { useEffect, useRef, useState, useCallback, useId } from 'react';

function formatTime(secs) {
  const safe = Math.max(0, Math.floor(Number(secs) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

/**
 * Kid-safe YouTube Player:
 * - Renders the YouTube <iframe> directly in JSX so the video always shows immediately
 * - Uses YouTube's official postMessage API for Play/Pause/Restart/Mute + live time/state tracking
 * - Blocks all clicks on the YouTube iframe (no "More videos", title links, or end-screen suggestions)
 * - Intercepts 0.6s before the end (and on state === 0) to immediately cover the frame and advance
 */
export default function KidSafeYouTubePlayer({
  youtubeId,
  title = 'Lesson Video',
  autoPlay = false,
  onEnded,
}) {
  const domId = useId().replace(/:/g, '');
  const iframeRef = useRef(null);
  const endedFiredRef = useRef(false);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;

  const [playing, setPlaying] = useState(Boolean(autoPlay));
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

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

  // Listen to YouTube postMessage events (infoDelivery & onStateChange)
  useEffect(() => {
    const handleMessage = (event) => {
      if (
        typeof event.origin !== 'string' ||
        (!event.origin.includes('youtube.com') && !event.origin.includes('youtube-nocookie.com'))
      ) {
        return;
      }
      // Make sure message comes from THIS iframe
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

      if (data.event === 'onStateChange') {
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
  }, [duration, triggerEndedOnce]);

  // Subscribe to YouTube iframe events once loaded
  const handleIframeLoad = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    const subscribe = () => {
      try {
        win.postMessage(JSON.stringify({ event: 'listening', id: domId }), '*');
        win.postMessage(
          JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }),
          '*'
        );
      } catch {
        // ignore
      }
    };
    subscribe();
    setTimeout(subscribe, 400);
    if (autoPlay) {
      setTimeout(() => sendCommand('playVideo'), 500);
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

  const originParam =
    typeof window !== 'undefined' ? `&origin=${encodeURIComponent(window.location.origin)}` : '';
  const embedSrc = `https://www.youtube.com/embed/${encodeURIComponent(
    youtubeId
  )}?enablejsapi=1&controls=0&rel=0&modestbranding=1&iv_load_policy=3&fs=0&disablekb=1&playsinline=1${
    autoPlay ? '&autoplay=1' : ''
  }${originParam}`;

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
      {/* 16:9 Video Frame with Full Click-Shield (blocks all YouTube overlays & suggestions) */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9',
          background: '#0f172a',
          overflow: 'hidden',
        }}
      >
        <iframe
          ref={iframeRef}
          id={`yt-player-${domId}`}
          src={embedSrc}
          title={title}
          onLoad={handleIframeLoad}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            border: 'none',
            pointerEvents: 'none',
          }}
        />

        {/* Interactive Click-Shield Overlay: taps toggle Play/Pause instead of hitting YouTube UI */}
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
              ? 'rgba(15, 23, 42, 0.94)'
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
