import React, { useState, useEffect } from 'react';
import { Smartphone, Download, Share, PlusSquare, X, CheckCircle2 } from 'lucide-react';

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
          border: '2px solid #86efac',
          borderRadius: '14px',
          padding: '0.9rem 1.1rem',
          marginBottom: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#14532d', fontWeight: 700, fontSize: '0.9rem' }}>
          <CheckCircle2 size={20} color="#16a34a" style={{ flexShrink: 0 }} />
          <span>Labour Games App installed! Tap the icon on your phone home screen anytime to open straight to the games.</span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close notice"
          style={{ background: 'none', border: 'none', color: '#15803d', cursor: 'pointer', padding: '4px' }}
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #eff6ff 0%, #e0e7ff 100%)',
        border: '2px solid #93c5fd',
        borderRadius: '16px',
        padding: '1rem 1.15rem',
        marginBottom: '1.35rem',
        boxShadow: '0 6px 18px rgba(29, 78, 216, 0.08)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: '1 1 220px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              backgroundColor: '#1d4ed8',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 10px rgba(29, 78, 216, 0.25)',
            }}
          >
            <Smartphone size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0f172a', lineHeight: 1.25 }}>
              Install Games App on Your Phone
            </div>
            <div style={{ fontSize: '0.82rem', color: '#334155', marginTop: '2px' }}>
              One tap from your home screen opens straight into the games for your child.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleInstallClick}
            style={{
              padding: '0.58rem 1.05rem',
              fontSize: '0.86rem',
              borderRadius: '10px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Download size={15} />
            {hasNativePrompt ? 'Install App' : ios ? 'How to Install' : 'Install App'}
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss install banner"
            style={{
              background: 'rgba(255,255,255,0.7)',
              border: '1px solid #bfdbfe',
              borderRadius: '8px',
              color: '#475569',
              cursor: 'pointer',
              padding: '0.45rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {showGuide && (
        <div
          style={{
            marginTop: '0.85rem',
            padding: '0.8rem 0.95rem',
            borderRadius: '12px',
            backgroundColor: '#ffffff',
            border: '1px solid #bfdbfe',
            fontSize: '0.84rem',
            color: '#0f172a',
            lineHeight: 1.55,
          }}
        >
          {ios ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div style={{ fontWeight: 800, color: '#1d4ed8' }}>Install on iPhone / iPad (Safari):</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Share size={15} color="#1d4ed8" style={{ flexShrink: 0 }} />
                <span>
                  1. Tap the <strong>Share</strong> button at the bottom of Safari.
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <PlusSquare size={15} color="#1d4ed8" style={{ flexShrink: 0 }} />
                <span>
                  2. Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                </span>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div style={{ fontWeight: 800, color: '#1d4ed8' }}>Install on Android (Chrome / Edge):</div>
              <div>
                1. Tap the <strong>3-dot menu (⋮)</strong> at the top-right of your browser.
              </div>
              <div>
                2. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>, then tap <strong>Install</strong>.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
