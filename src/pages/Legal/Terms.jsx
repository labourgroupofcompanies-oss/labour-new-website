import React from 'react';
import SEO from '../../components/SEO';

export default function TermsOfService() {
  return (
    <section className="section" style={{ paddingTop: '3.5rem', paddingBottom: '4.5rem' }}>
      <SEO pageKey="terms" />
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Terms of Service</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.92rem' }}>
          Last updated: December 7, 2026
        </p>

        <div style={{ border: '1px solid var(--border-light)', borderRadius: '10px', padding: '2rem', backgroundColor: '#ffffff', lineHeight: 1.75 }}>
          <h3>1. Acceptance of Terms</h3>
          <p>
            By accessing the Labour Edu website, registering a school account, or using our report card
            generation software, educational blog, or games, you agree to these Terms of Service. If
            you register on behalf of a school, you confirm that you are an authorized representative
            such as a Headteacher, Proprietor, or Academic Coordinator.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>2. Use of the Report Card System</h3>
          <p>
            Labour Edu provides software tools for setting up classes, subjects, teachers, and
            learners, recording assessment scores, and generating terminal report cards. School
            administrators are responsible for verifying the accuracy of entered scores and managing
            their staff login credentials securely.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>3. Website Content, Blog &amp; Educational Games</h3>
          <p>
            Articles published on our blog and our browser-based educational games are provided for
            general educational and informational purposes. While we take care to align our guides with
            current Ghana Education Service (GES) practices, schools should always verify official
            circulars directly with GES or their District Education Directorate.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>4. Advertising</h3>
          <p>
            To support the free educational resources and games on this website, we may display
            third-party advertisements through Google AdSense. Advertisements are clearly distinguished
            from editorial content, and Labour Edu is not responsible for the content of external
            advertiser websites.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>5. Referral &amp; Agent Program</h3>
          <p>
            Registered agents participating in the Labour Edu Referral Program through the official
            Agent Portal are eligible for a 50% commission on each referred school upon completion of
            that school&apos;s first verified paid subscription. Fraudulent, duplicate, or
            self-referred accounts are disqualified.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>6. Support &amp; Availability</h3>
          <p>
            We provide remote assistance via WhatsApp and online tutorials during standard working
            hours (Monday – Friday, 8:00 AM – 5:00 PM GMT). We strive to keep our website and services
            available at all times, though temporary maintenance interruptions may occasionally occur.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>7. Contact Information</h3>
          <p style={{ marginBottom: 0 }}>
            Questions about these terms may be sent to{' '}
            <a href="mailto:labourgroupofcompanies@gmail.com">labourgroupofcompanies@gmail.com</a> or
            via WhatsApp at +233 (0) 24 566 0622.
          </p>
        </div>
      </div>
    </section>
  );
}
