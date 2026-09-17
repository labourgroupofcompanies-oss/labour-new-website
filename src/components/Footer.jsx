import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Send, Check } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setEmail('');
    }, 1000);
  };

  return (
    <footer style={{
      backgroundColor: 'var(--dark-navy)',
      color: 'var(--white)',
      borderTop: '1px solid var(--border-dark)',
      padding: '5rem 0 3rem 0',
      fontSize: '0.9rem'
    }}>
      <div className="container">
        
        {/* Top Segment: Logo + Link categories */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '3rem',
          marginBottom: '4rem'
        }}>
          
          {/* Logo & Contact details Column */}
          <div style={{ gridColumn: 'span 2', minWidth: '220px' }} className="footer-brand-col">
            <Link to="/" aria-label="Labour Edu Home" style={{ display: 'inline-block', marginBottom: '1.5rem' }}>
              <Logo size="small" variant="white" />
            </Link>
            <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem', maxWidth: '280px', lineHeight: '1.6' }}>
              Modernizing report cards, student records, and school bookkeeping for schools across Ghana.
            </p>
            <div style={{ color: 'var(--text-light)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span>Oti Kadjebi, Ghana</span>
              <a href="mailto:labourgroupofcompanies@gmail.com" style={{ color: 'var(--text-light)', textDecoration: 'none' }} className="footer-link">labourgroupofcompanies@gmail.com</a>
              <a href="https://wa.me/233245660622" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-light)', textDecoration: 'none' }} className="footer-link">+233 (0) 24 566 0622 (WhatsApp / SMS)</a>
            </div>
          </div>

          {/* Links: Products Column */}
          <div>
            <h4 style={{ color: 'var(--white)', fontSize: '0.95rem', fontWeight: '600', marginBottom: '1.25rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Products</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/products/standard" style={{ color: 'var(--text-light)' }} className="footer-link">AYAN Edition</Link>
              <Link to="/products/enterprise" style={{ color: 'var(--text-light)' }} className="footer-link">VINE Edition</Link>
              <Link to="/features" style={{ color: 'var(--text-light)' }} className="footer-link">Features Matrix</Link>
              <Link to="/pricing" style={{ color: 'var(--text-light)' }} className="footer-link">Pricing Plans</Link>
            </div>
          </div>


          {/* Links: Resources Column */}
          <div>
            <h4 style={{ color: 'var(--white)', fontSize: '0.95rem', fontWeight: '600', marginBottom: '1.25rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Resources</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/resources/help" style={{ color: 'var(--text-light)' }} className="footer-link">Help Center</Link>
              <Link to="/resources/faq" style={{ color: 'var(--text-light)' }} className="footer-link">Platform FAQ</Link>
              <Link to="/resources/blog" style={{ color: 'var(--text-light)' }} className="footer-link">Blog</Link>
              <Link to="/resources/documentation" style={{ color: 'var(--text-light)' }} className="footer-link">Documentation</Link>
              <Link to="/resources/changelog" style={{ color: 'var(--text-light)' }} className="footer-link">Release Notes</Link>
            </div>
          </div>

          {/* Links: Company & Newsletter Column */}
          <div style={{ minWidth: '220px' }}>
            <h4 style={{ color: 'var(--white)', fontSize: '0.95rem', fontWeight: '600', marginBottom: '1.25rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Stay Updated</h4>
            <p style={{ color: 'var(--text-light)', marginBottom: '1rem', fontSize: '0.85rem' }}>
              Subscribe to receive official platform releases &amp; school administration tips.
            </p>
            
            {success ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', background: 'rgba(16,185,129,0.1)', padding: '0.5rem 0.75rem', borderRadius: '4px', fontSize: '0.8rem' }}>
                <Check size={16} /> Subscribed successfully!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} style={{ position: 'relative' }}>
                <input 
                  type="email" 
                  placeholder="Enter email address" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.65rem 2.5rem 0.65rem 0.75rem',
                    borderRadius: '4px',
                    border: '1px solid var(--border-dark)',
                    backgroundColor: '#1E293B',
                    color: 'white',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                />
                <button 
                  type="submit" 
                  disabled={loading}
                  aria-label="Subscribe to newsletter"
                  style={{
                    position: 'absolute',
                    right: '0.25rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--primary-blue)',
                    cursor: 'pointer',
                    padding: '0.25rem'
                  }}
                >
                  <Send size={16} />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Segment: Regulatory labels, sitemap, legal files & social accounts */}
        <div style={{
          borderTop: '1px solid var(--border-dark)',
          paddingTop: '2.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          color: 'var(--text-light)',
          fontSize: '0.8rem'
        }}>
          <div>
            <span>© {new Date().getFullYear()} Labour Edu App. Work Made Simple. All rights reserved.</span>
            <div style={{ marginTop: '0.25rem', fontSize: '0.75rem' }}>
              Compliant with the Ghana Data Protection Commission (DPA Act 843, 2012).
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link to="/privacy" style={{ color: 'var(--text-light)' }} className="footer-link">Privacy Policy</Link>
            <Link to="/terms" style={{ color: 'var(--text-light)' }} className="footer-link">Terms of Service</Link>
            <Link to="/security" style={{ color: 'var(--text-light)' }} className="footer-link">Security Trust</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
