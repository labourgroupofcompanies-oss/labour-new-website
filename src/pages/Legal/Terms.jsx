import React from 'react';
import SEO from '../../components/SEO';

export default function TermsOfService() {
  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="terms" />
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 style={{ marginBottom: '1.5rem', fontSize: '2.5rem' }}>Terms of Service</h1>
        <p className="text-muted" style={{ marginBottom: '2rem' }}>Last updated: August 4, 2026</p>
        
        <div className="card animate-slide-up" style={{ padding: '2.5rem', lineHeight: '1.7' }}>
          <h3>1. Terms Acceptance</h3>
          <p>
            By registering a school account and accessing Labour Edu App Standard or Enterprise editions, 
            you represent that you are an authorized representative (Proprietor, Headteacher, or IT director) 
            of the educational institution and agree to bound by these terms.
          </p>

          <h3 style={{ marginTop: '2rem' }}>2. Account and Security Responsibility</h3>
          <p>
            School administrators are responsible for managing teacher and accountant permissions under 
            their portal shell. You must protect access tokens and passwords and immediately alert 
            Labour Edu App of any security breach.
          </p>

          <h3 style={{ marginTop: '2rem' }}>3. Financial and Wallet Operations</h3>
          <p>
            Labour Edu App facilitates digital billing, mobile money disbursements, and cash reconciliation. 
            All fee withdrawals are governed by our third-party banking settlement partnerships and bank 
            clearance hours in Ghana.
          </p>

          <h3 style={{ marginTop: '2rem' }}>4. Service Availability & Offline Guarantee</h3>
          <p>
            We strive to provide 99.9% cloud uptime. Our offline-first sync engine allows school registers and 
            academic entries to continue locally without internet connection; cloud updates occur instantly 
            upon establishing a stable DNS connection.
          </p>

          <h3 style={{ marginTop: '2rem' }}>5. Term Termination</h3>
          <p>
            Institutions may cancel their software subscription at any time with a 30-day notice. Upon cancellation, 
            school administrators will be provided with a complete SQL database export or CSV sheets containing 
            all historic student and grade dossiers.
          </p>
        </div>
      </div>
    </div>
  );
}
