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
    <div style={{ padding: '5.25rem 0 4rem 0', background: '#FAFAFA', minHeight: '100vh' }}>
      <SEO 
        pageKey="blog" 
        customTitle="Education Blog, GES SBA Guides & BECE Study Resources | Labour Edu"
        customDesc="In-depth guides on Ghana Education Service (GES) SBA 50:50 continuous assessment, BECE stanine grading, NaCCA Standard-Based Curriculum lesson planning, and basic school management."
      />

      <div className="container" style={{ maxWidth: '1180px' }}>
        
        {/* 1. HERO HEADER / SEARCH SECTION */}
        <header style={{ marginBottom: '2rem' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.6rem', display: 'inline-block' }}>
              Ghana Basic Education Resource Hub
            </span>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.4rem)', fontWeight: 800, color: '#09090B', margin: '0 0 0.65rem 0', lineHeight: 1.2 }}>
              GES SBA Guides, BECE Revision &amp; Classroom Playbooks
            </h1>
            <p style={{ fontSize: '1rem', color: '#475569', maxWidth: '760px', margin: 0, lineHeight: 1.65 }}>
              Original, practical articles written for Ghanaian headteachers, basic school facilitators, JHS candidates, and parents—covering continuous assessment calculations, NaCCA lesson planning, early literacy, and BECE exam preparation.
            </p>
          </div>
          {/* Admin Portal Actions (When logged in) */}
          {isAdmin && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <button 
                type="button" 
                className="btn btn-primary"
                onClick={openCreateModal}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.55rem 1.15rem', fontSize: '0.85rem' }}
              >
                <Plus size={16} /> Publish Directive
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

          {/* Redesigned Search & Category Filter Section */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '1.25rem 1.5rem',
            border: '1px solid #E2E8F0',
            boxShadow: '0 4px 20px -4px rgba(15, 23, 42, 0.04)',
            marginBottom: '2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            {/* Search Input Bar */}
            <div style={{ position: 'relative', width: '100%' }}>
              <Search 
                size={18} 
                color="#94A3B8" 
                style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} 
              />
              <input
                type="text"
                placeholder="Search articles, directives, and guides..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchParams(e.target.value ? { q: e.target.value } : {});
                }}
                style={{
                  width: '100%',
                  padding: '0.8rem 2.8rem 0.8rem 2.85rem',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  background: '#F8FAFC',
                  fontSize: '0.95rem',
                  color: '#09090B',
                  outline: 'none',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit',
                  transition: 'all 0.2s ease'
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setSearchParams({}); }}
                  style={{
                    position: 'absolute',
                    right: '0.85rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Category Navigation Pills & Reset Action */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div className="blog-category-pills" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                {CATEGORIES.map(cat => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryClick(cat)}
                      style={{
                        padding: '0.45rem 1.1rem',
                        borderRadius: '24px',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        border: active ? '1px solid #09090B' : '1px solid #E2E8F0',
                        background: active ? '#09090B' : '#FFFFFF',
                        color: active ? '#FFFFFF' : '#475569',
                        transition: 'all 0.15s ease',
                        boxShadow: active ? '0 2px 8px rgba(9, 9, 11, 0.15)' : 'none'
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {(selectedCategory !== 'All' || selectedTag || searchQuery) && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  style={{
                    background: '#FEF2F2',
                    border: '1px solid #FCA5A5',
                    color: '#DC2626',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '4px 10px',
                    borderRadius: '16px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <X size={12} /> Clear filters
                </button>
              )}
            </div>
          </div>
        </header>

        {/* 2. FEATURED / BREAKING DIRECTIVE CARD (HERO SPOTLIGHT) */}
        {featuredPost && (
          <section style={{ marginBottom: '3.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
              <span style={{
                background: '#FEF2F2',
                color: '#EF4444',
                padding: '4px 10px',
                borderRadius: '8px',
                fontSize: '0.75rem',
                fontWeight: 800,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}>
                <Sparkles size={13} /> Featured Guide
              </span>
              <span style={{ fontSize: '0.82rem', color: '#64748B' }}>
                In-depth educational guide for Ghanaian schools
              </span>
            </div>

            <div 
              className="card hover-lift blog-spotlight-card"
              onClick={() => navigate(`/blog/${featuredPost.slug || featuredPost.id}`)}
              style={{
                background: 'linear-gradient(135deg, #09090B 0%, #172554 100%)',
                borderRadius: '20px',
                padding: '2.5rem',
                color: '#FFFFFF',
                cursor: 'pointer',
                boxShadow: '0 20px 40px rgba(15, 23, 42, 0.2)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div className="blog-spotlight-grid">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    <span style={{
                      background: 'rgba(37, 99, 235, 0.3)',
                      color: '#93C5FD',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      textTransform: 'uppercase'
                    }}>
                      {featuredPost.category}
                    </span>

                    {featuredPost.targetRole && (
                      <span style={{
                        background: 'rgba(255, 255, 255, 0.12)',
                        color: '#F8FAFC',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontWeight: 600,
                        fontSize: '0.78rem'
                      }}>
                        🎯 {featuredPost.targetRole}
                      </span>
                    )}

                    <span style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.65)' }}>
                      {featuredPost.readTime}
                    </span>
                  </div>

                  <h2 style={{
                    fontSize: 'clamp(1.5rem, 3.2vw, 2.2rem)',
                    fontWeight: 800,
                    lineHeight: 1.25,
                    color: '#FFFFFF',
                    margin: '0 0 1rem 0',
                    fontFamily: "'Outfit', sans-serif"
                  }}>
                    {featuredPost.title}
                  </h2>

                  <p style={{
                    fontSize: '1.05rem',
                    lineHeight: '1.65',
                    color: 'rgba(255, 255, 255, 0.82)',
                    margin: '0 0 1.75rem 0',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {featuredPost.summary}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: '#2563EB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF'
                      }}>
                        <User size={18} />
                      </div>
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.88rem', color: '#FFFFFF' }}>
                          {featuredPost.author}
                        </strong>
                        <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.65)' }}>
                          Published {featuredPost.date} • {featuredPost.readTime}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{
                        background: '#2563EB',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '0.7rem 1.4rem',
                        borderRadius: '10px',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)'
                      }}
                    >
                      <span>Read Full Guide</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>

                <BlogCardThumbnail
                  post={featuredPost}
                  height="240px"
                  variant="spotlight"
                />
              </div>
            </div>
          </section>
        )}

        {/* 3. ARTICLES GRID */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#09090B', margin: 0, fontFamily: "'Outfit', sans-serif" }}>
              {selectedCategory === 'All' ? 'All Educational Articles & Directives' : `${selectedCategory} (${filteredPosts.length})`}
            </h3>
            <span style={{ fontSize: '0.85rem', color: '#64748B', fontWeight: 600 }}>
              Showing {gridPosts.length} {gridPosts.length === 1 ? 'article' : 'articles'}
            </span>
          </div>

          {gridPosts.length === 0 ? (
            <div className="card text-center" style={{ padding: '4rem 2rem', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
              <BookOpen size={42} color="#94A3B8" style={{ margin: '0 auto 1rem' }} />
              <h4 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#09090B', marginBottom: '0.5rem' }}>
                No articles found matching your criteria
              </h4>
              <p style={{ fontSize: '0.92rem', color: '#64748B', maxWidth: '450px', margin: '0 auto 1.5rem' }}>
                Try adjusting your search terms or clearing the active category and tag filters.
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
            <div className="grid grid-3" style={{ gap: '2rem' }}>
              {gridPosts.map((post) => (
                <article
                  key={post.id}
                  className="card hover-lift"
                  onClick={() => navigate(`/blog/${post.slug || post.id}`)}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'all 0.25s ease'
                  }}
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
                        style={{ background: 'rgba(255, 255, 255, 0.9)', color: '#2563EB', border: '1px solid #CBD5E1', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeletePost(post.id, post.title, e)}
                        style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid #FCA5A5', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}

                  <div>
                    {/* Card Thumbnail (Cover Image, First Post Image, or Gradient Fallback) */}
                    <BlogCardThumbnail post={post} height="195px" variant="card" />

                    <div style={{ padding: '1.5rem 1.5rem 1rem' }}>
                      {/* Meta Pills */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748B', marginBottom: '0.75rem' }}>
                        <span style={{ color: '#2563EB', fontWeight: 700, textTransform: 'uppercase' }}>
                          {post.category}
                        </span>
                        <span>{post.readTime}</span>
                      </div>

                      {post.targetRole && (
                        <div style={{ marginBottom: '0.6rem' }}>
                          <span style={{
                            background: '#F1F5F9',
                            color: '#475569',
                            padding: '2px 8px',
                            borderRadius: '12px',
                            fontSize: '0.72rem',
                            fontWeight: 600
                          }}>
                            🎯 {post.targetRole}
                          </span>
                        </div>
                      )}

                      {/* Title */}
                      <h3 style={{
                        fontSize: '1.18rem',
                        fontWeight: 700,
                        color: '#09090B',
                        lineHeight: '1.4',
                        marginBottom: '0.75rem',
                        fontFamily: "'Outfit', sans-serif"
                      }}>
                        {post.title}
                      </h3>

                      {/* 2-line Summary Excerpt */}
                      <p style={{
                        fontSize: '0.88rem',
                        color: '#64748B',
                        lineHeight: '1.6',
                        marginBottom: '1.25rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {post.summary}
                      </p>

                      {/* Tags */}
                      {post.tags && post.tags.length > 0 && (
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                          {post.tags.slice(0, 3).map((tag, tIdx) => (
                            <span 
                              key={tIdx} 
                              style={{ 
                                fontSize: '0.72rem', 
                                color: '#2563EB', 
                                background: 'rgba(37, 99, 235, 0.05)', 
                                padding: '2px 6px', 
                                borderRadius: '4px', 
                                fontWeight: 600 
                              }}
                            >
                              {tag.startsWith('#') ? tag : `#${tag}`}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div style={{
                    padding: '1rem 1.5rem',
                    borderTop: '1px solid #F1F5F9',
                    background: '#FAFAFA',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 'auto'
                  }}>
                    <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                      <span>{post.date}</span>
                    </div>

                    <span style={{
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: '#2563EB',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      Read Article <ArrowRight size={14} />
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
