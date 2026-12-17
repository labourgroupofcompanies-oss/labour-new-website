import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Download } from 'lucide-react';
import SupportFundModal from './SupportFundModal';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/guide', label: 'How It Works' },
  { to: '/tools', label: 'SBA & BECE Tools' },
  { to: '/blog', label: 'Blog' },
  { to: '/learn', label: 'Learn' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) setMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      window.removeEventListener('resize', handleResize);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <nav
      className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--border-light)',
      }}
    >
      <div className="container navbar-container">
        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenu}
          aria-label="Labour Edu Home"
          className="navbar-brand"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            textDecoration: 'none',
            minWidth: 0,
            flexShrink: 0,
          }}
        >
          <img
            src="/assets/ant_logo.png"
            alt="Labour Edu"
            className="navbar-logo-img"
            style={{
              height: '36px',
              width: '36px',
              borderRadius: '8px',
              objectFit: 'cover',
              display: 'block',
              flexShrink: 0,
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
            <span
              className="navbar-brand-title"
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontWeight: 800,
                fontSize: '1.08rem',
                color: 'var(--dark-navy)',
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
              }}
            >
              Labour <span style={{ color: 'var(--primary-blue)' }}>Edu</span>
            </span>
            <span
              className="navbar-brand-sub"
              style={{
                fontSize: '0.68rem',
                color: 'var(--text-muted)',
                fontWeight: 500,
                whiteSpace: 'nowrap',
              }}
            >
              Report Card System
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <ul
          className="nav-links"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            listStyle: 'none',
            margin: 0,
            padding: 0,
          }}
        >
          {NAV_ITEMS.map((item) => {
            const isHashLink = item.to.includes('#');
            const isHashActive =
              isHashLink && location.pathname === '/' && location.hash === `#${item.to.split('#')[1]}`;

            if (isHashLink) {
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={closeMenu}
                    className={`nav-link ${isHashActive ? 'active' : ''}`}
                    style={{
                      fontSize: '0.92rem',
                      fontWeight: isHashActive ? 600 : 500,
                      color: isHashActive ? 'var(--primary-blue)' : 'var(--navy-slate)',
                      backgroundColor: isHashActive ? 'var(--primary-blue-light)' : 'transparent',
                      padding: '0.45rem 0.8rem',
                      borderRadius: '6px',
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            }

            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={closeMenu}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  style={({ isActive }) => ({
                    fontSize: '0.92rem',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? 'var(--primary-blue)' : 'var(--navy-slate)',
                    backgroundColor: isActive ? 'var(--primary-blue-light)' : 'transparent',
                    padding: '0.45rem 0.8rem',
                    borderRadius: '6px',
                  })}
                >
                  {item.label}
                </NavLink>
              </li>
            );
          })}
        </ul>

        {/* Support + Download CTA + Mobile Hamburger */}
        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => {
              closeMenu();
              setSupportModalOpen(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.38rem',
              padding: '0.5rem 0.85rem',
              fontSize: '0.84rem',
              fontWeight: 700,
              borderRadius: '6px',
              border: '1.5px solid #facc15',
              backgroundColor: '#fef9c3',
              color: '#854d0e',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
            title="Support development via MTN MoMo"
          >
            <i className="fa-solid fa-heart" style={{ color: '#dc2626' }} aria-hidden="true" />
            <span>Support</span>
          </button>

          <button
            type="button"
            className="btn btn-primary nav-cta-btn"
            onClick={() => {
              closeMenu();
              navigate('/register');
            }}
            style={{
              padding: '0.52rem 1rem',
              fontSize: '0.86rem',
              fontWeight: 600,
              borderRadius: '6px',
            }}
          >
            <Download size={15} />
            <span>Download</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            style={{
              display: 'none',
              width: '38px',
              height: '38px',
              background: mobileMenuOpen ? 'var(--primary-blue-light)' : '#f8fafc',
              border: `1px solid ${mobileMenuOpen ? 'var(--primary-blue-border)' : 'var(--border-light)'}`,
              color: mobileMenuOpen ? 'var(--primary-blue)' : 'var(--dark-navy)',
              cursor: 'pointer',
              padding: 0,
              borderRadius: '7px',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className="mobile-nav-drawer"
          style={{
            position: 'fixed',
            top: 'var(--header-height)',
            left: 0,
            width: '100%',
            height: 'calc(100vh - var(--header-height))',
            backgroundColor: '#ffffff',
            borderTop: '1px solid var(--border-light)',
            zIndex: 9999,
            padding: '1rem 1.1rem 2rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const isHashLink = item.to.includes('#');
            const isHashActive =
              isHashLink && location.pathname === '/' && location.hash === `#${item.to.split('#')[1]}`;

            if (isHashLink) {
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeMenu}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    minHeight: '46px',
                    padding: '0.65rem 0.9rem',
                    borderRadius: '8px',
                    fontSize: '0.98rem',
                    fontWeight: isHashActive ? 600 : 500,
                    color: isHashActive ? 'var(--primary-blue)' : 'var(--dark-navy)',
                    backgroundColor: isHashActive ? 'var(--primary-blue-light)' : 'transparent',
                    textDecoration: 'none',
                  }}
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeMenu}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  minHeight: '46px',
                  padding: '0.65rem 0.9rem',
                  borderRadius: '8px',
                  fontSize: '0.98rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--primary-blue)' : 'var(--dark-navy)',
                  backgroundColor: isActive ? 'var(--primary-blue-light)' : 'transparent',
                  textDecoration: 'none',
                })}
              >
                {item.label}
              </NavLink>
            );
          })}

          <div style={{ marginTop: '0.85rem', paddingTop: '0.95rem', borderTop: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={() => {
                closeMenu();
                setSupportModalOpen(true);
              }}
              style={{
                width: '100%',
                padding: '0.8rem 1rem',
                fontSize: '0.94rem',
                fontWeight: 700,
                borderRadius: '8px',
                border: '1.5px solid #facc15',
                backgroundColor: '#fef9c3',
                color: '#854d0e',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <i className="fa-solid fa-heart" style={{ color: '#dc2626' }} aria-hidden="true" />
              <span>Support Development (MTN MoMo)</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                closeMenu();
                navigate('/register');
              }}
              style={{ width: '100%', padding: '0.85rem 1rem', fontSize: '0.95rem' }}
            >
              <Download size={16} />
              <span>Register School &amp; Download</span>
            </button>
          </div>
        </div>
      )}

      <SupportFundModal open={supportModalOpen} onClose={() => setSupportModalOpen(false)} />
    </nav>
  );
}
