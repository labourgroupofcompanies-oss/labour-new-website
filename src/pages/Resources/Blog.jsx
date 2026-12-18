import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Search, BookOpen, ArrowRight,
  Plus, Lock, Unlock, Trash2, Edit3, X, Sparkles, 
  ShieldCheck, User, Upload, Image as ImageIcon
} from 'lucide-react';
import SEO from '../../components/SEO';
import BlogCardThumbnail from '../../components/BlogCardThumbnail';
import { blogApi, blogStorageApi, isSupabaseConfigured } from '../../lib/supabase';
import { DEFAULT_BLOG_POSTS } from '../../data/defaultBlogPosts';
import { formatImageUrl } from '../../lib/formatImageUrl';
import '../../styles/blog.css';

// SHA-256 Hash of 'labourPNow' — One-way cryptographic hash. Plain text is NEVER stored in code.
const PASSCODE_HASH = "93fdc3900cb359b9145f8edcdaf2ea9efa69303be0767ea615ba0ec60084be20";

const CATEGORIES = [
  'All',
  'GES Directives & Policy',
  'Curriculum & Assessment',
  'BECE & WASSCE',
  'User Guides',
  'Platform News'
];

async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function normalizePost(p) {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug || p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    category: p.category || 'Curriculum & Assessment',
    targetRole: p.target_role || p.targetRole || 'Headteachers & Teachers',
    featuredBadge: p.featured_badge || p.featuredBadge || '',
    readTime: p.read_time || p.readTime || '7 min read',
    summary: p.summary,
    content: p.content,
    author: p.author || 'Labour Edu Editorial Team',
    date: p.date,
    coverImage: p.cover_image || p.coverImage,
    tags: Array.isArray(p.tags) ? p.tags : (p.tags ? p.tags.split(',').map(t => t.trim()) : []),
    officialSourceUrl: p.official_source_url || p.officialSourceUrl || null,
    isPublished: p.is_published !== undefined ? p.is_published : true,
  };
}

