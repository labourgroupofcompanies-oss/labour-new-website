import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../../components/SEO';

export default function Disclaimer() {
  return (
    <section className="section" style={{ paddingTop: '3.5rem', paddingBottom: '4.5rem' }}>
      <SEO pageKey="disclaimer" />
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Disclaimer</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.92rem' }}>
          Last updated: December 7, 2026
        </p>

        <div
          style={{
            border: '1px solid var(--border-light)',
            borderRadius: '10px',
            padding: '2rem',
            backgroundColor: '#ffffff',
            lineHeight: 1.75,
          }}
        >
          <h3>1. General Educational Information</h3>
          <p>
            All articles, study guides, assessment templates, and interactive learning games published
            on <strong>Labour Edu</strong> are provided in good faith for general educational and
            informational purposes only. While our editorial team strives to keep content accurate,
            practical, and aligned with Ghanaian basic school practices, we make no representation or
            warranty of any kind regarding completeness or absolute accuracy.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>2. Independent Platform (No Official Government Affiliation)</h3>
          <p>
            Labour Edu is an independent educational technology platform based in Ghana. We are{' '}
            <strong>not affiliated with, endorsed by, or officially connected to</strong> the Ghana
            Education Service (GES), the National Council for Curriculum and Assessment (NaCCA), or
            the West African Examinations Council (WAEC). Any references to GES School-Based
            Assessment (SBA), Standard-Based Curriculum (SBC), BECE, or WASSCE are for educational
            guidance only. Headteachers and educators should always verify official circulars directly
            with their District Education Directorate or official government portals.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>3. AI-Assisted Practice Questions</h3>
          <p>
            Our browser-based educational games (AI Quiz, Math, and Spelling) use automated and
            AI-assisted question generation to give learners fresh curriculum practice. Teachers and
            parents are encouraged to guide younger learners and review explanations together.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>4. Advertising &amp; Referral Disclosure</h3>
          <p>
            To keep our educational blog and student practice games free, this website may display
            third-party advertisements through <strong>Google AdSense</strong>. Sponsored ads are
            clearly labeled and separate from our editorial content. Labour Edu also operates a
            School Referral &amp; Agent Program where registered agents earn a commission for
            referring subscribing schools.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>5. External Links</h3>
          <p>
            Our website may contain links to external websites (such as official education portals or
            WhatsApp support). We do not control and are not responsible for the content, privacy
            practices, or availability of third-party websites.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>6. Contact Us</h3>
          <p style={{ marginBottom: 0 }}>
            If you have any questions about this Disclaimer, please{' '}
            <Link to="/contact" style={{ textDecoration: 'underline' }}>
              contact our team
            </Link>{' '}
            or email{' '}
            <a href="mailto:labourgroupofcompanies@gmail.com">labourgroupofcompanies@gmail.com</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
