import React, { useState, useEffect, useCallback } from 'react';

export const MOMO_NUMBER = '0245660622';
export const MOMO_DISPLAY = '024 566 0622';
export const MOMO_ACCOUNT_NAME = 'Labour App Enterprice';

function useCopyMomo() {
  const [copied, setCopied] = useState(false);

  const copyNumber = useCallback(async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(MOMO_NUMBER);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = MOMO_NUMBER;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // ignore fallback errors
      }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  }, []);

  return { copied, copyNumber };
}

export function SupportFundModal({ open, onClose }) {
  const { copied, copyNumber } = useCopyMomo();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && typeof onClose === 'function') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-fund-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && typeof onClose === 'function') onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10050,
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.35)',
          border: '1px solid #e2e8f0',
          color: '#0f172a',
        }}
      >
        {/* Header Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
            padding: '1.25rem 1.35rem',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.24rem 0.65rem',
                borderRadius: '999px',
                background: '#ffcc00',
                color: '#0f172a',
                fontSize: '0.72rem',
                fontWeight: 800,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                marginBottom: '0.5rem',
              }}
            >
              <i className="fa-solid fa-heart" aria-hidden="true" />
              MTN MoMo Support
            </span>
            <h2
              id="support-fund-title"
              style={{
                margin: 0,
                fontSize: '1.25rem',
                fontWeight: 800,
                color: '#ffffff',
                lineHeight: 1.25,
              }}
            >
              Support Development Progress
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close support dialog"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.22)',
              background: 'rgba(255,255,255,0.1)',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.55, color: '#334155' }}>
            Love what we are building for learners and schools? Your support helps us create more
            free interactive lessons, videos, and tools.{' '}
            <strong style={{ color: '#0f172a' }}>No amount is too small!</strong>
          </p>

          {/* MTN MoMo Copyable Box */}
          <div
            style={{
              background: '#fffbeb',
              border: '2px solid #facc15',
              borderRadius: '14px',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.7rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: '#854d0e',
                }}
              >
                MTN Mobile Money Line
              </span>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#1e293b',
                  background: '#fef08a',
                  padding: '0.18rem 0.55rem',
                  borderRadius: '999px',
                }}
              >
                {MOMO_ACCOUNT_NAME}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                background: '#ffffff',
                border: '1.5px solid #fde047',
                borderRadius: '12px',
                padding: '0.65rem 0.85rem',
              }}
            >
              <button
                type="button"
                onClick={copyNumber}
                title="Tap to copy MTN MoMo number"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  margin: 0,
                  fontSize: '1.42rem',
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                  color: '#0f172a',
                  fontVariantNumeric: 'tabular-nums',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontFamily: 'inherit',
                }}
              >
                {MOMO_DISPLAY}
              </button>

              <button
                type="button"
                onClick={copyNumber}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.52rem 0.9rem',
                  borderRadius: '10px',
                  border: 'none',
                  background: copied ? '#16a34a' : '#0f172a',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'background 0.16s ease',
                  fontFamily: 'inherit',
                }}
              >
                <i className={copied ? 'fa-solid fa-check' : 'fa-regular fa-copy'} aria-hidden="true" />
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <div style={{ fontSize: '0.8rem', color: '#713f12', lineHeight: 1.45 }}>
              <strong>How to send:</strong> Dial <strong>*170#</strong> → Transfer Money → MoMo
              User → Enter <strong>{MOMO_NUMBER}</strong> → Confirm{' '}
              <strong>{MOMO_ACCOUNT_NAME}</strong>.
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
              paddingTop: '0.2rem',
            }}
          >
            <a
              href="https://wa.me/233245660622?text=Hello%20Labour%20App%20Enterprice%2C%20I%20just%20sent%20a%20support%20contribution!"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: '#15803d',
                textDecoration: 'none',
              }}
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true" />
              Say hello on WhatsApp
            </a>

            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                color: '#334155',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SupportFundFooterBanner() {
  const { copied, copyNumber } = useCopyMomo();

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(250, 204, 21, 0.12) 0%, rgba(30, 58, 138, 0.35) 100%)',
        border: '1px solid rgba(250, 204, 21, 0.35)',
        borderRadius: '16px',
        padding: '1.1rem 1.25rem',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', maxWidth: '520px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.18rem 0.6rem',
              borderRadius: '999px',
              background: '#ffcc00',
              color: '#0f172a',
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.03em',
            }}
          >
            <i className="fa-solid fa-heart" aria-hidden="true" />
            MTN MoMo Support
          </span>
          <strong style={{ color: '#ffffff', fontSize: '0.96rem' }}>
            Support Development Progress
          </strong>
        </div>
        <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.84rem', lineHeight: 1.5 }}>
          Help us keep building free lessons &amp; school tools.{' '}
          <strong style={{ color: '#fef08a' }}>No amount is too small.</strong> Account name:{' '}
          <strong style={{ color: '#ffffff' }}>{MOMO_ACCOUNT_NAME}</strong>.
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          background: 'rgba(15, 23, 42, 0.78)',
          border: '1px solid rgba(250, 204, 21, 0.45)',
          borderRadius: '12px',
          padding: '0.45rem 0.55rem 0.45rem 0.85rem',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onClick={copyNumber}
          title="Click to copy MTN MoMo number"
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            color: '#fef08a',
            fontWeight: 900,
            fontSize: '1.08rem',
            letterSpacing: '0.06em',
            fontVariantNumeric: 'tabular-nums',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {MOMO_DISPLAY}
        </button>

        <button
          type="button"
          onClick={copyNumber}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.38rem',
            padding: '0.44rem 0.8rem',
            borderRadius: '9px',
            border: 'none',
            background: copied ? '#16a34a' : '#ffcc00',
            color: copied ? '#ffffff' : '#0f172a',
            fontWeight: 800,
            fontSize: '0.8rem',
            cursor: 'pointer',
            transition: 'background 0.16s ease',
            fontFamily: 'inherit',
          }}
        >
          <i className={copied ? 'fa-solid fa-check' : 'fa-regular fa-copy'} aria-hidden="true" />
          {copied ? 'Copied!' : 'Copy Number'}
        </button>
      </div>
    </div>
  );
}

