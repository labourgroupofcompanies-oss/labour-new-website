import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: '#0f172a',
        color: '#e2e8f0',
        borderTop: '1px solid #1e293b',
        padding: '3.5rem 0 2rem 0',
        fontSize: '0.9rem',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '2.5rem',
            marginBottom: '2.5rem',
          }}
        >
          {/* Brand & Contact */}
          <div style={{ maxWidth: '300px' }}>
            <Link to="/" aria-label="Labour Edu Home" style={{ display: 'inline-block', marginBottom: '1rem' }}>
              <Logo size="small" variant="white" />
            </Link>
            <p style={{ color: '#94a3b8', marginBottom: '1rem', lineHeight: 1.6, fontSize: '0.88rem' }}>
              Simple, reliable report card generation software built for headteachers and teachers across Ghana.
            </p>
            <div style={{ color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem' }}>
              <span>Oti Kadjebi, Ghana</span>
              <a href="mailto:labourgroupofcompanies@gmail.com" style={{ color: '#cbd5e1' }}>
                labourgroupofcompanies@gmail.com
              </a>
              <a
                href="https://wa.me/233245660622"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#cbd5e1' }}
              >
                +233 (0) 24 566 0622 (WhatsApp)
              </a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem' }}>
              Platform
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.88rem' }}>
              <Link to="/" style={{ color: '#94a3b8' }}>Home</Link>
              <Link to="/guide" style={{ color: '#94a3b8' }}>How It Works</Link>
              <Link to="/register" style={{ color: '#94a3b8' }}>Download &amp; Register</Link>
              <a
                href="https://portal.labouredu.com/agent"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#94a3b8' }}
              >
                Refer &amp; Earn (50%)
              </a>
              <Link to="/games" style={{ color: '#94a3b8' }}>Educational Games</Link>
              <Link to="/blog" style={{ color: '#94a3b8' }}>Education Blog</Link>
            </div>
          </div>

          {/* Support */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem' }}>
              School Support
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.88rem' }}>
              <Link to="/guide#setup" style={{ color: '#94a3b8' }}>School Setup Guide</Link>
              <Link to="/guide#teachers" style={{ color: '#94a3b8' }}>Inviting Teachers</Link>
              <Link to="/guide#tutorials" style={{ color: '#94a3b8' }}>Video Tutorials</Link>
              <a
                href="https://wa.me/233245660622?text=Hello%20Labour%20Edu%2C%20I%20need%20help%20with%20my%20school%20setup."
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#94a3b8' }}
              >
                WhatsApp Assistance
              </a>
            </div>
          </div>

          {/* Company & Legal */}
          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem' }}>
              Company &amp; Legal
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.88rem' }}>
              <Link to="/about" style={{ color: '#94a3b8' }}>About Us</Link>
              <Link to="/contact" style={{ color: '#94a3b8' }}>Contact Us</Link>
              <Link to="/privacy" style={{ color: '#94a3b8' }}>Privacy Policy</Link>
              <Link to="/terms" style={{ color: '#94a3b8' }}>Terms of Service</Link>
              <Link to="/disclaimer" style={{ color: '#94a3b8' }}>Disclaimer</Link>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid #1e293b',
            paddingTop: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            color: '#94a3b8',
            fontSize: '0.82rem',
          }}
        >
          <div>
            <span>© {new Date().getFullYear()} Labour Edu. All rights reserved.</span>
            <span style={{ marginLeft: '0.75rem', color: '#64748b' }}>
              Compliant with Ghana Data Protection Act, 2012 (Act 843).
            </span>
          </div>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            <Link to="/privacy" style={{ color: '#94a3b8' }}>Privacy Policy</Link>
            <Link to="/terms" style={{ color: '#94a3b8' }}>Terms of Service</Link>
            <Link to="/disclaimer" style={{ color: '#94a3b8' }}>Disclaimer</Link>
            <Link to="/contact" style={{ color: '#94a3b8' }}>Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
