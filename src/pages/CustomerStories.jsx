import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Quote, Sparkles, Building, Users, ArrowRight, Plus, Lock, Unlock, Trash2, X, Edit3 } from 'lucide-react';
import SEO from '../components/SEO';
import { customerStoriesApi, isSupabaseConfigured } from '../lib/supabase';

// SHA-256 Hash of 'labourPNow' — Admin access hash matching FAQ & Blog
const PASSCODE_HASH = "93fdc3900cb359b9145f8edcdaf2ea9efa69303be0767ea615ba0ec60084be20";

const DEFAULT_STORIES = [
  {
    id: 1,
    schoolName: "Accra Academic Academy",
    type: "private",
    size: "Large (1,200+ Students)",
    quote: "We previously struggled with manual fee tracking and paper books. Since deploying VINE, our accounting record audits and parent fee transparency have improved to 99.2% in under a term.",
    author: "Dr. Kojo Boateng",
    title: "School Proprietor",
    stats: { primary: "99.2%", label: "Accounting Audit Accuracy" }
  },
  {
    id: 2,
    schoolName: "Kumasi Preparatory School",
    type: "private",
    size: "Medium (450 Students)",
    quote: "Before AYAN, compiling terminal report cards required teachers staying up late for weeks. Now we print hard copies and send them to parents in a single afternoon.",
    author: "Mrs. Amma Mansah",
    title: "Headteacher",
    stats: { primary: "80h+", label: "Admin Time Saved" }
  },
  {
    id: 3,
    schoolName: "Central District Primary School",
    type: "public",
    size: "Large (850 Students)",
    quote: "Uptime is critical in the public sector. The Offline-First database allows our district teachers to record test scores and daily logs without internet. Uptime is flawless.",
    author: "Mr. Ekow Arthur",
    title: "District Director",
    stats: { primary: "0%", label: "Data Loss" }
  }
];

// Helper to normalize story objects from database (snake_case) or defaults
const normalizeStory = (item) => ({
  id: item.id,
  schoolName: item.school_name || item.schoolName || '',
  type: item.type || 'private',
  size: item.size || '',
  quote: item.quote || '',
  author: item.author || '',
  title: item.title || '',
  stats: {
    primary: item.stat_primary || (item.stats && item.stats.primary) || '',
    label: item.stat_label || (item.stats && item.stats.label) || ''
  }
});

