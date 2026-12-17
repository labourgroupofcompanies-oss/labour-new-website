import React, { useState, useEffect } from 'react';

function isRunningStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator?.standalone === true
  );
}

function isIosDevice() {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export default function InstallGamesAppBanner() {
  const [installed, setInstalled] = useState(isRunningStandalone);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('labour_pwa_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [hasNativePrompt, setHasNativePrompt] = useState(() => Boolean(typeof window !== 'undefined' && window.__deferredPwaPrompt));
  const [showGuide, setShowGuide] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  const ios = isIosDevice();

  useEffect(() => {
    const onAvailable = () => setHasNativePrompt(Boolean(window.__deferredPwaPrompt));
    const onInstalled = () => {
      setHasNativePrompt(false);
      setJustInstalled(true);
      setInstalled(true);
    };

    window.addEventListener('pwa-install-available', onAvailable);
    window.addEventListener('pwa-installed', onInstalled);
    return () => {
      window.removeEventListener('pwa-install-available', onAvailable);
      window.removeEventListener('pwa-installed', onInstalled);
    };
  }, []);

  if (installed && !justInstalled) return null;
  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('labour_pwa_banner_dismissed', '1');
    } catch {
      // ignore
    }
  };

  const handleInstallClick = async () => {
    const promptEvent = window.__deferredPwaPrompt;
    if (promptEvent) {
      try {
        promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === 'accepted') {
          window.__deferredPwaPrompt = null;
          setHasNativePrompt(false);
          setJustInstalled(true);
        }
      } catch {
        setShowGuide(true);
      }
    } else {
      setShowGuide((prev) => !prev);
    }
  };

  if (justInstalled) {
    return (
      <div
        style={{
          backgroundColor: '#f0fdf4',
          border: '1px solid #86efac',
          borderRadius: '14px',
          padding: '0.7rem 1rem',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#14532d', fontWeight: 600, fontSize: '0.86rem' }}>
          <i className="fa-solid fa-circle-check" style={{ color: '#16a34a' }} aria-hidden="true" />
          <span>Labour Learn installed!</span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close notice"
          style={{ background: 'none', border: 'none', color: '#15803d', cursor: 'pointer', padding: '4px' }}
        >
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '14px',
        padding: '0.7rem 1rem',
        marginBottom: '1rem',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              backgroundColor: '#eff6ff',
              color: '#1d4ed8',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <i className="fa-solid fa-mobile-screen-button" aria-hidden="true" />
          </span>
          <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f172a' }}>
            Install Labour Learn App
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleInstallClick}
            style={{
              padding: '0.42rem 0.85rem',
              fontSize: '0.8rem',
              borderRadius: '9px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <i className="fa-solid fa-download" aria-hidden="true" />
            {hasNativePrompt ? 'Install' : ios ? 'How to Install' : 'Install'}
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss install banner"
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              color: '#64748b',
              cursor: 'pointer',
              padding: '0.38rem 0.5rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      </div>

      {showGuide && (
        <div
          style={{
            marginTop: '0.7rem',
            padding: '0.65rem 0.85rem',
            borderRadius: '10px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            fontSize: '0.8rem',
            color: '#334155',
            lineHeight: 1.5,
          }}
        >
          {ios ? (
            <span>
              <i className="fa-solid fa-arrow-up-from-bracket" style={{ color: '#1d4ed8', marginRight: 6 }} aria-hidden="true" />
              Tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.
            </span>
          ) : (
            <span>
              <i className="fa-solid fa-ellipsis-vertical" style={{ color: '#1d4ed8', marginRight: 6 }} aria-hidden="true" />
              Tap browser menu (⋮) → <strong>Install app</strong>.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
