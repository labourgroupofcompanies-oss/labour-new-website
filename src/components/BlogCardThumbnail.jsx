import React, { useState, useEffect } from 'react';
import { formatImageUrl, getPostThumbnailUrl } from '../lib/formatImageUrl';

/**
 * Clean, responsive blog card thumbnail that automatically resolves
 * either the post's cover image or the first image embedded in the post content.
 * Includes Google Drive fallbacks, smooth hover zoom, and a branded gradient fallback.
 */
export default function BlogCardThumbnail({
  post,
  height = '200px',
  variant = 'card', // 'card' | 'spotlight' | 'compact'
  className = ''
}) {
  const rawUrl = getPostThumbnailUrl(post);
  const primaryUrl = formatImageUrl(rawUrl);

  const [currentSrc, setCurrentSrc] = useState(primaryUrl);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(!primaryUrl);

  useEffect(() => {
    setCurrentSrc(primaryUrl);
    setAttempt(0);
    setFailed(!primaryUrl);
  }, [primaryUrl]);

  const handleError = () => {
    const driveMatch = (rawUrl || '').match(/(?:\/d\/|id=|\/file\/d\/)([a-zA-Z0-9_-]+)/);
    if (driveMatch && driveMatch[1]) {
      if (attempt === 0) {
        setAttempt(1);
        setCurrentSrc(`https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1600`);
        return;
      }
      if (attempt === 1) {
        setAttempt(2);
        setCurrentSrc(`https://drive.google.com/uc?export=view&id=${driveMatch[1]}`);
        return;
      }
    }
    setFailed(true);
  };

  if (variant === 'spotlight') {
    if (failed || !currentSrc) return null;
    return (
      <div
        className={`blog-card-thumb-wrap ${className}`}
        style={{
          borderRadius: '14px',
          overflow: 'hidden',
          height,
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.35)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          background: '#0F172A',
          position: 'relative'
        }}
      >
        <img
          src={currentSrc}
          alt={post?.title || 'Featured directive'}
          loading="lazy"
          onError={handleError}
          className="blog-card-thumb-img"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            display: 'block'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(9,9,11,0) 55%, rgba(9,9,11,0.32) 100%)',
            pointerEvents: 'none'
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`blog-card-thumb-wrap ${className}`}
      style={{
        height,
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #09090B 0%, #1E3A8A 55%, #2563EB 100%)',
        display: 'flex',
        alignItems: 'flex-end',
        padding: failed || !currentSrc ? '1rem' : 0
      }}
    >
      {!failed && currentSrc ? (
        <>
          <img
            src={currentSrc}
            alt={post?.title || 'Blog article'}
            loading="lazy"
            onError={handleError}
            className="blog-card-thumb-img"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              display: 'block'
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(15,23,42,0.03) 0%, rgba(15,23,42,0) 50%, rgba(15,23,42,0.22) 100%)',
              pointerEvents: 'none'
            }}
          />
        </>
      ) : (
        <div
          style={{
            color: 'rgba(255,255,255,0.75)',
            fontSize: '0.75rem',
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase'
          }}
        >
          Labour Edu Directive
        </div>
      )}
    </div>
  );
}
