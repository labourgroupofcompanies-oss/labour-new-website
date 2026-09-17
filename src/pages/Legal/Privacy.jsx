import React from 'react';
import SEO from '../../components/SEO';

export default function PrivacyPolicy() {
  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="privacy" />
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 style={{ marginBottom: '1.5rem', fontSize: '2.5rem' }}>Privacy Policy</h1>
        <p className="text-muted" style={{ marginBottom: '2rem' }}>Last updated: August 4, 2026</p>
        
        <div className="card animate-slide-up" style={{ padding: '2.5rem', lineHeight: '1.7' }}>
          <h3>1. Data Protection Commitment</h3>
          <p>
            At Labour Edu App, we treat student and institutional academic and financial records with strict confidentiality. 
            Our platform operations comply fully with the <strong>Ghana Data Protection Act, 2012 (Act 843)</strong>, 
            governed by the Data Protection Commission of Ghana.
          </p>

          <h3 style={{ marginTop: '2rem' }}>2. Information Collection and Scope</h3>
          <p>
            We process school registration data, pupil/student enrollment lists, attendance records, GES continuous 
            assessment grading tables, financial invoicing records, and payout transactions solely for providing SaaS 
            services to authorized school clients. We do not sell or share private records with third-party networks.
          </p>

          <h3 style={{ marginTop: '2rem' }}>3. Secure Storage and Infrastructure</h3>
          <p>
            All school data is securely backed up in encrypted cloud vaults with role-based access tokens. 
            Local sync states used for offline operations are stored with hardware-level sandbox encryptions 
            to prevent unauthorized device extractions.
          </p>

          <h3 style={{ marginTop: '2rem' }}>4. Parent and Student Rights</h3>
          <p>
            Parents and guardians retain the right to query, access, and request modifications to their ward's academic 
            and contact records through their registered headteacher portal or direct contact with the school administration.
          </p>

          <h3 style={{ marginTop: '2rem' }}>5. Contact Our Privacy Officer</h3>
          <p>
            For official audits or data inquiries under Act 843, contact our compliance team:
          </p>
          <div style={{ background: 'var(--bg-light)', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-light)', marginTop: '0.5rem' }}>
            <strong>Email:</strong> privacy@labouredu.com<br />
            <strong>Address:</strong> East Legon, Accra, Ghana
          </div>
        </div>
      </div>
    </div>
  );
}
