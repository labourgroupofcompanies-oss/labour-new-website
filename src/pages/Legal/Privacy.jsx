import React from 'react';
import SEO from '../../components/SEO';

export default function PrivacyPolicy() {
  return (
    <section className="section" style={{ paddingTop: '3.5rem', paddingBottom: '4.5rem' }}>
      <SEO pageKey="privacy" />
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Privacy Policy</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.92rem' }}>
          Last updated: December 7, 2026
        </p>

        <div style={{ border: '1px solid var(--border-light)', borderRadius: '10px', padding: '2rem', backgroundColor: '#ffffff', lineHeight: 1.75 }}>
          <h3>1. Introduction</h3>
          <p>
            Labour Edu (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) respects the privacy of
            headteachers, teachers, parents, students, and visitors to our website. This Privacy Policy
            explains what information we collect, how we use it, how advertising cookies work on our
            website, and your rights under the <strong>Ghana Data Protection Act, 2012 (Act 843)</strong>.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>2. Information We Collect</h3>
          <p>
            When you register a school or contact us through our website forms, we collect the personal
            and institutional details you voluntarily provide, including your full name, role, phone
            number, email address, school name, region, and town. We use this information solely to
            create your school account, deliver download instructions, and provide WhatsApp or email
            onboarding support.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>3. Student &amp; Academic Records</h3>
          <p>
            Academic records entered into the Labour Edu report card system—such as learner names,
            continuous assessment scores, examination marks, and attendance—belong strictly to the
            registered school. We do not sell, rent, or trade student or school records to third parties.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>4. Cookies, Analytics &amp; Google AdSense Advertising</h3>
          <p>
            Our website uses cookies and similar technologies to remember basic preferences (such as
            game high scores and cookie notice dismissal), understand website traffic, and display
            relevant advertisements to help keep our educational blog and games free.
          </p>
          <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-muted)' }}>
            <li>
              Third-party vendors, including <strong>Google</strong>, use cookies (such as the Google
              advertising cookie) to serve ads based on a visitor&apos;s prior visits to this website or
              other websites.
            </li>
            <li>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to users
              based on their visits to this site and/or other sites on the Internet.
            </li>
            <li>
              Users may opt out of personalized advertising by visiting{' '}
              <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
                Google Ads Settings
              </a>{' '}
              or{' '}
              <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
                aboutads.info
              </a>.
            </li>
            <li>
              You may choose between &ldquo;Accept All&rdquo; and &ldquo;Essential Only&rdquo; in our
              cookie banner, or clear cookies at any time through your browser settings.
            </li>
          </ul>

          <h3 style={{ marginTop: '1.75rem' }}>5. Children&apos;s Privacy &amp; Student Games</h3>
          <p>
            Our free browser-based educational games (AI Quiz, Math, and Spelling) do not require
            children to create an account, submit an email address, or share sensitive personal
            information. Display nicknames, selected classes, and game scores are stored locally on
            the user&apos;s device. We do not knowingly collect personally identifiable information
            from children under 13 without parental or school authorization.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>6. Data Security</h3>
          <p>
            We apply reasonable technical and administrative safeguards to protect registration data
            and school records against unauthorized access, alteration, or loss.
          </p>

          <h3 style={{ marginTop: '1.75rem' }}>7. Your Rights &amp; Contact</h3>
          <p>
            You may request access to, correction of, or deletion of your personal contact details at
            any time. For any privacy questions or requests under Ghana&apos;s Data Protection Act,
            please contact us:
          </p>
          <div style={{ background: 'var(--bg-light)', padding: '1rem 1.25rem', borderRadius: '8px', border: '1px solid var(--border-light)', fontSize: '0.92rem' }}>
            <strong>Labour Edu</strong><br />
            <strong>Email:</strong> labourgroupofcompanies@gmail.com<br />
            <strong>Phone / WhatsApp:</strong> +233 (0) 24 566 0622<br />
            <strong>Location:</strong> Oti Kadjebi, Ghana
          </div>
        </div>
      </div>
    </section>
  );
}
