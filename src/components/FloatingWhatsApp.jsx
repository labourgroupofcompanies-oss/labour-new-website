import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X } from 'lucide-react';

export default function FloatingWhatsApp() {
  const [showTooltip, setShowTooltip] = useState(true);
  const [isClosing, setIsClosing] = useState(false);
  const hideTimerRef = useRef(null);
  const intervalRef = useRef(null);

  const phoneNumber = "233245660622";
  const defaultMessage = "Hello Labour Edu team! I'd like to inquire about getting Labour Edu App for my school.";
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(defaultMessage)}`;

  // Helper to trigger vanishing animation after duration
  const scheduleHide = (durationMs = 4000) => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setIsClosing(true);
      setTimeout(() => {
        setShowTooltip(false);
        setIsClosing(false);
      }, 350); // allow fade/slide-out animation to complete
    }, durationMs);
  };

  useEffect(() => {
    // 1. On initial visit / launch: Pop up immediately, then vanish in 4 seconds
    setShowTooltip(true);
    setIsClosing(false);
    scheduleHide(4000);

    // 2. Repeat: Come back on every 3 minutes (180,000ms), and stay on for 4s then vanish
    intervalRef.current = setInterval(() => {
      setShowTooltip(true);
      setIsClosing(false);
      scheduleHide(4000);
    }, 180000); // 3 minutes = 180,000 ms

    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleManualClose = (e) => {
    e.stopPropagation();
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setIsClosing(true);
    setTimeout(() => {
      setShowTooltip(false);
      setIsClosing(false);
    }, 200);
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 999,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      fontFamily: "'Poppins', sans-serif"
    }} className="floating-whatsapp-container">

      <style>{`
        @keyframes whatsappTooltipIn {
          0% {
            opacity: 0;
            transform: translateY(12px) scale(0.92);
          }
          70% {
            transform: translateY(-2px) scale(1.02);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes whatsappTooltipOut {
          0% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(10px) scale(0.92);
          }
        }

        .whatsapp-popup-bubble {
          animation: whatsappTooltipIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .whatsapp-popup-bubble.is-closing {
          animation: whatsappTooltipOut 0.3s cubic-bezier(0.7, 0, 0.84, 0) forwards;
        }
      `}</style>
      
      {/* Tooltip Popup */}
      {showTooltip && (
        <div 
          className={`whatsapp-popup-bubble ${isClosing ? 'is-closing' : ''}`}
          style={{
            background: '#ffffff',
            color: 'var(--dark-navy)',
            padding: '10px 14px',
            borderRadius: '12px',
            boxShadow: '0 10px 32px rgba(0,0,0,0.18)',
            marginBottom: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.85rem',
            fontWeight: '500',
            maxWidth: '245px',
            border: '1px solid var(--border-light)',
            pointerEvents: 'auto'
          }}
        >
          <span>Need help or want to chat with our Labour Edu team?</span>
          <button
            type="button"
            onClick={handleManualClose}
            aria-label="Close tooltip"
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-light)',
              padding: '2px',
              display: 'flex',
              flexShrink: 0
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main WhatsApp Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#25D366',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 6px 20px rgba(37, 211, 102, 0.45)',
          transition: 'transform 0.25s ease, box-shadow 0.25s ease',
          textDecoration: 'none',
          position: 'relative'
        }}
        className="floating-whatsapp-btn"
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.08)';
          e.currentTarget.style.boxShadow = '0 8px 25px rgba(37, 211, 102, 0.6)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(37, 211, 102, 0.45)';
        }}
      >
        <MessageCircle size={30} fill="#ffffff" color="#25D366" />
        
        {/* Active Online Pulse Indicator */}
        <span style={{
          position: 'absolute',
          top: '2px',
          right: '2px',
          width: '13px',
          height: '13px',
          backgroundColor: '#10b981',
          border: '2px solid #ffffff',
          borderRadius: '50%'
        }} />
      </a>
    </div>
  );
}

