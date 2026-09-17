import React from 'react';
import { Calendar, Tag, ArrowRight } from 'lucide-react';
import SEO from '../../components/SEO';

export default function ReleaseNotes() {
  const changelogs = [
    {
      version: "v2.5.0",
      date: "August 8, 2026",
      title: "School Referral Rewards Program",
      type: "New Feature",
      changes: [
        "Introduced the Labour Edu Referral Program — schools and partners earn GHS 20 for every verified school they refer.",
        "Added instant referral tracking and rewards credit dashboard for school administrators.",
        "Refreshed payout and referral verification workflows for seamless bonus redemption."
      ]
    },
    {
      version: "v2.4.0",
      date: "August 1, 2026",
      title: "GES SBA Dossier Generator Engine Upgrade",
      type: "Major Update",
      changes: [
        "Re-engineered student report PDF compiler for 3x speed increase. High-volume PDF compilation compiles JHS classes under 10 seconds.",
        "Implemented standardized 2026 terminal report templates in accordance with updated GES directorate guidelines.",
        "Resolved layout wrapping bug in student grade dossier lists when marks exceeded double-digits."
      ]
    },
    {
      version: "v2.3.2",
      date: "July 12, 2026",
      title: "School Fee Accounting & Receipt History Upgrade",
      type: "Feature Release",
      changes: [
        "Upgraded school fee payment logging for accountants to issue and print instant receipts.",
        "Added termly fee balance summaries and student payment history views.",
        "Optimized record syncing between bursar entries and parent portals."
      ]
    },
    {
      version: "v2.2.0",
      date: "June 20, 2026",
      title: "Offline Sync Conflict Resolver Update",
      type: "Security & Performance",
      changes: [
        "Deployed tokenized lockups to resolve write conflicts when teachers update offline rosters concurrently.",
        "Upgraded local device database sandbox encryption with hardware-level AES-256 blocks.",
        "Reduced idle background sync execution load to increase low-end Android mobile battery life."
      ]
    }
  ];

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="changelog" />
      <div className="container" style={{ maxWidth: '800px' }}>
        
        {/* Header */}
        <div className="section-header" style={{ marginBottom: '4rem' }}>
          <span style={{
            fontSize: '0.85rem',
            color: 'var(--primary-blue)',
            fontWeight: '700',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '0.75rem'
          }}>Product Changelog</span>
          <h2>Release Notes</h2>
          <p>
            Stay updated on new features, security updates, GES continuous dossier templates, and platform speed improvements.
          </p>
        </div>

        {/* Release Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          {changelogs.map((log, index) => (
            <div key={index} className="card animate-slide-up" style={{ padding: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    background: 'var(--primary-blue-light)',
                    color: 'var(--primary-blue)',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    fontWeight: '700'
                  }}>{log.version}</span>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--dark-navy)' }}>{log.title}</h3>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <Calendar size={14} />
                  <span>{log.date}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', marginBottom: '1.25rem' }}>
                <Tag size={12} color="var(--primary-blue)" />
                <span style={{ fontWeight: '600', color: 'var(--primary-blue)', textTransform: 'uppercase' }}>{log.type}</span>
              </div>

              <ul style={{ paddingLeft: '1.25rem', margin: 0, color: 'var(--text-primary)', lineHeight: '1.7', fontSize: '0.925rem' }}>
                {log.changes.map((change, cIdx) => (
                  <li key={cIdx} style={{ marginBottom: '0.5rem' }}>{change}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