/**
 * Gentle, optional, dismissible end-of-lesson support card.
 * Placed below the primary "Next Lesson" buttons so learners are never interrupted or pressured.
 */
export function SupportFundLessonCard() {
  const { copied, copyNumber } = useCopyMomo();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      style={{
        margin: '1.35rem auto 0',
        maxWidth: '520px',
        padding: '0.85rem 1rem',
        borderRadius: '14px',
        background: '#fffbeb',
        border: '1px solid #fde68a',
        textAlign: 'left',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.6rem',
        position: 'relative',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.38rem',
            fontSize: '0.78rem',
            fontWeight: 800,
            color: '#92400e',
          }}
        >
          <i className="fa-solid fa-heart" style={{ color: '#e11d48' }} aria-hidden="true" />
          Optional: Support Free Lessons (MTN MoMo)
        </span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss support note"
          title="Hide"
          style={{
            background: 'none',
            border: 'none',
            padding: '0.15rem 0.35rem',
            color: '#a16207',
            cursor: 'pointer',
            fontSize: '0.85rem',
            lineHeight: 1,
          }}
        >
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>
      </div>

      <p
        style={{
          margin: 0,
          fontSize: '0.82rem',
          lineHeight: 1.45,
          color: '#78350f',
        }}
      >
        Parents &amp; supporters: if you’d like to support our progress,{' '}
        <strong>no amount is too small</strong>. Account:{' '}
        <strong>{MOMO_ACCOUNT_NAME}</strong>.
      </p>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.6rem',
          flexWrap: 'wrap',
          background: '#ffffff',
          border: '1px solid #fde047',
          borderRadius: '10px',
          padding: '0.45rem 0.65rem',
        }}
      >
        <button
          type="button"
          onClick={copyNumber}
          title="Tap to copy MTN MoMo number"
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            color: '#0f172a',
            fontWeight: 900,
            fontSize: '1.05rem',
            letterSpacing: '0.05em',
            fontVariantNumeric: 'tabular-nums',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {MOMO_DISPLAY}
        </button>

        <button
          type="button"
          onClick={copyNumber}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            padding: '0.38rem 0.72rem',
            borderRadius: '8px',
            border: 'none',
            background: copied ? '#16a34a' : '#0f172a',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '0.78rem',
            cursor: 'pointer',
            transition: 'background 0.16s ease',
            fontFamily: 'inherit',
          }}
        >
          <i className={copied ? 'fa-solid fa-check' : 'fa-regular fa-copy'} aria-hidden="true" />
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
    </div>
  );
}

export default SupportFundModal;
