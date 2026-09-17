import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MessageCircle, Gift } from 'lucide-react';

export default function StickyMobileBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const phoneNumber = "233245660622";
  const defaultMessage = "Hello Labour Edu! I'm interested in claiming the First Term Free trial for my school.";
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(defaultMessage)}`;

  // Don't show sticky bar on Book Demo page to keep the form clear
  if (location.pathname === '/book-demo') {
    return null;
  }

  return (
    <div className="sticky-mobile-cta-bar" style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      borderTop: '1px solid var(--border-light)',
      padding: '10px 16px',
      zIndex: 990,
      display: 'none', // Controlled via CSS media queries in responsive.css
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '10px',
      boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.08)'
    }}>
      <button
        type="button"
        onClick={() => navigate('/book-demo')}
        className="btn btn-primary"
        style={{
          flex: 1,
          padding: '0.65rem 0.75rem',
          fontSize: '0.85rem',
          fontWeight: 700,
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          whiteSpace: 'nowrap'
        }}
      >
        <Gift size={16} /> Claim Free Term
      </button>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          flex: 1,
          padding: '0.65rem 0.75rem',
          fontSize: '0.85rem',
          fontWeight: 700,
          borderRadius: '8px',
          backgroundColor: '#25D366',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          textDecoration: 'none',
          whiteSpace: 'nowrap',
          boxShadow: '0 2px 8px rgba(37, 211, 102, 0.3)'
        }}
      >
        <MessageCircle size={16} fill="#ffffff" color="#25D366" /> WhatsApp
      </a>
    </div>
  );
}
