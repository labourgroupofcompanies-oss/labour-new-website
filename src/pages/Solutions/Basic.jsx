import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, Award, ArrowRight } from 'lucide-react';
import SEO from '../../components/SEO';

export default function BasicSchools() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="basic" />
      <div className="container">
        
        {/* Hero Section */}
        <div style={{ maxWidth: '800px', marginBottom: '6rem' }} className="animate-slide-up">
          <span className="badge">Basic Education Suite</span>
          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '1.5rem', fontSize: '3rem' }}>
            A single registry from Kindergarten to JHS.
          </h1>
          <p className="lead" style={{ maxWidth: '600px' }}>
            Manage diverse grading requirements, custom terminal dossier layouts, and BECE prep tracking in one consolidated database.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '2.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/book-demo')}>Schedule Basic School Demo</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/features')}>Explore Feature Details <ArrowRight size={16} /></button>
          </div>
        </div>

        {/* Dynamic Curriculum Matrix section */}
        <div className="card mb-12" style={{ padding: '3.5rem', background: 'var(--white)', marginBottom: '5rem' }}>
          <h3 style={{ marginBottom: '3rem', textAlign: 'center', fontSize: '1.5rem', fontWeight: 600 }}>Curriculum & Grading Management</h3>
          
          <div className="grid grid-3" style={{ gap: '2.5rem' }}>
            
            {/* KG / Early Childhood */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.25rem' }}>
                <span style={{ color: 'var(--accent-color)' }}><Users size={20} /></span>
                <strong style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--dark-navy)' }}>Early Childhood (KG)</strong>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                Supports qualitative, checklist-based milestone tracking rather than numerical grades. Log child welfare parameters and attendance reports for parents.
              </p>
            </div>

            {/* Primary (Class 1-6) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.25rem' }}>
                <span style={{ color: 'var(--accent-color)' }}><BookOpen size={20} /></span>
                <strong style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--dark-navy)' }}>Primary (Class 1-6)</strong>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                Standardized terminal Continuous Assessments (Class test 30%, Exams 70%). Handles core foundation subjects approved by the national curriculum.
              </p>
            </div>

            {/* JHS (JHS 1 - JHS 3) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.25rem' }}>
                <span style={{ color: 'var(--accent-color)' }}><Award size={20} /></span>
                <strong style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--dark-navy)' }}>Junior High (JHS)</strong>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                Advanced assessment structures, raw mark conversions, and cumulative BECE grade simulators to prepare students for national examinations.
              </p>
            </div>

          </div>

        </div>

        {/* Benefits text blocks */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', marginBottom: '5rem' }}>
          <div>
            <h4 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', fontWeight: 600 }}>Ten-Year Student Lifecycle</h4>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0 }}>
              Registrations at Kindergarten persist through JHS 3 graduation. Review grade histories and payment timelines in a unified student file without duplicates or data losses.
            </p>
          </div>
          <div>
            <h4 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', fontWeight: 600 }}>Flexible Billing Accounts</h4>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0 }}>
              Reconcile different fee systems—such as daily early childhood feeding fees and standardized JHS exam prints—within a single billing structure.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
