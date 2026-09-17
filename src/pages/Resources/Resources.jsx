import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, FileText, BookOpen, Clock, Activity, ArrowRight } from 'lucide-react';
import SEO from '../../components/SEO';

export default function ResourcesDirectory() {
  const resourceCategories = [
    {
      id: 'help',
      title: "Help Center",
      description: "Search active support databases, student registration walkthroughs, and ledger troubleshooting tips.",
      icon: <HelpCircle size={32} />,
      link: "/resources/help"
    },
    {
      id: 'faq',
      title: "Frequently Asked Questions",
      description: "Immediate answers to queries regarding mobile money fees, offline synchronization, and regional security rules.",
      icon: <FileText size={32} />,
      link: "/resources/faq"
    },
    {
      id: 'blog',
      title: "Blog",
      description: "Expert advice on modernizing school management, digitizing GES continuous assessment dossier reports, and budget tips.",
      icon: <BookOpen size={32} />,
      link: "/resources/blog"
    },
    {
      id: 'documentation',
      title: "Platform Documentation",
      description: "Comprehensive technical setup guides for school proprietors, IT administrators, accountants, and teachers.",
      icon: <Activity size={32} />,
      link: "/resources/documentation"
    },
    {
      id: 'changelog',
      title: "Release Notes & Changelog",
      description: "Changelog detailing product updates, server performance increases, and latest GES report templates additions.",
      icon: <Clock size={32} />,
      link: "/resources/changelog"
    }
  ];

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="resources" />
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
          }}>Knowledge Hub Directory</span>
          <h2>Platform Resources</h2>
          <p>
            Explore technical documentations, setup guides, release updates, and our educational blog to maximize Labour Edu App.
          </p>
        </div>

        {/* Directory Grid */}
        <div className="grid grid-3 mb-12">
          {resourceCategories.map((cat) => (
            <div key={cat.id} className="card flex-column hover-lift" style={{ justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: 'var(--primary-blue)', marginBottom: '1.25rem' }}>{cat.icon}</div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>{cat.title}</h3>
                <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.6' }}>{cat.description}</p>
              </div>
              <Link to={cat.link} className="btn-link" style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                Open Directory <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>

        {/* Dynamic Help Card Banner */}
        <div className="card flex-align-center" style={{ gap: '2rem', flexWrap: 'wrap', padding: '2.5rem' }}>
          <div style={{ flex: '1', minWidth: '280px' }}>
            <h3 style={{ color: 'var(--dark-navy)', marginBottom: '0.5rem' }}>Need immediate support at your school?</h3>
            <p style={{ margin: 0, fontSize: '0.95rem' }}>
              Speak directly to our Accra-based technical team via email, WhatsApp chat, or direct hotline support.
            </p>
          </div>
          <Link to="/contact" className="btn btn-primary">
            Speak to Support Desk <ArrowRight size={16} />
          </Link>
        </div>

      </div>
    </div>
  );
}
