import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';

export default function NotFound() {
  return (
    <div style={{ padding: '8rem 0', minHeight: 'calc(100vh - 350px)', display: 'flex', alignItems: 'center' }}>
      <SEO pageKey="notFound" />
      <div className="container text-center animate-slide-up">
        <div className="flex-center mb-4">
          <div style={{ background: 'var(--primary-blue-light)', padding: '1.5rem', borderRadius: '50%', color: 'var(--primary-blue)' }}>
            <ShieldAlert size={48} />
          </div>
        </div>
        <h1 style={{ fontSize: '4rem', fontWeight: 800, marginBottom: '1rem', letterSpacing: '-0.04em' }}>404</h1>
        <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem' }}>Page Not Found</h2>
        <p style={{ maxWidth: '500px', margin: '0 auto 2.5rem', color: 'var(--text-muted)' }}>
          The requested educational ledger page or dashboard link could not be located in our secure data centre database.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            Return to Dashboard <ArrowRight size={16} />
          </Link>
          <Link to="/contact" className="btn btn-secondary">
            Speak to Support
          </Link>
        </div>
      </div>
    </div>
  );
}