// SHA-256 helper
async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export default function CustomerStories() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Admin state
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [loginError, setLoginError] = useState('');

  // Story Add/Edit Modal state
  const [showStoryModal, setShowStoryModal] = useState(false);
  const [editingStoryId, setEditingStoryId] = useState(null);
  const [storyForm, setStoryForm] = useState({
    schoolName: '',
    type: 'private',
    size: '',
    quote: '',
    author: '',
    title: '',
    statPrimary: '',
    statLabel: ''
  });

  // Fetch stories from Supabase DB or fallback
  useEffect(() => {
    async function loadStories() {
      setLoading(true);
      if (isSupabaseConfigured()) {
        try {
          const dbStories = await customerStoriesApi.getAll();
          if (dbStories && dbStories.length > 0) {
            const normalized = dbStories.map(normalizeStory);
            setStories(normalized);
            localStorage.setItem('labour_customer_stories', JSON.stringify(normalized));
            setLoading(false);
            return;
          }
        } catch (err) {
          console.warn('Supabase fetch failed, falling back to local storage:', err);
        }
      }

      // Fallback local storage or default data
      const saved = localStorage.getItem('labour_customer_stories');
      if (saved) {
        try {
          setStories(JSON.parse(saved));
        } catch (e) {
          setStories(DEFAULT_STORIES);
        }
      } else {
        setStories(DEFAULT_STORIES);
        localStorage.setItem('labour_customer_stories', JSON.stringify(DEFAULT_STORIES));
      }
      setLoading(false);
    }

    loadStories();

    if (sessionStorage.getItem('labour_blog_admin_token') === PASSCODE_HASH) {
      setIsAdmin(true);
    }
  }, []);

  // Keyboard shortcut listener for Stealth Admin access: Ctrl + Shift + S
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setShowLoginModal(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const saveStoriesToStorage = (updated) => {
    setStories(updated);
    localStorage.setItem('labour_customer_stories', JSON.stringify(updated));
  };

  // Admin login handler
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    const hashedInput = await sha256(adminPasscode);
    if (hashedInput === PASSCODE_HASH) {
      setIsAdmin(true);
      sessionStorage.setItem('labour_blog_admin_token', PASSCODE_HASH);
      setShowLoginModal(false);
      setAdminPasscode('');
      setLoginError('');
    } else {
      setLoginError('Incorrect passcode.');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('labour_blog_admin_token');
  };

  const openCreateModal = () => {
    setEditingStoryId(null);
    setStoryForm({
      schoolName: '',
      type: 'private',
      size: 'Medium (500+ Students)',
      quote: '',
      author: '',
      title: '',
      statPrimary: '95%',
      statLabel: 'Operational Efficiency'
    });
    setShowStoryModal(true);
  };

  const openEditModal = (story) => {
    setEditingStoryId(story.id);
    setStoryForm({
      schoolName: story.schoolName,
      type: story.type,
      size: story.size,
      quote: story.quote,
      author: story.author,
      title: story.title,
      statPrimary: story.stats.primary,
      statLabel: story.stats.label
    });
    setShowStoryModal(true);
  };

  const handleSaveStory = async (e) => {
    e.preventDefault();
    if (!storyForm.schoolName.trim() || !storyForm.quote.trim()) return;

    if (editingStoryId) {
      if (isSupabaseConfigured()) {
        try {
          await customerStoriesApi.update(editingStoryId, storyForm);
        } catch (err) {
          console.warn('Supabase update failed:', err);
        }
      }
      const updated = stories.map(item => item.id === editingStoryId ? {
        id: editingStoryId,
        schoolName: storyForm.schoolName,
        type: storyForm.type,
        size: storyForm.size,
        quote: storyForm.quote,
        author: storyForm.author,
        title: storyForm.title,
        stats: { primary: storyForm.statPrimary, label: storyForm.statLabel }
      } : item);
      saveStoriesToStorage(updated);
    } else {
      let newId = Date.now();
      if (isSupabaseConfigured()) {
        try {
          const created = await customerStoriesApi.create(storyForm);
          if (created && created.id) newId = created.id;
        } catch (err) {
          console.warn('Supabase create failed:', err);
        }
      }
      const newStory = {
        id: newId,
        schoolName: storyForm.schoolName,
        type: storyForm.type,
        size: storyForm.size,
        quote: storyForm.quote,
        author: storyForm.author,
        title: storyForm.title,
        stats: { primary: storyForm.statPrimary, label: storyForm.statLabel }
      };
      saveStoriesToStorage([...stories, newStory]);
    }

    setShowStoryModal(false);
  };

  const handleDeleteStory = async (target) => {
    if (window.confirm(`Delete story for "${target.schoolName}"?`)) {
      if (isSupabaseConfigured() && target.id) {
        try {
          await customerStoriesApi.delete(target.id);
        } catch (err) {
          console.warn('Supabase delete failed:', err);
        }
      }
      const filtered = stories.filter(item => item.id !== target.id);
      saveStoriesToStorage(filtered);
    }
  };

  const filteredStories = filter === 'all' 
    ? stories 
    : stories.filter(story => story.type === filter);

  return (
    <div style={{ padding: '8rem 0 5rem 0' }}>
      <SEO pageKey="stories" />
      <div className="container">
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2.5rem' }}>
          <div className="section-header" style={{ marginBottom: 0, textAlign: 'left', maxWidth: '650px' }}>
            <span style={{
              fontSize: '0.85rem',
              color: 'var(--primary-blue)',
              fontWeight: '700',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              display: 'inline-block',
              marginBottom: '0.75rem'
            }}>Proven Operational Outcomes</span>
            <h2
              onClick={() => setShowLoginModal(true)}
              title="Click or press Ctrl+Shift+S for Admin controls"
              style={{ cursor: 'pointer', userSelect: 'none' }}
            >
              Customer Success Stories
            </h2>
            <p>
              Read how schools across Ghana rely on Labour Edu App to maximize fee collection, save administrative hours, and secure records.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {isAdmin && (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={openCreateModal}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.65rem 1.25rem' }}
                >
                  <Plus size={18} /> Add Success Story
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAdminLogout}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
                >
                  <Unlock size={16} color="var(--primary-blue)" /> Exit Admin
                </button>
              </>
            )}
          </div>
        </div>

        {/* Filter buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '3rem' }}>
          {[
            { id: 'all', label: 'All Schools' },
            { id: 'private', label: 'Private Schools' },
            { id: 'public', label: 'Public & District Schools' }
          ].map(btn => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`btn ${filter === btn.id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Loading Indicator */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--primary-blue)' }}>
            <div className="spinner" style={{
              width: '36px', height: '36px', border: '4px solid var(--border-light)',
              borderTopColor: 'var(--primary-blue)', borderRadius: '50%', margin: '0 auto 1rem',
              animation: 'spin 1s linear infinite'
            }} />
            <p>Loading database records...</p>
          </div>
        ) : (
          /* Stories Grid */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '900px', margin: '0 auto 4rem' }}>
            {filteredStories.length === 0 ? (
              <div className="card text-center" style={{ padding: '3rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>No success stories found for this filter.</p>
              </div>
            ) : (
              filteredStories.map((story) => (
                <div key={story.id} className="card grid grid-2 animate-slide-up" style={{ padding: '2.5rem', alignItems: 'center', position: 'relative' }}>
                  
                  {/* Story Quote and Profile */}
                  <div>
                    <Quote size={32} color="var(--primary-blue)" style={{ opacity: 0.2, marginBottom: '1rem' }} />
                    <blockquote style={{ margin: '0 0 1.5rem 0', fontStyle: 'italic', fontSize: '1.05rem', lineHeight: '1.65', color: 'var(--text-primary)' }}>
                      "{story.quote}"
                    </blockquote>
                    
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.95rem' }}>{story.author}</strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{story.title} • {story.schoolName}</span>
                    </div>
                  </div>

                  {/* Stats card display */}
                  <div style={{
                    background: 'var(--bg-light)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-md)',
                    padding: '2rem',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    height: '100%',
                    maxHeight: '220px',
                    position: 'relative'
                  }}>
                    <div style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--primary-blue)', letterSpacing: '-0.02em', lineHeight: '1' }}>
                      {story.stats.primary}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontWeight: '500' }}>
                      {story.stats.label}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem', fontSize: '0.75rem', color: 'var(--text-light)' }}>
                      <Building size={14} />
                      <span>{story.size}</span>
                    </div>
                  </div>

                  {/* Admin controls badge */}
                  {isAdmin && (
                    <div style={{
                      position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem',
                      background: 'rgba(255, 255, 255, 0.95)', padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--border-light)'
                    }}>
                      <button
                        type="button"
                        onClick={() => openEditModal(story)}
                        style={{ background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStory(story)}
                        style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  )}

                </div>
              ))
            )}
          </div>
        )}

        {/* CTA */}
        <div className="card text-center" style={{ borderColor: 'var(--primary-blue-border)', background: 'var(--primary-blue-light)', padding: '3rem 2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Settle your administrative challenges today</h3>
          <p style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
            Book a personalized demonstration to map Labour Edu App to your school enrollment volume.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/book-demo')}>
            Book a Demo Consultation <ArrowRight size={16} />
          </button>
        </div>

      </div>

      {/* 1. ADMIN LOGIN MODAL */}
      {showLoginModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.75)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '420px', background: 'var(--white)', padding: '2.5rem', position: 'relative' }}>
            <button
              type="button"
              onClick={() => { setShowLoginModal(false); setLoginError(''); }}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={20} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary-blue-light)', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <Lock size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', margin: '0 0 0.5rem', color: 'var(--dark-navy)' }}>Stories Admin Passcode</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Enter passcode to unlock Success Story management.</p>
            </div>

            <form onSubmit={handleAdminLogin}>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Passcode</label>
                <input
                  type="password"
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="Enter passcode..."
                  className="form-control"
                  autoFocus
                />
                {loginError && <span className="form-error">{loginError}</span>}
              </div>

              <button type="submit" className="btn btn-primary w-full" style={{ padding: '0.75rem' }}>
                Authenticate
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. ADD / EDIT STORY MODAL */}
      {showStoryModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.75)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', overflowY: 'auto'
        }}>
          <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '650px', background: 'var(--white)', padding: '2.5rem', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowStoryModal(false)}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: 'var(--dark-navy)' }}>
              {editingStoryId ? 'Edit Success Story' : 'Add New Customer Story'}
            </h3>

            <form onSubmit={handleSaveStory}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">School Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Accra Academic Academy"
                    value={storyForm.schoolName}
                    onChange={(e) => setStoryForm({ ...storyForm, schoolName: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">School Type *</label>
                  <select
                    className="form-control"
                    value={storyForm.type}
                    onChange={(e) => setStoryForm({ ...storyForm, type: e.target.value })}
                  >
                    <option value="private">Private School</option>
                    <option value="public">Public &amp; District School</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Author / Representative *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Kojo Boateng"
                    value={storyForm.author}
                    onChange={(e) => setStoryForm({ ...storyForm, author: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Title / Role *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. School Proprietor / Headteacher"
                    value={storyForm.title}
                    onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">School Size / Enrolment</label>
                <input
                  type="text"
                  placeholder="e.g. Large (1,200+ Students)"
                  value={storyForm.size}
                  onChange={(e) => setStoryForm({ ...storyForm, size: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Quote / Testimonial *</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Enter story testimonial quote..."
                  value={storyForm.quote}
                  onChange={(e) => setStoryForm({ ...storyForm, quote: e.target.value })}
                  className="form-control"
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Key Metric / Stat (e.g., 99.2%, 80h+)</label>
                  <input
                    type="text"
                    placeholder="e.g. 99.2%"
                    value={storyForm.statPrimary}
                    onChange={(e) => setStoryForm({ ...storyForm, statPrimary: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Metric Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Accounting Audit Accuracy"
                    value={storyForm.statLabel}
                    onChange={(e) => setStoryForm({ ...storyForm, statLabel: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowStoryModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
                  {editingStoryId ? 'Update Story' : 'Publish Story'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
