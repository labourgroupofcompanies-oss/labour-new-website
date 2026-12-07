import React, { useEffect } from 'react';

/**
 * Google AdSense Slot Component.
 * Only renders when VITE_ADSENSE_CLIENT is configured with a real Publisher ID (ca-pub-...)
 * so the site stays clean and free of empty ad boxes during AdSense review.
 */
export default function AdSlot({ slot = '', format = 'auto', style = {} }) {
  const client = import.meta.env.VITE_ADSENSE_CLIENT;
  const isConfigured = Boolean(client && client.startsWith('ca-pub-') && !client.includes('XXXX') && slot);

  useEffect(() => {
    if (!isConfigured) return;
    try {
      const consent = localStorage.getItem('labour_edu_cookie_notice_v1');
      window.adsbygoogle = window.adsbygoogle || [];
      if (consent === 'essential') {
        window.adsbygoogle.requestNonPersonalizedAds = 1;
      }
      window.adsbygoogle.push({});
    } catch {
      // AdSense script not loaded yet
    }
  }, [isConfigured, slot]);

  if (!isConfigured) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      style={{
        margin: '2rem 0',
        padding: '0.5rem 0',
        textAlign: 'center',
        ...style,
      }}
    >
      <div
        style={{
          fontSize: '0.7rem',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--text-light)',
          marginBottom: '0.35rem',
        }}
      >
        Advertisement
      </div>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', minHeight: '90px' }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
