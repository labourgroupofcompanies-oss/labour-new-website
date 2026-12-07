import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const STORAGE_KEY = 'labour_edu_cookie_notice_v1';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      } else if (saved === 'essential') {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.requestNonPersonalizedAds = 1;
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleChoice = (choice) => {
    try {
      localStorage.setItem(STORAGE_KEY, choice);
      if (choice === 'essential') {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.requestNonPersonalizedAds = 1;
      } else if (window.adsbygoogle) {
        window.adsbygoogle.requestNonPersonalizedAds = 0;
      }
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent notice"
      style={{
        position: 'fixed',
        bottom: '14px',
        left: '14px',
        right: '76px',
        maxWidth: '560px',
        backgroundColor: '#ffffff',
        border: '1px solid var(--border-light)',
        borderRadius: '10px',
        padding: '0.9rem 1.05rem',
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
        zIndex: 1005,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        fontSize: '0.82rem',
        color: 'var(--text-muted)',
      }}
    >
      <p style={{ margin: 0, flex: '1 1 280px', lineHeight: 1.5, color: 'var(--text-muted)' }}>
        We use cookies to save preferences, measure traffic, and serve ads via Google AdSense. Read our{' '}
        <Link to="/privacy" style={{ color: 'var(--primary-blue)', textDecoration: 'underline' }}>
          Privacy Policy
        </Link>{' '}
        and{' '}
        <Link to="/disclaimer" style={{ color: 'var(--primary-blue)', textDecoration: 'underline' }}>
          Disclaimer
        </Link>.
      </p>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => handleChoice('essential')}
          className="btn btn-secondary"
          style={{ padding: '0.48rem 0.85rem', fontSize: '0.82rem', width: 'auto' }}
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleChoice('accepted')}
          className="btn btn-primary"
          style={{ padding: '0.48rem 0.95rem', fontSize: '0.82rem', width: 'auto' }}
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
