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
import '../../styles/blog.css';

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

function findInitialPost(slug) {
  const builtIn = DEFAULT_BLOG_POSTS.map(normalizePost);
  return builtIn.find(p => p.slug === slug || String(p.id) === slug) || null;
}

function findInitialRelated(foundPost) {
  if (!foundPost) return [];
  const builtIn = DEFAULT_BLOG_POSTS.map(normalizePost);
  const sameCategory = builtIn.filter(p => p.slug !== foundPost.slug && p.category === foundPost.category);
  const others = builtIn.filter(p => p.slug !== foundPost.slug && p.category !== foundPost.category);
  return [...sameCategory, ...others].slice(0, 3);
}

export default function BlogPost() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const initialPost = findInitialPost(slug);
  const [post, setPost] = useState(initialPost);
  const [loading, setLoading] = useState(!initialPost);
  const [relatedPosts, setRelatedPosts] = useState(() => findInitialRelated(initialPost));
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setReadProgress(Math.min(100, Math.round((scrollTop / maxScroll) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  // Fetch article by slug (synchronous built-in first, live Supabase background sync)
  useEffect(() => {
    let isMounted = true;
    const localMatch = findInitialPost(slug);
    if (localMatch) {
      setPost(localMatch);
      setRelatedPosts(findInitialRelated(localMatch));
      setLoading(false);
    } else {
      setLoading(true);
    }

    async function loadPost() {
      let foundPost = localMatch;
      let allPosts = DEFAULT_BLOG_POSTS.map(normalizePost);

      // 1. Try Supabase for live / newly published articles
      if (isSupabaseConfigured()) {
        try {
          const dbPosts = await blogApi.getAll();
          if (Array.isArray(dbPosts) && dbPosts.length > 0) {
            allPosts = dbPosts.map(normalizePost);
            localStorage.setItem('labour_blog_posts', JSON.stringify(allPosts));
            const dbMatch = allPosts.find(p => p.slug === slug || String(p.id) === slug) || null;
            if (dbMatch) {
              foundPost = dbMatch;
            }
          }
        } catch (err) {
          console.warn('Supabase fetch failed in BlogPost, using built-in article:', err);
        }
      }

      if (isMounted) {
        if (foundPost) {
          setPost(foundPost);
          const sameCategory = allPosts.filter(p => p.slug !== foundPost.slug && p.category === foundPost.category);
          const others = allPosts.filter(p => p.slug !== foundPost.slug && p.category !== foundPost.category);
          setRelatedPosts([...sameCategory, ...others].slice(0, 3));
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

  const currentArticleUrl = typeof window !== 'undefined' ? window.location.href : `https://labouredu.app/blog/${post.slug}`;
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(post.title)}%0A%0A${encodeURIComponent(currentArticleUrl)}`;

  return (
    <div className="ed-article-page">
      {/* Live Reading Progress Bar */}
      <div className="ed-read-progress-track" aria-hidden="true">
        <div className="ed-read-progress-bar" style={{ width: `${readProgress}%` }} />
      </div>

      <SEO 
        pageKey="blog" 
        customTitle={`${post.title} | Labour Edu`}
        customDesc={post.summary || "Practical educational guides on GES SBA assessment, BECE preparation, and classroom teaching for Ghanaian basic schools."}
        article={{
          title: post.title,
          author: post.author || 'Labour Edu Editorial Team',
          image: post.coverImage,
          datePublished: post.date,
        }}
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

      {/* 1. OPEN EDITORIAL HEADER */}
      <div className="ed-article-shell">
        <div className="ed-article-topbar">
          <Link to="/blog" className="ed-back-link">
            <ArrowLeft size={15} /> All Articles
          </Link>
          <nav aria-label="Breadcrumbs" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#64748B' }}>
            <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <Link to="/blog" style={{ color: '#64748B', textDecoration: 'none' }}>Blog</Link>
            <span>/</span>
            <span style={{ color: '#2563EB', fontWeight: 600 }}>{post.category}</span>
          </nav>
        </div>

        <header>
          <div className="ed-article-kicker">
            <span className="ed-article-cat">{post.category}</span>
            {post.featuredBadge && (
              <span style={{
                background: '#fef3c7',
                color: '#92400e',
                padding: '0.26rem 0.7rem',
                borderRadius: '999px',
                fontWeight: 700,
                fontSize: '0.74rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <Sparkles size={12} /> {post.featuredBadge}
              </span>
            )}
          </div>

          <h1 className="ed-article-title">{post.title}</h1>
          {post.summary && <p className="ed-article-dek">{post.summary}</p>}

          <div className="ed-byline-bar">
            <div className="ed-author-mini">
              <span className="ed-author-dot" style={{ width: '40px', height: '40px' }}>
                <User size={18} />
              </span>
              <div>
                <strong>{post.author || 'Labour Edu Editorial Team'}</strong>
                <span>
                  {post.date} · {post.readTime}
                </span>
              </div>
            </div>

            <div className="ed-byline-actions">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ed-share-icon-btn whatsapp"
              >
                <MessageCircle size={14} /> WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="ed-share-icon-btn"
              >
                {copied ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy link'}</span>
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* 2. WIDE EDITORIAL COVER IMAGE */}
      {post.coverImage && (
        <div className="ed-article-wide">
          <figure className="ed-article-cover">
            <img 
              src={formatImageUrl(post.coverImage)} 
              alt={post.title}
              onError={(e) => {
                const driveMatch = (post.coverImage || '').match(/(?:\/d\/|id=|\/file\/d\/)([a-zA-Z0-9_-]+)/);
                if (driveMatch && !e.target.dataset.retried) {
                  e.target.dataset.retried = 'true';
                  e.target.src = `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1600`;
                } else {
                  e.target.parentElement.style.display = 'none';
                }
              }}
            />
          </figure>
        </div>
      )}

      {/* 3. CLEAN OPEN-CANVAS ARTICLE PROSE */}
      <div className="ed-article-shell">
        <article className="ed-prose">
          <BlogMarkdown content={post.content || post.summary} />
        </article>

        {/* Official Reference (if present) */}
        {post.officialSourceUrl && (
          <div style={{
            background: '#f8fafc',
            borderRadius: '14px',
            padding: '1.25rem 1.5rem',
            border: '1px solid #e2e8f0',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}>
            <div style={{ maxWidth: '520px' }}>
              <div style={{ fontSize: '0.74rem', color: '#2563EB', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '3px' }}>
                Official Reference
              </div>
              <div style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.5 }}>
                Always verify official circulars, exam dates, and policy updates directly on the relevant agency portal.
              </div>
            </div>

            <a
              href={post.officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{ padding: '0.55rem 1.1rem', borderRadius: '10px', fontWeight: 600, fontSize: '0.84rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <span>Visit Official Portal</span>
              <ExternalLink size={14} />
            </a>
          </div>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div style={{ paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {post.tags.map((tag, tIdx) => {
              const cleanTag = tag.startsWith('#') ? tag : `#${tag}`;
              return (
                <Link
                  key={tIdx}
                  to={`/blog?tag=${encodeURIComponent(cleanTag)}`}
                  className="ed-cat-pill"
                  style={{ textDecoration: 'none', fontSize: '0.78rem' }}
                >
                  {cleanTag}
                </Link>
              );
            })}
          </div>
        )}

        {/* Compact Bottom Share + Tools Strip */}
        <div style={{
          background: '#f8fafc',
          borderRadius: '16px',
          padding: '1.5rem',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}>
          <div>
            <strong style={{ display: 'block', fontSize: '1rem', color: '#0f172a', marginBottom: '0.2rem' }}>
              Try Free GES SBA &amp; BECE Tools
            </strong>
            <span style={{ fontSize: '0.86rem', color: '#475569' }}>
              Calculate 50:50 SBA scores, BECE aggregates, or open the free Learning Hub.
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link to="/tools" className="btn btn-primary" style={{ padding: '0.6rem 1.1rem', fontSize: '0.86rem' }}>
              SBA &amp; BECE Tools
            </Link>
            <Link to="/learn" className="btn btn-secondary" style={{ padding: '0.6rem 1.1rem', fontSize: '0.86rem' }}>
              Learning Hub
            </Link>
          </div>
        </div>
      </div>

      {/* 4. KEEP READING (RELATED ARTICLES BAND) */}
      {relatedPosts.length > 0 && (
        <section className="ed-related-section">
          <div className="ed-blog-container">
            <div className="ed-section-head">
              <h2>Keep Reading</h2>
              <Link to="/blog" className="ed-read-link" style={{ textDecoration: 'none' }}>
                All Articles <ArrowRight size={14} />
              </Link>
            </div>

            <div className="ed-post-grid">
              {relatedPosts.map(rel => (
                <article
                  key={rel.id}
                  className="ed-post-card"
                  onClick={() => navigate(`/blog/${rel.slug || rel.id}`)}
                >
                  <div className="ed-post-thumb">
                    <span className="ed-thumb-cat">{rel.category}</span>
                    <BlogCardThumbnail post={rel} height="175px" variant="card" />
                  </div>

                  <div className="ed-post-body">
                    <div className="ed-post-meta">
                      <span>{rel.date}</span>
                      <span>·</span>
                      <span>{rel.readTime}</span>
                    </div>
                    <h4 className="ed-post-title">{rel.title}</h4>
                    <p className="ed-post-excerpt">{rel.summary}</p>
                  </div>

                  <div className="ed-post-foot">
                    <span>{rel.author}</span>
                    <span className="ed-read-link">
                      Read <ArrowRight size={13} />
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
