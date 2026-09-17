import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Database, FileText, Server, ChevronRight } from 'lucide-react';
import SEO from '../../components/SEO';

export default function PublicSchools() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="public" />
      <div className="container">
        
        {/* Hero Section */}
        <div style={{ maxWidth: '800px', marginBottom: '6rem' }} className="animate-slide-up">
          <span className="badge">Public Sector Education</span>
          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '1.5rem', fontSize: '3rem' }}>
            Offline resilience for public sector networks.
          </h1>
          <p className="lead" style={{ maxWidth: '600px' }}>
            Empower regional public schools with continuous assessment records that compile fully offline and synchronize securely to central directorates.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '2.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/book-demo')}>Request District Trial</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/contact')}>Speak to Public Sector Expert <ChevronRight size={16} /></button>
          </div>
        </div>

        {/* Core Pillars Grid */}
        <div className="grid grid-3 mb-12" style={{ gap: '3rem', marginBottom: '6rem' }}>
          
          <div>
            <div style={{ color: 'var(--accent-color)', marginBottom: '1.25rem' }}><Database size={24} /></div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', fontWeight: 600 }}>Offline-First Sync</h3>
            <p style={{ fontSize: '0.9rem', margin: 0, lineHeight: '1.6' }}>
              Teachers input student assessments and check rosters offline. Local database files are sandboxed and synchronize automatically when connections restore.
            </p>
          </div>

          <div>
            <div style={{ color: 'var(--accent-color)', marginBottom: '1.25rem' }}><FileText size={24} /></div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', fontWeight: 600 }}>GES Dossier Compiling</h3>
            <p style={{ fontSize: '0.9rem', margin: 0, lineHeight: '1.6' }}>
              Export termly reports matching the exact templates, raw score categories, and grading weight scales approved by the Ghana Education Service.
            </p>
          </div>

          <div>
            <div style={{ color: 'var(--accent-color)', marginBottom: '1.25rem' }}><Server size={24} /></div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', fontWeight: 600 }}>Central Archiving</h3>
            <p style={{ fontSize: '0.9rem', margin: 0, lineHeight: '1.6' }}>
              Consolidate school metrics under single dashboard layers. Review student enrollment trajectories and grading logs transparently.
            </p>
          </div>

        </div>

        {/* Regulatory note */}
        <div className="card" style={{ background: 'var(--white)', padding: '3rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '1.35rem', fontWeight: 600 }}>GES & MoE Regulatory Alignment</h3>
          <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.7', maxWidth: '800px' }}>
            Labour Edu App updates grading systems, SBA parameters, and ledger frameworks automatically when the Ministry of Education issues new policies, keeping district registries compliant.
          </p>
        </div>

      </div>
    </div>
  );
}
