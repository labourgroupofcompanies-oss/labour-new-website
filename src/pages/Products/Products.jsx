import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, ArrowRight, CheckCircle, HelpCircle } from 'lucide-react';
import SEO from '../../components/SEO';

export default function ProductsOverview() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="products" />
      <div className="container">
        
        {/* Header */}
        <div className="section-header">
          <span style={{
            fontSize: '0.85rem',
            color: 'var(--primary-blue)',
            fontWeight: '700',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '0.75rem'
          }}>Operational Editions</span>
          <h2>One Software. Two Editions. Every School Covered.</h2>
          <p>
            Choose the specific software suite designed for your institutional layout. We align standard records automation with advanced accountant ledgers.
          </p>
        </div>

        {/* Product Comparison Blocks */}
        <div className="grid grid-2 mb-12">
          
          {/* Card 1: Standard Edition */}
          <div className="card flex-column" style={{ justifyContent: 'space-between' }}>
            <div>
              <span style={{
                fontSize: '0.75rem',
                color: 'var(--text-light)',
                fontWeight: '700',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                display: 'inline-block',
                marginBottom: '0.5rem'
              }}>Edition One</span>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>Labour Edu Standard</h3>
              <p style={{ fontSize: '0.925rem', lineHeight: '1.65', color: 'var(--text-muted)' }}>
                Best suited for small schools and headteachers who manage operations and student records without a dedicated accounting department. 
                Streamline enrollment registers, SBA grades records, and parent updates.
              </p>
              
              <ul style={{ listStyle: 'none', padding: 0, margin: '1.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
                <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><CheckCircle size={14} color="var(--primary-blue)" /> Unified Student Directories</li>
                <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><CheckCircle size={14} color="var(--primary-blue)" /> Automatic GES SBA dossier compiler</li>
                <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><CheckCircle size={14} color="var(--primary-blue)" /> Parent SMS invoice alerts</li>
              </ul>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={() => navigate('/products/standard')}>
                Explore Standard <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/book-demo')}>Book Demo</button>
            </div>
          </div>

          {/* Card 2: Enterprise Edition */}
          <div className="card flex-column" style={{ justifyContent: 'space-between' }}>
            <div>
              <span style={{
                fontSize: '0.75rem',
                color: 'var(--primary-blue)',
                fontWeight: '700',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                display: 'inline-block',
                marginBottom: '0.5rem'
              }}>Edition Two</span>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>Labour Edu Enterprise</h3>
              <p style={{ fontSize: '0.925rem', lineHeight: '1.65', color: 'var(--text-muted)' }}>
                Specially designed for larger schools with dedicated finance offices. 
                Supports granular staff permission structures, multiple accountant ledgers, multi-channel payment reconciliation dashboards, and GES audit logs.
              </p>
              
              <ul style={{ listStyle: 'none', padding: 0, margin: '1.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
                <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><CheckCircle size={14} color="var(--primary-blue)" /> All Standard features included</li>
                <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><CheckCircle size={14} color="var(--primary-blue)" /> Accountant ledger panels with permission locks</li>
                <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><CheckCircle size={14} color="var(--primary-blue)" /> Double-sign cashout verification protocols</li>
              </ul>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={() => navigate('/products/enterprise')}>
                Explore Enterprise <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/book-demo')}>Book Demo</button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
