import React, { useState } from 'react';
import { Search, HelpCircle } from 'lucide-react';
import SEO from '../../components/SEO';

export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState('');
  
  const articles = [
    {
      id: 1,
      category: "Getting Started",
      title: "How to register your school account",
      content: "To set up, navigate to Book Demo or Contact Us to get your school activation details. Once activated, enter your school credentials, set your academic terms, and configure your class and grade segments."
    },
    {
      id: 2,
      category: "Academics",
      title: "Importing student lists from CSV spreadsheets",
      content: "Ensure your student sheets contain fields: Name, Gender, Class, Guardian Phone, Guardian Email. Navigate to the student registry, click upload dataset, and map columns to the matching fields."
    },
    {
      id: 3,
      category: "Finances",
      title: "How to log school fee payments",
      content: "Navigate to the Accounting section and select a student. Enter the amount received, the date, and the payment method. The system will generate a receipt and update the student's fee balance automatically."
    },
    {
      id: 4,
      category: "Offline Sync",
      title: "How does offline grade entry work?",
      content: "When teachers enter grades without an internet connection, the data is saved directly on the device. Once the device connects to the internet, all records automatically sync to the cloud."
    },
    {
      id: 5,
      category: "Administration",
      title: "Setting role permissions for class teachers",
      content: "Headteachers can assign class ownership to specific teachers under the Settings section. Teachers are restricted to entering grades and attendance only for their assigned classes."
    }
  ];

  const filteredArticles = articles.filter(art => 
    art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    art.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    art.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="help" />
      <div className="container">
        
        {/* Header */}
        <div className="section-header" style={{ marginBottom: '3rem' }}>
          <span style={{
            fontSize: '0.85rem',
            color: 'var(--primary-blue)',
            fontWeight: '700',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '0.75rem'
          }}>Support Center</span>
          <h2>Help Center</h2>
          <p>
            Search support articles, user guides, and troubleshooting tips.
          </p>
        </div>

        {/* Search input bar */}
        <div className="search-container mb-12">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search help articles (e.g. report cards, fee payments, offline sync)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
            style={{ paddingLeft: '3.5rem' }}
          />
        </div>

        {/* Filtered Articles list */}
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
            {searchQuery ? `Search Results (${filteredArticles.length})` : "Popular Support Articles"}
          </h3>

          {filteredArticles.length === 0 ? (
            <div className="card text-center" style={{ padding: '3rem' }}>
              <HelpCircle size={36} color="var(--text-light)" style={{ marginBottom: '1rem' }} />
              <h4>No articles found matching "{searchQuery}"</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Try refining your search or tap the WhatsApp button to chat with us directly.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {filteredArticles.map((art) => (
                <div key={art.id} className="card animate-slide-up" style={{ padding: '1.50rem' }}>
                  <span style={{
                    fontSize: '0.75rem',
                    color: 'var(--primary-blue)',
                    fontWeight: '700',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    display: 'inline-block',
                    marginBottom: '0.5rem'
                  }}>{art.category}</span>
                  <h4 style={{ margin: '0 0 0.75rem', fontSize: '1.1rem', color: 'var(--dark-navy)' }}>{art.title}</h4>
                  <p style={{ fontSize: '0.925rem', lineHeight: '1.65', margin: 0, color: 'var(--text-primary)' }}>{art.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/233245660622?text=Hello!%20I%20need%20help%20with%20the%20Labour%20Edu%20App."
        target="_blank"
        rel="noopener noreferrer"
        title="Chat with us on WhatsApp"
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: '#25D366',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(37, 211, 102, 0.5)',
          zIndex: 9999,
          textDecoration: 'none',
          animation: 'whatsapp-pulse 2s infinite'
        }}
      >
        <svg width="30" height="30" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>

      {/* WhatsApp pulse animation */}
      <style>{`
        @keyframes whatsapp-pulse {
          0% { box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.5); }
          70% { box-shadow: 0 0 0 14px rgba(37, 211, 102, 0); }
          100% { box-shadow: 0 0 0 0 rgba(37, 211, 102, 0); }
        }
      `}</style>

    </div>
  );
}
