import React from 'react';
import { Link } from 'react-router-dom';
import { Download, MessageCircle } from 'lucide-react';
import SEO from '../components/SEO';

export default function About() {
  return (
    <div>
      <SEO pageKey="about" />

      <section className="section section-muted" style={{ paddingTop: '3.5rem', paddingBottom: '3rem' }}>
        <div className="container" style={{ maxWidth: '820px' }}>
          <span className="badge">About Labour Edu</span>
          <h1 style={{ marginBottom: '0.85rem' }}>
            Making terminal report card generation simple for schools in Ghana
          </h1>
          <p className="lead" style={{ marginBottom: 0 }}>
            Labour Edu is a dedicated report card generation platform created to save headteachers
            and teachers from the stress, late nights, and calculation errors of preparing terminal
            reports by hand.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: '820px' }}>
          <h2 style={{ fontSize: '1.5rem' }}>Why we built Labour Edu</h2>
          <p>
            Every term across Ghana, headteachers and subject teachers spend days manually summing
            continuous assessment scores, scaling exam marks, writing broadsheets, and copying
            results onto individual report cards. One arithmetic mistake on a class sheet can delay
            vacation day for an entire school.
          </p>
          <p>
            Many existing school software packages are either too complicated for everyday use or
            packed with features that basic schools do not need. We built Labour Edu to focus on one
            essential responsibility and do it reliably: helping schools set up their classes, let
            teachers enter scores from their own accounts, and print clean GES-compliant report cards
            on time.
          </p>

          <h2 style={{ fontSize: '1.5rem', marginTop: '2.25rem' }}>What guides our work</h2>
          <div className="grid grid-3" style={{ gap: '1.25rem', marginTop: '1rem', marginBottom: '2.25rem' }}>
            <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '1.25rem' }}>
              <h4 style={{ marginBottom: '0.4rem' }}>Simplicity First</h4>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Every screen is designed so any teacher or headteacher can learn it in a few minutes
                without needing an IT department.
              </p>
            </div>
            <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '1.25rem' }}>
              <h4 style={{ marginBottom: '0.4rem' }}>Accuracy &amp; Privacy</h4>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Automated SBA calculations eliminate manual errors, and we handle school records in
                line with Ghana&apos;s Data Protection Act, 2012 (Act 843).
              </p>
            </div>
            <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '1.25rem' }}>
              <h4 style={{ marginBottom: '0.4rem' }}>Real Human Support</h4>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Based in Oti Kadjebi, Ghana, our team assists schools directly on WhatsApp and
                through short step-by-step tutorials.
              </p>
            </div>
          </div>

          <h2 style={{ fontSize: '1.5rem' }}>Beyond report cards: Free educational resources</h2>
          <p>
            In addition to our report card software, this website publishes practical articles on GES
            School-Based Assessment (SBA) guidelines, BECE preparation, and free browser-based
            educational games that learners and teachers can use for classroom practice.
          </p>

          <div
            style={{
              marginTop: '2.5rem',
              padding: '1.75rem',
              borderRadius: '10px',
              backgroundColor: 'var(--bg-light)',
              border: '1px solid var(--border-light)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.15rem' }}>Want to try Labour Edu at your school?</h3>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Register your school to get the download link or reach us on WhatsApp.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary">
                <Download size={16} /> Register &amp; Download
              </Link>
              <a
                href="https://wa.me/233245660622"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <MessageCircle size={16} /> WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
