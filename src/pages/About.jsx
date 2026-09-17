import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, Eye, ShieldCheck, Heart, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';

export default function About() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="about" />
      <div className="container">
        
        {/* Top Header */}
        <div style={{ maxWidth: '800px', marginBottom: '5rem' }} className="animate-slide-up">
          <span style={{
            fontSize: '0.85rem',
            color: 'var(--primary-blue)',
            fontWeight: '700',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '1rem'
          }}>Our Corporate Mission</span>
          <h1 style={{ letterSpacing: '-0.03em', marginBottom: '1.5rem', fontSize: '3rem' }}>
            We Design Software to Simplify School Operations
          </h1>
          <p className="lead">
            Labour Edu App is dedicated to building modern software infrastructure for schools, 
            empowering administrators in Ghana to operate efficiently, securely, and offline.
          </p>
        </div>

        {/* Mission / Vision / Values split grid */}
        <div className="grid grid-3 mb-12">
          
          {/* Mission */}
          <div className="card">
            <div style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}><Target size={32} /></div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Our Mission</h3>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>
              To eliminate administrative friction in Ghanaian schools by providing paperless, offline-resilient operational and academic grading software.
            </p>
          </div>

          {/* Vision */}
          <div className="card">
            <div style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}><Eye size={32} /></div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Our Vision</h3>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>
              A future where every educational institution in Ghana manages fees, transcripts, and records instantly from a single secure cloud interface.
            </p>
          </div>

          {/* Core Values */}
          <div className="card">
            <div style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}><ShieldCheck size={32} /></div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Trust & Protection</h3>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>
              We build with data sovereignty and DPA 2012 principles, ensuring student record histories remain fully protected, sandboxed, and secure.
            </p>
          </div>

        </div>

        {/* Story Section */}
        <div className="grid grid-2 mb-12 align-center">
          <div>
            <h2 style={{ letterSpacing: '-0.02em', marginBottom: '1rem' }}>Why Labour Edu Exists</h2>
            <p style={{ lineHeight: '1.75' }}>
              Educational management systems in Ghana have historically been either too simple (cartoon-like platforms) 
              or excessively complex (designed for Western corporate universities, requiring constant internet access). 
            </p>
            <p style={{ lineHeight: '1.75' }}>
              Labour Edu App was founded to solve this dilemma. We built a simple, reliable platform tailored specifically for Ghanaian 
              school operations: providing instant access to student information, continuous grade updates, and terminal report compilation, 
              all fully capable of running offline and compliant with local GES reporting structures.
            </p>
          </div>
          
          <div className="card" style={{ background: 'var(--bg-slate)', color: 'white', padding: '3rem' }}>
            <span style={{ color: 'var(--gold-accent)', fontSize: '0.8rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Built for the future</span>
            <h3 style={{ color: 'white', marginTop: '0.5rem', marginBottom: '1rem' }}>Designed to Scale</h3>
            <p style={{ color: 'var(--text-light)', fontSize: '0.95rem', lineHeight: '1.65', margin: 0 }}>
              Our name, 'Labour', signifies the diligent work of administrators, headteachers, and owners who carry the future of our nation. 
              We make their labor simple, secure, and modern.
            </p>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="card text-center" style={{ borderColor: 'var(--primary-blue-border)', background: 'var(--primary-blue-light)', padding: '3rem 2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Ready to modernize your school administration?</h3>
          <p style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
            Schedule a virtual presentation with our Labour Edu team to inspect both standard and enterprise editions.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/book-demo')}>
            Book a Consultation <ArrowRight size={16} />
          </button>
        </div>

      </div>
    </div>
  );
}
