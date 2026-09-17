import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Users, Mail, ArrowRight } from 'lucide-react';
import SEO from '../../components/SEO';

export default function PrivateSchools() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="private" />
      <div className="container">
        
        {/* Hero Section */}
        <div style={{ maxWidth: '800px', marginBottom: '6rem' }} className="animate-slide-up">
          <span className="badge">Private Institutions</span>
          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '1.5rem', fontSize: '3rem' }}>
            Fee protection and operational clarity.
          </h1>
          <p className="lead" style={{ maxWidth: '600px' }}>
            Eliminate cash handling issues, automate parent invoicing, and provide a modern digital experience that reinforces your school's reputation.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '2.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/book-demo')}>Schedule Private Consultation</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/pricing')}>Explore Pricing <ArrowRight size={16} /></button>
          </div>
        </div>

        {/* Narrative & High Impact Columns */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', marginBottom: '6rem' }} className="solutions-split-row">
          <div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontWeight: 600 }}>Collect fees with absolute precision.</h3>
            <p style={{ lineHeight: '1.7', color: 'var(--text-muted)' }}>
              Automatically dispatch termly student invoices to parent mobile devices. Integrated wallets collect fee balances directly via MTN MoMo and Telecel Cash, settling funds into your official bank account without manual bookkeeping delay.
            </p>
          </div>
          <div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontWeight: 600 }}>Proprietor oversight across campuses.</h3>
            <p style={{ lineHeight: '1.7', color: 'var(--text-muted)' }}>
              Monitor transaction ledgers, attendance records, and student dossier compilation in real-time. Role-based permissions secure grades databases and ensure complete operational accountability.
            </p>
          </div>
        </div>

        {/* Features Configured */}
        <div className="card text-center" style={{ padding: '4rem 3rem', background: 'var(--white)' }}>
          <h3 style={{ marginBottom: '3rem', fontSize: '1.5rem', fontWeight: 600 }}>Integrated Modules</h3>
          <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '3rem' }} className="features-icon-flex">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '220px' }}>
              <CreditCard size={24} color="var(--accent-color)" style={{ marginBottom: '1.25rem' }} />
              <strong style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--dark-navy)' }}>School Wallet</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>MTN MoMo, Telecel Cash, and bank reconciliations.</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '220px' }}>
              <Mail size={24} color="var(--accent-color)" style={{ marginBottom: '1.25rem' }} />
              <strong style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--dark-navy)' }}>SMS & Invoice Broadcasts</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>Automatic fee statements and daily attendance notices.</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '220px' }}>
              <Users size={24} color="var(--accent-color)" style={{ marginBottom: '1.25rem' }} />
              <strong style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--dark-navy)' }}>Parent Portal</strong>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>Online terminal grade assessment tracking.</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
