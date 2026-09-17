import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight } from 'lucide-react';
import SEO from '../../components/SEO';

export default function SHS() {
  return (
    <div style={{ padding: '8rem 0 5rem 0', minHeight: 'calc(100vh - 250px)', display: 'flex', alignItems: 'center' }}>
      <SEO pageKey="shs" />
      <div className="container text-center animate-slide-up" style={{ maxWidth: '600px' }}>
        
        <div style={{ display: 'inline-flex', color: 'var(--accent-color)', marginBottom: '2rem' }}>
          <Calendar size={32} />
        </div>
        
        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem', letterSpacing: '-0.03em' }}>SHS Boarding App</h1>
        <h2 style={{ fontSize: '1.2rem', color: 'var(--accent-color)', fontWeight: '500', marginBottom: '2rem' }}>
          Coming Soon
        </h2>
        
        <p style={{ margin: '0 auto 3rem', color: 'var(--text-muted)', lineHeight: '1.7', fontSize: '0.95rem' }}>
          We are co-designing our Senior High School Boarding and Continuous Assessment modules with leading secondary campuses in Ghana. Review tools for boarding log-ins, multi-accountant cashbooks, and terminal dossier compilations.
        </p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', alignItems: 'center' }}>
          <Link to="/contact" className="btn btn-primary">
            Join Waitlist <ArrowRight size={16} />
          </Link>
          <Link to="/" className="btn btn-secondary">
            Return Home
          </Link>
        </div>

      </div>
    </div>
  );
}
