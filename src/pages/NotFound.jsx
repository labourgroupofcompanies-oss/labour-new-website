import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

export default function NotFound() {
  return (
    <section className="section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
      <SEO pageKey="notFound" />
      <div className="container text-center" style={{ maxWidth: '520px' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '0.5rem' }}>404</h1>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>Page not found</h2>
        <p style={{ marginBottom: '1.75rem' }}>
          The page you are looking for may have been moved or removed. You can return to the home
          page or register your school below.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            Go to Home
          </Link>
          <Link to="/register" className="btn btn-secondary">
            Register &amp; Download
          </Link>
        </div>
      </div>
    </section>
  );
}
