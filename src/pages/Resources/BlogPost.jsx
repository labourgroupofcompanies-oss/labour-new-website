import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Calendar, Clock, Eye, User, Share2, Copy, Check, 
  ArrowLeft, ArrowRight, ExternalLink, ShieldCheck, 
  Sparkles, MessageCircle, BookOpen, AlertCircle, FileText,
  Tag as TagIcon, Award, HelpCircle
} from 'lucide-react';
import SEO from '../../components/SEO';
import BlogMarkdown from '../../components/BlogMarkdown';
import BlogCardThumbnail from '../../components/BlogCardThumbnail';
import { blogApi, isSupabaseConfigured } from '../../lib/supabase';
import { DEFAULT_BLOG_POSTS } from '../../data/defaultBlogPosts';
import { formatImageUrl } from '../../lib/formatImageUrl';

export default function BlogPost() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Fetch article by slug
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function loadPost() {
      let foundPost = null;
      let allPosts = [];
      let supabaseConnected = false;

      // 1. Try Supabase
      if (isSupabaseConfigured()) {
        try {
          const dbPosts = await blogApi.getAll();
          if (Array.isArray(dbPosts)) {
            supabaseConnected = true;
            allPosts = dbPosts.map(p => ({
              id: p.id,
              title: p.title,
              slug: p.slug || p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
              category: p.category || 'GES Directives & Policy',
              targetRole: p.target_role || p.targetRole || 'Headteachers & Teachers',
              featuredBadge: p.featured_badge || p.featuredBadge,
              readTime: p.read_time || p.readTime || '5 min read',
              summary: p.summary,
              content: p.content,
              author: p.author || 'Labour Edu Editorial Desk',
              date: p.date,
              coverImage: p.cover_image || p.coverImage,
              tags: Array.isArray(p.tags) ? p.tags : (p.tags ? p.tags.split(',').map(t => t.trim()) : []),
              officialSourceUrl: p.official_source_url || p.officialSourceUrl,
              viewsCount: p.views_count || p.viewsCount || 100,
              isPublished: p.is_published !== undefined ? p.is_published : true
            }));

            // Sync clean cache
            localStorage.setItem('labour_blog_posts', JSON.stringify(allPosts));
            foundPost = allPosts.find(p => p.slug === slug || String(p.id) === slug) || null;
          }
        } catch (err) {
          console.warn('Supabase fetch failed in BlogPost, using fallback data:', err);
        }
      }

      // 2. Fallback to localStorage or DEFAULT_BLOG_POSTS ONLY if Supabase could not be connected
      if (!supabaseConnected) {
        const savedPosts = localStorage.getItem('labour_blog_posts');
        if (savedPosts) {
          try {
            allPosts = JSON.parse(savedPosts);
            foundPost = allPosts.find(p => p.slug === slug || String(p.id) === slug) || null;
          } catch (e) {
            allPosts = DEFAULT_BLOG_POSTS;
            foundPost = allPosts.find(p => p.slug === slug || String(p.id) === slug) || null;
          }
        } else {
          allPosts = DEFAULT_BLOG_POSTS;
          foundPost = allPosts.find(p => p.slug === slug || String(p.id) === slug) || null;
        }
      }

      if (isMounted) {
        if (foundPost) {
          setPost(foundPost);

          // Find 3 related posts (same category, or other posts from current live list)
          const related = allPosts
            .filter(p => (p.slug !== foundPost.slug && p.id !== foundPost.id) && (p.category === foundPost.category || true))
            .slice(0, 3);
          setRelatedPosts(related);

          // Increment view count in Supabase asynchronously
          if (isSupabaseConfigured() && foundPost.id) {
            blogApi.incrementViews(foundPost.id, foundPost.viewsCount).catch(() => {});
          }
        } else {
          setPost(null);
          setRelatedPosts([]);
        }
        setLoading(false);
      }
    }

    loadPost();
    window.scrollTo(0, 0);

    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Show Toast
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Copy Link to Clipboard
  const handleCopyLink = () => {
    const currentUrl = window.location.href;
    navigator.clipboard.writeText(currentUrl).then(() => {
      setCopied(true);
      showToast('Article link copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    }).catch(() => {
      showToast('Failed to copy link. Please copy URL manually.');
    });
  };

  if (loading) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8rem 1rem' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '42px',
            height: '42px',
            border: '4px solid #E2E8F0',
            borderTopColor: '#2563EB',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1.25rem'
          }} />
          <h3 style={{ fontSize: '1.2rem', color: '#09090B', fontWeight: 600 }}>Loading Educational Directive...</h3>
          <p style={{ color: '#64748B', fontSize: '0.9rem' }}>Fetching real-time policy breakdown from Labour Edu...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div style={{ padding: '8rem 1rem 5rem', minHeight: '70vh' }}>
        <div className="container" style={{ maxWidth: '650px', textAlign: 'center' }}>
          <div className="card" style={{ padding: '3.5rem 2rem', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
            <AlertCircle size={48} color="#EF4444" style={{ margin: '0 auto 1.25rem' }} />
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#09090B', marginBottom: '0.75rem' }}>
              Article Not Found
            </h2>
            <p style={{ color: '#64748B', fontSize: '1rem', lineHeight: '1.6', marginBottom: '2rem' }}>
              The educational article or directive you requested could not be located. It may have been relocated or updated.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/blog" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <ArrowLeft size={16} /> Back to Blog &amp; Directives
              </Link>
              <Link to="/" className="btn btn-secondary">
                Return to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentArticleUrl = typeof window !== 'undefined' ? window.location.href : `https://labouredu.com/blog/${post.slug}`;
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(post.title)}%0A%0A${encodeURIComponent(currentArticleUrl)}`;

  // Role pill color styling
  const roleColor = '#2563EB';

  return (
    <div style={{ padding: '7.5rem 0 6rem 0', background: '#FAFAFA', minHeight: '100vh' }}>
      <SEO 
        pageKey="blog" 
        customTitle={`${post.title} | Labour Edu Blog & Directives`}
        customDesc={post.summary || "Educational insights, GES SBA directives, and continuous assessment reporting guides for Ghanaian basic schools."}
      />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div 
          className="animate-slide-down"
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            background: '#09090B',
            color: '#FFFFFF',
            padding: '0.85rem 1.4rem',
            borderRadius: '10px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            zIndex: 99999,
            fontSize: '0.9rem',
            fontWeight: 600
          }}
        >
          <Check size={18} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="container" style={{ maxWidth: '960px' }}>
        
        {/* 1. ARTICLE BREADCRUMBS & TOP NAV */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <nav aria-label="Breadcrumbs" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: '#64748B', flexWrap: 'wrap' }}>
            <Link to="/" style={{ color: '#64748B', textDecoration: 'none', transition: 'color 0.2s' }}>Home</Link>
            <span>/</span>
            <Link to="/blog" style={{ color: '#64748B', textDecoration: 'none', transition: 'color 0.2s' }}>Blog &amp; Directives</Link>
            <span>/</span>
            <span style={{ color: '#2563EB', fontWeight: 600 }}>{post.category}</span>
          </nav>

          <Link
            to="/blog"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#09090B',
              textDecoration: 'none',
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              padding: '6px 14px',
              borderRadius: '20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              transition: 'all 0.2s'
            }}
          >
            <ArrowLeft size={14} /> Back to Directory
          </Link>
        </div>

        {/* 2. ARTICLE HEADER CARD */}
        <header className="card blog-article-header-card" style={{ background: '#FFFFFF', borderRadius: '18px', padding: '2.5rem 2.5rem 2rem', marginBottom: '2rem', border: '1px solid #E2E8F0', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
          
          {/* Category, Badge, and Role Meta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            <span style={{ 
              background: 'rgba(37, 99, 235, 0.08)', 
              color: '#2563EB', 
              padding: '4px 12px', 
              borderRadius: '20px', 
              fontWeight: 700, 
              fontSize: '0.78rem',
              textTransform: 'uppercase',
              letterSpacing: '0.04em'
            }}>
              {post.category}
            </span>

            {post.featuredBadge && (
              <span style={{
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                color: '#FFFFFF',
                padding: '4px 12px',
                borderRadius: '20px',
                fontWeight: 700,
                fontSize: '0.75rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <Sparkles size={12} /> {post.featuredBadge}
              </span>
            )}

            {post.targetRole && (
              <span style={{
                background: '#F1F5F9',
                color: '#475569',
                padding: '4px 12px',
                borderRadius: '20px',
                fontWeight: 600,
                fontSize: '0.78rem'
              }}>
                🎯 Target: {post.targetRole}
              </span>
            )}
          </div>

          {/* Bold Article Headline */}
          <h1 style={{
            fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
            fontWeight: 800,
            color: '#09090B',
            lineHeight: 1.25,
            letterSpacing: '-0.025em',
            margin: '0 0 1.5rem 0',
            fontFamily: "'Outfit', sans-serif"
          }}>
            {post.title}
          </h1>

          {/* Author Badge & Publishing Metrics */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            flexWrap: 'wrap', 
            gap: '1.25rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid #F1F5F9'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #09090B 0%, #2563EB 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '1rem',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)'
              }}>
                <User size={22} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <strong style={{ fontSize: '0.95rem', color: '#09090B', fontWeight: 700 }}>
                    {post.author || 'Labour Edu Editorial Desk'}
                  </strong>
                  <ShieldCheck size={16} color="#10B981" title="Verified GES & School ERP Specialist" />
                </div>
                <span style={{ fontSize: '0.78rem', color: '#64748B', display: 'block', marginTop: '1px' }}>
                  Curriculum &amp; Educational Systems Architect
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.82rem', color: '#64748B', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Calendar size={14} color="#94A3B8" /> {post.date}
              </span>
              <span>•</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={14} color="#94A3B8" /> {post.readTime}
              </span>
              <span>•</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Eye size={14} color="#94A3B8" /> {post.viewsCount ? `${post.viewsCount.toLocaleString()} views` : '1.2k views'}
              </span>
            </div>
          </div>
        </header>

        {/* 3. COVER IMAGE (Optional or Fallback) */}
        {post.coverImage && (
          <div style={{ marginBottom: '2rem', borderRadius: '16px', overflow: 'hidden', maxHeight: '440px', boxShadow: '0 8px 30px rgba(0,0,0,0.06)', background: '#F8FAFC' }}>
            <img 
              src={formatImageUrl(post.coverImage)} 
              alt={post.title} 
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={(e) => {
                const driveMatch = (post.coverImage || '').match(/(?:\/d\/|id=|\/file\/d\/)([a-zA-Z0-9_-]+)/);
                if (driveMatch && !e.target.dataset.retried) {
                  e.target.dataset.retried = 'true';
                  e.target.src = `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1600`;
                } else {
                  e.target.style.display = 'none';
                }
              }}
            />
          </div>
        )}

        {/* 4. EXECUTIVE SUMMARY CALLOUT BOX */}
        {post.summary && (
          <div style={{
            background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
            borderLeft: '5px solid #2563EB',
            borderRadius: '0 16px 16px 0',
            padding: '1.4rem 1.6rem',
            marginBottom: '2.5rem',
            boxShadow: '0 4px 15px rgba(37, 99, 235, 0.06)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.6rem', color: '#1D4ED8', fontWeight: 800, fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <BookOpen size={18} />
              <span>Executive Policy Summary</span>
            </div>
            <p style={{
              margin: 0,
              fontSize: '1.05rem',
              lineHeight: '1.7',
              color: '#1E3A8A',
              fontWeight: 500
            }}>
              {post.summary}
            </p>
          </div>
        )}

        {/* 5. ARTICLE BODY (Rich Markdown & Tables) */}
        <article className="card blog-article-body-card" style={{ background: '#FFFFFF', borderRadius: '18px', padding: '2.5rem', marginBottom: '2.5rem', border: '1px solid #E2E8F0', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
          <BlogMarkdown content={post.content || post.summary} />
        </article>

        {/* 6. 🏛️ OFFICIAL DOCUMENT VERIFICATION & CITATION BOX */}
        <div className="blog-verification-box" style={{
          background: '#09090B',
          borderRadius: '16px',
          padding: '1.5rem 1.75rem',
          color: '#FFFFFF',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.25rem',
          boxShadow: '0 10px 30px rgba(9, 9, 11, 0.15)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', maxWidth: '600px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(245, 158, 11, 0.15)',
              color: '#F59E0B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#F59E0B', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '2px' }}>
                Verified Official Source Citation
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#F8FAFC', lineHeight: '1.4' }}>
                This directive breakdown is cross-referenced with Ghana Education Service (GES) &amp; WAEC regulatory gazettes.
              </div>
            </div>
          </div>

          <a
            href={post.officialSourceUrl || 'https://ges.gov.gh'}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            style={{
              background: '#2563EB',
              color: '#FFFFFF',
              border: 'none',
              padding: '0.7rem 1.4rem',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '0.85rem',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)'
            }}
          >
            <span>Verify Official Circular</span>
            <ExternalLink size={15} />
          </a>
        </div>

        {/* 7. 📲 1-CLICK WHATSAPP SHARE & COPY LINK BAR */}
        <div className="blog-share-bar" style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          padding: '1.25rem 1.75rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Share2 size={18} color="#2563EB" />
            <span style={{ fontWeight: 700, fontSize: '0.92rem', color: '#09090B' }}>
              Share this Directive with Others:
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                background: '#25D366',
                color: '#FFFFFF',
                padding: '0.65rem 1.35rem',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.88rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(37, 211, 102, 0.28)'
              }}
            >
              <MessageCircle size={17} /> Share on WhatsApp
            </a>

            <button
              type="button"
              onClick={handleCopyLink}
              style={{
                background: copied ? '#10B981' : '#F1F5F9',
                color: copied ? '#FFFFFF' : '#334155',
                border: '1px solid #CBD5E1',
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s'
              }}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? 'Copied!' : 'Copy Link'}</span>
            </button>
          </div>
        </div>

        {/* 8. TAGS BAR */}
        {post.tags && post.tags.length > 0 && (
          <div style={{ marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <TagIcon size={14} /> Topic Tags:
            </span>
            {post.tags.map((tag, tIdx) => {
              const cleanTag = tag.startsWith('#') ? tag : `#${tag}`;
              return (
                <Link
                  key={tIdx}
                  to={`/blog?tag=${encodeURIComponent(cleanTag)}`}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    color: '#2563EB',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    transition: 'all 0.2s'
                  }}
                >
                  {cleanTag}
                </Link>
              );
            })}
          </div>
        )}

        {/* 9. 🚀 HIGH-CONVERTING SCHOOL CONVERSION / LEAD CAPTURE CTA CARD */}
        <div className="blog-cta-card" style={{
          background: 'linear-gradient(135deg, #09090B 0%, #1E3A8A 100%)',
          borderRadius: '20px',
          padding: '2.75rem 2.5rem',
          color: '#FFFFFF',
          marginBottom: '4rem',
          boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ maxWidth: '660px', position: 'relative', zIndex: 2 }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(239, 68, 68, 0.2)',
              color: '#FCA5A5',
              padding: '4px 12px',
              borderRadius: '20px',
              fontWeight: 700,
              fontSize: '0.78rem',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              marginBottom: '1rem',
              border: '1px solid rgba(239, 68, 68, 0.3)'
            }}>
              <AlertCircle size={14} color="#EF4444" /> Stop Vacation-Week Broadsheet Panic
            </div>

            <h2 style={{
              fontSize: 'clamp(1.5rem, 3.5vw, 2.15rem)',
              fontWeight: 800,
              lineHeight: 1.25,
              color: '#FFFFFF',
              margin: '0 0 1rem 0',
              fontFamily: "'Outfit', sans-serif"
            }}>
              Tired of Sleepless Nights, Calculation Errors &amp; Vacation-Week Exam Chaos?
            </h2>

            <p style={{
              fontSize: '1.05rem',
              lineHeight: '1.65',
              color: 'rgba(255, 255, 255, 0.88)',
              margin: '0 0 1.75rem 0'
            }}>
              Let Labour Edu generate all your terminal report cards and broadsheets for you in minutes — 100% offline.
            </p>

            <div className="blog-cta-actions" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <a
                href="https://wa.me/233245660622?text=Hello%20Labour%20Edu!%20I%20am%20a%20Basic%20School%20Headteacher%2FProprietor.%20I%20want%20to%20eliminate%20end-of-term%20broadsheet%20calculation%20stress%20and%20automate%20our%20terminal%20report%20cards."
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: '#25D366',
                  color: '#FFFFFF',
                  padding: '0.85rem 1.65rem',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 15px rgba(37, 211, 102, 0.4)'
                }}
              >
                <MessageCircle size={18} /> Get Instant Relief for Your School
              </a>

              <Link
                to="/register"
                style={{
                  background: '#FFFFFF',
                  color: '#09090B',
                  padding: '0.85rem 1.5rem',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>Register Your School</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>

        {/* 10. RECOMMENDED ARTICLES */}
        {relatedPosts.length > 0 && (
          <section style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#09090B', margin: 0, fontFamily: "'Outfit', sans-serif" }}>
                Recommended Directives &amp; Guides
              </h3>
              <Link to="/blog" style={{ color: '#2563EB', fontWeight: 600, fontSize: '0.88rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                View All <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-3" style={{ gap: '1.5rem' }}>
              {relatedPosts.map(rel => (
                <article
                  key={rel.id}
                  className="card hover-lift"
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    overflow: 'hidden',
                    cursor: 'pointer'
                  }}
                  onClick={() => navigate(`/blog/${rel.slug || rel.id}`)}
                >
                  <div>
                    <BlogCardThumbnail post={rel} height="150px" variant="card" />

                    <div style={{ padding: '1.25rem 1.35rem 0.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#64748B', marginBottom: '0.65rem' }}>
                        <span style={{ color: '#2563EB', fontWeight: 700, textTransform: 'uppercase' }}>{rel.category}</span>
                        <span>{rel.readTime}</span>
                      </div>

                      <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#09090B', lineHeight: '1.4', marginBottom: '0.65rem' }}>
                        {rel.title}
                      </h4>

                      <p style={{ fontSize: '0.85rem', color: '#64748B', lineHeight: '1.6', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {rel.summary}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #F1F5F9', padding: '0.85rem 1.35rem', marginTop: '0.75rem', background: '#FAFAFA' }}>
                    <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>{rel.date}</span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2563EB', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      Read <ArrowRight size={12} />
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
