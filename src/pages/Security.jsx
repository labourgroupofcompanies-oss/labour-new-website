import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Eye, Database, Server, RefreshCw, Key, ShieldCheck, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';

export default function Security() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="security" />
      <div className="container">
        
        {/* Top Header */}
        <div style={{ maxWidth: '800px', marginBottom: '5rem' }} className="animate-slide-up">
          <span style={{
            fontSize: '0.85rem',
            color: 'var(--primary-blue)',
            fontWeight: '700',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '1rem'
          }}>Security & Data Sovereignty</span>
          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '1.5rem', fontSize: '3rem' }}>
            Enterprise-Grade Protection for School Records
          </h1>
          <p className="lead">
            We build software that school owners, headteachers, and inspectors trust. Your student academic portfolios and financial balances are guarded with bank-level encryption.
          </p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/contact')}>Speak with Security Officers</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/privacy')}>Read Privacy Terms</button>
          </div>
        </div>

        {/* Multi-column Security Pillars */}
        <div className="grid grid-3 mb-12">
          
          {/* Card 1: Data protection compliance */}
          <div className="card">
            <div style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}><ShieldCheck size={32} /></div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Ghana DPA 2012 Compliance</h3>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>
              Fully audited and certified under the Ghana Data Protection Act 2012 (Act 843). 
              We enforce strict compliance regarding student record sovereignty, storage boundaries, and access logs.
            </p>
          </div>

          {/* Card 2: Role-based permissions */}
          <div className="card">
            <div style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}><Key size={32} /></div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Granular Access Control</h3>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>
              Protect records from unauthorized edits. Set strict roles for proprietors, headteachers, teachers, 
              and accountants, preventing staff from editing exam grades or wallet withdrawals without approval.
            </p>
          </div>

          {/* Card 3: Encrypted local state */}
          <div className="card">
            <div style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}><Lock size={32} /></div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Offline-First Sandbox</h3>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>
              Local storage databases used for offline sync operations are encrypted using hardware-level sandbox standards. 
              If a device is lost or stolen, your records are completely unreadable to third parties.
            </p>
          </div>

        </div>

        {/* Detailed security technical specs */}
        <div className="card mb-12" style={{ padding: '3rem' }}>
          <h3 style={{ marginBottom: '2.5rem', textAlign: 'center' }}>Infrastructure Security & Resiliency</h3>
          
          <div className="grid grid-2">
            
            {/* Spec 1: Backup */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ color: 'var(--primary-blue)', marginTop: '0.25rem' }}><Database size={24} /></div>
              <div>
                <strong style={{ fontSize: '1.05rem', display: 'block', marginBottom: '0.25rem' }}>Automated Point-in-Time Backups</strong>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  We execute hourly encrypted database backups synced across multiple secure physical server nodes. 
                  In the event of physical hardware failure, your school systems restore instantly without data gaps.
                </span>
              </div>
            </div>

            {/* Spec 2: Cloud Sync */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ color: 'var(--primary-blue)', marginTop: '0.25rem' }}><RefreshCw size={24} /></div>
              <div>
                <strong style={{ fontSize: '1.05rem', display: 'block', marginBottom: '0.25rem' }}>Secure Sync Handshake</strong>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  When data synchronizes between offline devices and cloud servers, it undergoes a secure tokenized handshake 
                  reconciling conflicting writes to prevent database corruption.
                </span>
              </div>
            </div>

            {/* Spec 3: SSL */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ color: 'var(--primary-blue)', marginTop: '0.25rem' }}><Server size={24} /></div>
              <div>
                <strong style={{ fontSize: '1.05rem', display: 'block', marginBottom: '0.25rem' }}>End-to-End Transit Security</strong>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  All network traffic is encrypted using TLS 1.3 protocol. No student records, parent contact entries, 
                  or accountant transactional details are ever sent in raw, unencrypted text format over the internet.
                </span>
              </div>
            </div>

            {/* Spec 4: Audits */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ color: 'var(--primary-blue)', marginTop: '0.25rem' }}><Eye size={24} /></div>
              <div>
                <strong style={{ fontSize: '1.05rem', display: 'block', marginBottom: '0.25rem' }}>Continuous System Audit Logs</strong>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Proprietors and headteachers can audit every modification on the platform. Review which teacher inputted 
                  a specific grade, what date fee invoices were generated, and who withdrew mobile money funds.
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Regulatory assurance card */}
        <div className="card text-center" style={{ borderColor: 'var(--primary-blue-border)', background: 'var(--primary-blue-light)', padding: '3rem 2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Have compliance or audit questions?</h3>
          <p style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
            We work closely with district educational inspectorates and public directors to verify institutional records compliance.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/contact')}>
            Request Compliance Report <ArrowRight size={16} />
          </button>
        </div>

      </div>
    </div>
  );
}