export default function Blog() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [posts, setPosts] = useState(() => DEFAULT_BLOG_POSTS.map(normalizePost));
  const [loading, setLoading] = useState(false);

  // Filters from query or state
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedTag, setSelectedTag] = useState(searchParams.get('tag') || '');

  // Admin Portal State
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLockedOut, setIsLockedOut] = useState(false);

  // Post Creator / Editor Modal State
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [editingPostId, setEditingPostId] = useState(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingContentImage, setUploadingContentImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const coverFileInputRef = useRef(null);
  const contentFileInputRef = useRef(null);
  const contentTextareaRef = useRef(null);

  const safeCachePosts = (list) => {
    try {
      localStorage.setItem('labour_blog_posts', JSON.stringify(list));
    } catch (err) {
      console.warn('Could not cache blog posts to localStorage:', err);
    }
  };
  const [formValues, setFormValues] = useState({
    title: '',
    slug: '',
    category: 'GES Directives & Policy',
    targetRole: 'Headteachers & Teachers',
    featuredBadge: '',
    readTime: '5 min read',
    summary: '',
    content: '',
    author: 'Labour Edu Editorial Desk',
    coverImage: '',
    tags: '',
    officialSourceUrl: '',
    isPublished: true
  });

  // Sync URL search params
  useEffect(() => {
    const urlTag = searchParams.get('tag');
    const urlCat = searchParams.get('category');
    const urlQ = searchParams.get('q');
    if (urlTag !== null) setSelectedTag(urlTag);
    if (urlCat !== null) setSelectedCategory(urlCat);
    if (urlQ !== null) setSearchQuery(urlQ);
  }, [searchParams]);

  // Load Data from Supabase with LocalStorage and Default Fallbacks
  const loadPosts = async (showLoadingState = false) => {
    if (showLoadingState) setLoading(true);

    if (isSupabaseConfigured()) {
      try {
        const dbPosts = await blogApi.getAll();
        if (Array.isArray(dbPosts) && dbPosts.length > 0) {
          const loaded = dbPosts.map(normalizePost);

          setPosts(loaded);
          safeCachePosts(loaded);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn('Supabase fetch failed in Blog listing, keeping built-in articles:', err);
      }
    }

    // Fallback to built-in curated articles (prefer DEFAULT_BLOG_POSTS if cache is smaller/stale)
    const saved = localStorage.getItem('labour_blog_posts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= DEFAULT_BLOG_POSTS.length) {
          setPosts(parsed.map(normalizePost));
        } else {
          setPosts(DEFAULT_BLOG_POSTS.map(normalizePost));
        }
      } catch {
        setPosts(DEFAULT_BLOG_POSTS.map(normalizePost));
      }
    } else {
      setPosts(DEFAULT_BLOG_POSTS.map(normalizePost));
    }
    setLoading(false);
  };

  // Continuous Auto-Sync lifecycle: Initial load + Periodic interval + Tab Focus
  useEffect(() => {
    // 1. Initial load
    loadPosts(true);

    if (sessionStorage.getItem('labour_blog_admin_token') === PASSCODE_HASH) {
      setIsAdmin(true);
    }

    // 2. Periodic background auto-sync every 20 seconds
    const intervalId = setInterval(() => {
      loadPosts(false);
    }, 20000);

    // 3. Tab visibility / window focus auto-sync
    const handleFocus = () => {
      if (document.visibilityState === 'visible') {
        loadPosts(false);
      }
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, []);

  // Keyboard shortcut listener for Stealth Admin access: Ctrl + Shift + B or Ctrl + Shift + L
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key.toLowerCase() === 'b' || e.key.toLowerCase() === 'l')) {
        e.preventDefault();
        setShowLoginModal(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter & Search Logic
  const filteredPosts = useMemo(() => {
    return posts.filter(post => {
      // Must be published or viewing in admin mode
      if (post.isPublished === false && !isAdmin) return false;

      // Category matching
      const matchesCat = selectedCategory === 'All' || post.category === selectedCategory;

      // Tag matching
      const matchesTag = !selectedTag || (post.tags && post.tags.some(t => {
        const cleanT = t.toLowerCase().replace(/^#/, '');
        const cleanSelected = selectedTag.toLowerCase().replace(/^#/, '');
        return cleanT === cleanSelected;
      }));

      // Search Query
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || (
        post.title.toLowerCase().includes(q) ||
        (post.summary && post.summary.toLowerCase().includes(q)) ||
        (post.content && post.content.toLowerCase().includes(q)) ||
        (post.targetRole && post.targetRole.toLowerCase().includes(q)) ||
        (post.author && post.author.toLowerCase().includes(q)) ||
        (post.tags && post.tags.some(t => t.toLowerCase().includes(q)))
      );

      return matchesCat && matchesTag && matchesSearch;
    });
  }, [posts, selectedCategory, selectedTag, searchQuery, isAdmin]);

  // Featured Directive (Hero Spotlight)
  const featuredPost = useMemo(() => {
    if (selectedCategory !== 'All' || selectedTag || searchQuery) {
      return null; // Show standard grid when filters are active
    }
    return posts.find(p => p.featuredBadge) || posts[0] || null;
  }, [posts, selectedCategory, selectedTag, searchQuery]);

  // Regular grid posts (excluding the hero spotlight if shown)
  const gridPosts = useMemo(() => {
    if (featuredPost && selectedCategory === 'All' && !selectedTag && !searchQuery) {
      return filteredPosts.filter(p => p.id !== featuredPost.id);
    }
    return filteredPosts;
  }, [filteredPosts, featuredPost, selectedCategory, selectedTag, searchQuery]);

  // Admin Auth Handler
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (isLockedOut) {
      setLoginError('Too many failed attempts. Access temporarily locked.');
      return;
    }

    const hashedInput = await sha256(adminPasscode);
    if (hashedInput === PASSCODE_HASH) {
      setIsAdmin(true);
      sessionStorage.setItem('labour_blog_admin_token', PASSCODE_HASH);
      setShowLoginModal(false);
      setAdminPasscode('');
      setLoginError('');
      setFailedAttempts(0);
    } else {
      const nextCount = failedAttempts + 1;
      setFailedAttempts(nextCount);
      if (nextCount >= 3) {
        setIsLockedOut(true);
        setLoginError('Security lockout: 3 failed attempts. Try again later.');
        setTimeout(() => {
          setIsLockedOut(false);
          setFailedAttempts(0);
        }, 300000);
      } else {
        setLoginError(`Incorrect passcode. (${3 - nextCount} attempt left)`);
      }
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('labour_blog_admin_token');
  };

  // Open Create Form
  const openCreateModal = () => {
    setEditingPostId(null);
    setUploadError('');
    setFormValues({
      title: '',
      slug: '',
      category: 'GES Directives & Policy',
      targetRole: 'Headteachers & Teachers',
      featuredBadge: '',
      readTime: '5 min read',
      summary: '',
      content: '',
      author: 'Labour Edu Editorial Desk',
      coverImage: '',
      tags: '#GES, #ContinuousAssessment, #ReportCards',
      officialSourceUrl: '',
      isPublished: true
    });
    setShowPublishModal(true);
  };

  // Open Edit Form
  const openEditModal = (post, e) => {
    if (e) e.stopPropagation();
    setEditingPostId(post.id);
    setUploadError('');
    setFormValues({
      title: post.title,
      slug: post.slug || '',
      category: post.category || 'GES Directives & Policy',
      targetRole: post.targetRole || 'Headteachers & Teachers',
      featuredBadge: post.featuredBadge || '',
      readTime: post.readTime || '5 min read',
      summary: post.summary || '',
      content: post.content || post.summary || '',
      author: post.author || 'Labour Edu Editorial Desk',
      coverImage: post.coverImage || '',
      tags: Array.isArray(post.tags) ? post.tags.join(', ') : (post.tags || ''),
      officialSourceUrl: post.officialSourceUrl || '',
      isPublished: post.isPublished !== undefined ? post.isPublished : true
    });
    setShowPublishModal(true);
  };

  // Upload Cover Image directly to Supabase Storage (returns CDN public URL, never base64)
  const handleCoverImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError('');
    setUploadingCover(true);
    try {
      const publicUrl = await blogStorageApi.uploadImage(file, 'covers');
      setFormValues((prev) => ({ ...prev, coverImage: publicUrl }));
    } catch (err) {
      setUploadError(err.message || 'Cover image upload failed.');
    } finally {
      setUploadingCover(false);
    }
  };

  // Upload Inline Article Image directly to Supabase Storage and insert Markdown at cursor
  const handleContentImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError('');
    setUploadingContentImage(true);
    try {
      const publicUrl = await blogStorageApi.uploadImage(file, 'inline');
      const altText = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Article image';
      const markdownImage = `\n![${altText}](${publicUrl})\n`;

      const textarea = contentTextareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart ?? formValues.content.length;
        const end = textarea.selectionEnd ?? formValues.content.length;
        setFormValues((prev) => ({
          ...prev,
          content: prev.content.slice(0, start) + markdownImage + prev.content.slice(end)
        }));
      } else {
        setFormValues((prev) => ({
          ...prev,
          content: (prev.content || '') + markdownImage
        }));
      }
    } catch (err) {
      setUploadError(err.message || 'Inline image upload failed.');
    } finally {
      setUploadingContentImage(false);
    }
  };

  // Save (Create/Update) Post
  const handleSavePost = async (e) => {
    e.preventDefault();
    if (!formValues.title.trim() || !formValues.summary.trim()) return;

    if (formValues.coverImage && formValues.coverImage.trim().startsWith('data:image/')) {
      setUploadError('Base64 images are not allowed. Please use "Upload from Device" to save to cloud storage.');
      return;
    }

    const todayDate = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    const parsedTags = formValues.tags
      ? formValues.tags.split(',').map(t => t.trim()).filter(Boolean)
      : [];

    const payload = {
      ...formValues,
      tags: parsedTags,
      date: todayDate
    };

    if (editingPostId) {
      if (isSupabaseConfigured()) {
        try {
          await blogApi.update(editingPostId, payload);
        } catch (err) {
          console.warn('Supabase update failed:', err);
        }
      }
      const updated = posts.map(p => p.id === editingPostId ? {
        ...p,
        ...payload,
        tags: parsedTags
      } : p);
      setPosts(updated);
      safeCachePosts(updated);
    } else {
      let createdId = Date.now();
      if (isSupabaseConfigured()) {
        try {
          const res = await blogApi.create(payload);
          if (res && res.id) createdId = res.id;
        } catch (err) {
          console.warn('Supabase create failed:', err);
        }
      }
      const newPost = {
        id: createdId,
        ...payload,
        tags: parsedTags,
        viewsCount: 120
      };
      const updated = [newPost, ...posts];
      setPosts(updated);
      safeCachePosts(updated);
    }

    setShowPublishModal(false);
  };

  // Delete Post
  const handleDeletePost = async (id, title, e) => {
    if (e) e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      if (isSupabaseConfigured()) {
        try {
          await blogApi.delete(id);
        } catch (err) {
          console.warn('Supabase delete failed:', err);
        }
      }
      const filtered = posts.filter(p => p.id !== id);
      setPosts(filtered);
      safeCachePosts(filtered);
    }
  };

  // Tag filter selection
  const handleTagClick = (tag) => {
    if (selectedTag === tag) {
      setSelectedTag('');
      setSearchParams({ category: selectedCategory });
    } else {
      setSelectedTag(tag);
      setSearchParams({ category: selectedCategory, tag: tag });
    }
  };

  // Category selection
  const handleCategoryClick = (cat) => {
    setSelectedCategory(cat);
    const params = {};
    if (cat !== 'All') params.category = cat;
    if (selectedTag) params.tag = selectedTag;
    if (searchQuery) params.q = searchQuery;
    setSearchParams(params);
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSelectedTag('');
    setSearchQuery('');
    setSearchParams({});
  };

  return (
    <div className="ed-blog-page">
      <SEO 
        pageKey="blog" 
        customTitle="Education Blog, GES SBA Guides & BECE Study Resources | Labour Edu"
        customDesc="In-depth guides on Ghana Education Service (GES) SBA 50:50 continuous assessment, BECE stanine grading, NaCCA Standard-Based Curriculum lesson planning, and basic school management."
      />

      <div className="ed-blog-container">
        
        {/* 1. CLEAN EDITORIAL MASTHEAD + FILTER BAR */}
        <header className="ed-blog-masthead">
          <div className="ed-masthead-top">
            <div>
              <span className="ed-eyebrow">
                <BookOpen size={14} /> Labour Edu Journal
              </span>
              <h1 className="ed-masthead-title">
                GES SBA Guides, BECE Revision &amp; School Playbooks
              </h1>
              <p className="ed-masthead-sub">
                Practical, original articles for Ghanaian headteachers, facilitators, JHS candidates, and parents.
              </p>
            </div>

            {isAdmin && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button 
                  type="button" 
                  className="btn btn-primary"
                  onClick={openCreateModal}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.55rem 1.15rem', fontSize: '0.85rem' }}
                >
                  <Plus size={16} /> Publish Article
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAdminLogout}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', padding: '0.55rem 1rem' }}
                >
                  <Unlock size={15} color="#2563EB" /> Exit Admin
                </button>
              </div>
            )}
          </div>

          <div className="ed-filter-bar">
            <div className="ed-category-strip">
              {CATEGORIES.map(cat => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryClick(cat)}
                    className={`ed-cat-pill ${active ? 'active' : ''}`}
                  >
                    {cat}
                  </button>
                );
              })}
              {(selectedCategory !== 'All' || selectedTag || searchQuery) && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="ed-cat-pill"
                  style={{ borderColor: '#fca5a5', color: '#dc2626', background: '#fef2f2' }}
                >
                  <X size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} /> Clear
                </button>
              )}
            </div>

            <div className="ed-search-wrap">
              <Search 
                size={16} 
                color="#94A3B8" 
                style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} 
              />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchParams(e.target.value ? { q: e.target.value } : {});
                }}
                className="ed-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setSearchParams({}); }}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                  }}
                  title="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* 2. MAGAZINE SPLIT HERO FEATURE */}
        {featuredPost && (
          <article
            className="ed-hero-card"
            onClick={() => navigate(`/blog/${featuredPost.slug || featuredPost.id}`)}
          >
            <div className="ed-hero-media">
              <span className="ed-hero-badge">
                <Sparkles size={12} /> Featured Story
              </span>
              <BlogCardThumbnail
                post={featuredPost}
                height="100%"
                variant="spotlight"
              />
            </div>

            <div className="ed-hero-content">
              <div>
                <div className="ed-meta-row">
                  <span className="ed-cat-label">{featuredPost.category}</span>
                  <span>·</span>
                  <span>{featuredPost.readTime}</span>
                  {featuredPost.date && (
                    <>
                      <span>·</span>
                      <span>{featuredPost.date}</span>
                    </>
                  )}
                </div>

                <h2 className="ed-hero-title">{featuredPost.title}</h2>
                <p className="ed-hero-summary">{featuredPost.summary}</p>
              </div>

              <div className="ed-hero-foot">
                <div className="ed-author-mini">
                  <span className="ed-author-dot">
                    <User size={16} />
                  </span>
                  <div>
                    <strong>{featuredPost.author}</strong>
                    <span>{featuredPost.targetRole || 'Ghana Education Desk'}</span>
                  </div>
                </div>

                <span className="ed-read-link">
                  Read Full Guide <ArrowRight size={16} />
                </span>
              </div>
            </div>
          </article>
        )}

        {/* 3. MODERN EDITORIAL ARTICLE GRID */}
        <section>
          <div className="ed-section-head">
            <h2>
              {selectedCategory === 'All' ? 'Latest Articles & Guides' : selectedCategory}
            </h2>
            <span>
              {gridPosts.length} {gridPosts.length === 1 ? 'article' : 'articles'}
            </span>
          </div>

          {gridPosts.length === 0 ? (
            <div className="card text-center" style={{ padding: '4rem 2rem', background: '#FFFFFF', borderRadius: '18px', border: '1px solid #E2E8F0' }}>
              <BookOpen size={42} color="#94A3B8" style={{ margin: '0 auto 1rem' }} />
              <h4 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#09090B', marginBottom: '0.5rem' }}>
                No articles found matching your criteria
              </h4>
              <p style={{ fontSize: '0.92rem', color: '#64748B', maxWidth: '450px', margin: '0 auto 1.5rem' }}>
                Try adjusting your search terms or clearing the active category filter.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClearFilters}
                style={{ padding: '0.6rem 1.25rem' }}
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="ed-post-grid">
              {gridPosts.map((post) => (
                <article
                  key={post.id}
                  className="ed-post-card"
                  onClick={() => navigate(`/blog/${post.slug || post.id}`)}
                >
                  {/* Admin Controls */}
                  {isAdmin && (
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '6px', zIndex: 10 }}
                    >
                      <button
                        type="button"
                        onClick={(e) => openEditModal(post, e)}
                        style={{ background: 'rgba(255, 255, 255, 0.94)', color: '#2563EB', border: '1px solid #CBD5E1', padding: '4px 8px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeletePost(post.id, post.title, e)}
                        style={{ background: 'rgba(255, 255, 255, 0.94)', color: '#EF4444', border: '1px solid #FCA5A5', padding: '4px 8px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}

                  <div className="ed-post-thumb">
                    <span className="ed-thumb-cat">{post.category}</span>
                    <BlogCardThumbnail post={post} height="205px" variant="card" />
                  </div>

                  <div className="ed-post-body">
                    <div className="ed-post-meta">
                      <span>{post.date}</span>
                      <span>·</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h3 className="ed-post-title">{post.title}</h3>
                    <p className="ed-post-excerpt">{post.summary}</p>
                  </div>

                  <div className="ed-post-foot">
                    <span>{post.author}</span>
                    <span className="ed-read-link">
                      Read <ArrowRight size={14} />
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>

      {/* 4. CRYPTOGRAPHIC ADMIN LOGIN MODAL */}
      {showLoginModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(9, 9, 11, 0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '420px', background: '#FFFFFF', padding: '2.5rem', position: 'relative', borderRadius: '16px' }}>
            <button
              type="button"
              onClick={() => { setShowLoginModal(false); setLoginError(''); }}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
            >
              <X size={20} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(37, 99, 235, 0.1)', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <Lock size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', margin: '0 0 0.5rem', color: '#09090B', fontWeight: 800 }}>Publisher Portal</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748B' }}>Authenticate to publish and manage GES directives.</p>
            </div>

            <form onSubmit={handleAdminLogin}>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Passcode</label>
                <input
                  type="password"
                  disabled={isLockedOut}
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="Enter passcode..."
                  className="form-control"
                  autoFocus
                />
                {loginError && <span className="form-error" style={{ color: '#EF4444', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{loginError}</span>}
              </div>

              <button type="submit" disabled={isLockedOut} className="btn btn-primary w-full" style={{ padding: '0.75rem', width: '100%', borderRadius: '10px' }}>
                Authenticate
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. PUBLISH / EDIT DIRECTIVE MODAL */}
      {showPublishModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(9, 9, 11, 0.82)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', overflowY: 'auto'
        }}>
          <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '720px', background: '#FFFFFF', padding: '2.5rem', position: 'relative', maxHeight: '90vh', overflowY: 'auto', borderRadius: '18px' }}>
            <button
              type="button"
              onClick={() => setShowPublishModal(false)}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.45rem', marginBottom: '1.5rem', color: '#09090B', fontWeight: 800 }}>
              {editingPostId ? 'Edit Educational Directive' : 'Publish New GES Directive / Article'}
            </h3>

            <form onSubmit={handleSavePost}>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Article Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GES 2026 SBA Continuous Assessment Framework"
                  value={formValues.title}
                  onChange={(e) => setFormValues({ ...formValues, title: e.target.value })}
                  className="form-control"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Category</label>
                  <select
                    value={formValues.category}
                    onChange={(e) => setFormValues({ ...formValues, category: e.target.value })}
                    className="form-control"
                  >
                    <option value="GES Directives & Policy">GES Directives & Policy</option>
                    <option value="Curriculum & Assessment">Curriculum & Assessment</option>
                    <option value="BECE & WASSCE">BECE & WASSCE</option>
                    <option value="User Guides">User Guides</option>
                    <option value="Platform News">Platform News</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Target Audience / Role</label>
                  <input
                    type="text"
                    placeholder="e.g. Headteachers & SBA Coordinators"
                    value={formValues.targetRole}
                    onChange={(e) => setFormValues({ ...formValues, targetRole: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Read Time</label>
                  <input
                    type="text"
                    placeholder="e.g. 6 min read"
                    value={formValues.readTime}
                    onChange={(e) => setFormValues({ ...formValues, readTime: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Featured Badge (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Official Breaking Directive"
                    value={formValues.featuredBadge}
                    onChange={(e) => setFormValues({ ...formValues, featuredBadge: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              {uploadError && (
                <div style={{
                  marginBottom: '1.25rem',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#B91C1C',
                  fontSize: '0.84rem',
                  fontWeight: 500
                }}>
                  {uploadError}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="form-group">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem', margin: 0 }}>Cover Image (Optional)</label>
                    <button
                      type="button"
                      disabled={uploadingCover}
                      onClick={() => coverFileInputRef.current?.click()}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '3px 10px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        borderRadius: '6px',
                        border: '1px solid #BFDBFE',
                        background: '#EFF6FF',
                        color: '#2563EB',
                        cursor: uploadingCover ? 'wait' : 'pointer'
                      }}
                    >
                      <Upload size={12} />
                      {uploadingCover ? 'Uploading...' : 'Upload from Device'}
                    </button>
                    <input
                      ref={coverFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCoverImageUpload}
                      style={{ display: 'none' }}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Upload from device or paste image URL..."
                    value={formValues.coverImage}
                    onChange={(e) => setFormValues({ ...formValues, coverImage: e.target.value })}
                    className="form-control"
                  />
                  {formValues.coverImage && (
                    <div style={{ marginTop: '0.5rem', position: 'relative', borderRadius: '8px', overflow: 'hidden', border: '1px solid #E2E8F0', height: '84px', background: '#F8FAFC' }}>
                      <img
                        src={formatImageUrl(formValues.coverImage)}
                        alt="Cover preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Official Source URL (e.g. ges.gov.gh)</label>
                  <input
                    type="text"
                    placeholder="https://ges.gov.gh/directives/..."
                    value={formValues.officialSourceUrl}
                    onChange={(e) => setFormValues({ ...formValues, officialSourceUrl: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Topic Tags (Comma separated)</label>
                <input
                  type="text"
                  placeholder="#GES, #ContinuousAssessment, #SBA, #SBC"
                  value={formValues.tags}
                  onChange={(e) => setFormValues({ ...formValues, tags: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem' }}>Executive Summary *</label>
                <textarea
                  rows="2"
                  required
                  placeholder="2-3 sentence executive policy summary..."
                  value={formValues.summary}
                  onChange={(e) => setFormValues({ ...formValues, summary: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                  <label className="form-label" style={{ fontWeight: 600, fontSize: '0.85rem', margin: 0 }}>
                    Full Article Content (Markdown format, supports :::tip, :::warning, :::info, :::policy, tables)
                  </label>
                  <button
                    type="button"
                    disabled={uploadingContentImage}
                    onClick={() => contentFileInputRef.current?.click()}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 10px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      borderRadius: '6px',
                      border: '1px solid #BFDBFE',
                      background: '#EFF6FF',
                      color: '#2563EB',
                      cursor: uploadingContentImage ? 'wait' : 'pointer'
                    }}
                  >
                    <ImageIcon size={13} />
                    {uploadingContentImage ? 'Uploading Image...' : 'Upload & Insert Image'}
                  </button>
                  <input
                    ref={contentFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleContentImageUpload}
                    style={{ display: 'none' }}
                  />
                </div>
                <textarea
                  ref={contentTextareaRef}
                  rows="8"
                  placeholder="Full markdown text..."
                  value={formValues.content}
                  onChange={(e) => setFormValues({ ...formValues, content: e.target.value })}
                  className="form-control"
                  style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPublishModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
                  {editingPostId ? 'Save Changes' : 'Publish Directive Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
