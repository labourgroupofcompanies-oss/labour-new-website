import React, { useState } from 'react';
import { 
  AlertTriangle, Info, ShieldCheck, 
  Lightbulb, ExternalLink, Image as ImageIcon,
  ZoomIn, X
} from 'lucide-react';
import { formatImageUrl } from '../lib/formatImageUrl';

/**
 * Editorial Blog Image Component with Google Drive fallback & Click-to-Zoom Lightbox
 */
export function BlogImage({ src, alt, caption, style }) {
  const primaryUrl = formatImageUrl(src);
  const [currentSrc, setCurrentSrc] = useState(primaryUrl);
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Extract file ID for Google Drive fallback attempts
  const driveMatch = (src || '').match(/(?:\/d\/|id=|\/file\/d\/)([a-zA-Z0-9_-]+)/);
  const fileId = driveMatch ? driveMatch[1] : null;

  const handleError = () => {
    if (fileId) {
      if (attempt === 0) {
        // First fallback: Google Drive high-res thumbnail endpoint
        setAttempt(1);
        setCurrentSrc(`https://drive.google.com/thumbnail?id=${fileId}&sz=w1600`);
        return;
      } else if (attempt === 1) {
        // Second fallback: Google Drive uc export view
        setAttempt(2);
        setCurrentSrc(`https://drive.google.com/uc?export=view&id=${fileId}`);
        return;
      }
    }
    setHasError(true);
  };

  if (hasError || !currentSrc) {
    return (
      <div 
        style={{
          margin: '2rem 0',
          padding: '1.25rem 1.5rem',
          background: '#F8FAFC',
          borderRadius: '14px',
          border: '1px dashed #CBD5E1',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: '#64748B',
          fontSize: '0.88rem'
        }}
      >
        <ImageIcon size={22} color="#94A3B8" />
        <span style={{ fontWeight: 500 }}>
          {alt || caption || 'Image attachment (Google Drive link)'}
        </span>
        {src && (
          <a 
            href={src} 
            target="_blank" 
            rel="noopener noreferrer" 
            style={{ color: '#2563EB', marginLeft: 'auto', textDecoration: 'underline', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            Open in Drive <ExternalLink size={13} />
          </a>
        )}
      </div>
    );
  }

  return (
    <>
      <figure 
        style={{ 
          margin: '2.5rem 0', 
          textAlign: 'center',
          ...style 
        }}
      >
        <div 
          onClick={() => setIsZoomed(true)}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          title="Click to view full image"
          style={{ 
            position: 'relative',
            borderRadius: '16px', 
            overflow: 'hidden', 
            boxShadow: isHovered 
              ? '0 16px 36px -6px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(0,0,0,0.04)' 
              : '0 8px 24px -4px rgba(15, 23, 42, 0.06), 0 2px 6px rgba(0,0,0,0.02)',
            border: '1px solid #E2E8F0', 
            background: '#F8FAFC',
            cursor: 'zoom-in',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: isHovered ? 'translateY(-2px)' : 'none'
          }}
        >
          <img
            src={currentSrc}
            alt={alt || caption || 'Educational directive visual reference'}
            onError={handleError}
            loading="lazy"
            style={{
              width: '100%',
              height: 'auto',
              maxHeight: '560px',
              objectFit: 'contain',
              display: 'block',
              margin: '0 auto',
              background: '#FFFFFF'
            }}
          />

          {/* Hover Zoom Badge */}
          <div 
            style={{
              position: 'absolute',
              bottom: '12px',
              right: '12px',
              background: 'rgba(9, 9, 11, 0.75)',
              backdropFilter: 'blur(6px)',
              color: '#FFFFFF',
              padding: '5px 10px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              opacity: isHovered ? 1 : 0,
              transform: isHovered ? 'translateY(0)' : 'translateY(4px)',
              transition: 'all 0.2s ease',
              pointerEvents: 'none'
            }}
          >
            <ZoomIn size={13} /> Click to expand
          </div>
        </div>

        {(caption || alt) && (
          <figcaption 
            style={{ 
              marginTop: '10px', 
              fontSize: '0.84rem', 
              color: '#64748B', 
              fontStyle: 'italic',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <ImageIcon size={13} color="#94A3B8" />
            <span>{caption || alt}</span>
          </figcaption>
        )}
      </figure>

      {/* Lightbox Modal (Click to Enlarge) */}
      {isZoomed && (
        <div 
          onClick={() => setIsZoomed(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(9, 9, 11, 0.88)',
            backdropFilter: 'blur(8px)',
            zIndex: 999999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            cursor: 'zoom-out',
            animation: 'fadeIn 0.2s ease'
          }}
        >
          <button
            type="button"
            onClick={() => setIsZoomed(false)}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              color: '#FFFFFF',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.2s'
            }}
          >
            <X size={22} />
          </button>

          <img 
            src={currentSrc} 
            alt={alt || 'Full screen preview'}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '92vw',
              maxHeight: '85vh',
              objectFit: 'contain',
              borderRadius: '12px',
              boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
              cursor: 'default'
            }}
          />

          {(caption || alt) && (
            <p 
              onClick={(e) => e.stopPropagation()}
              style={{
                color: 'rgba(255, 255, 255, 0.85)',
                fontSize: '0.92rem',
                marginTop: '1rem',
                textAlign: 'center',
                maxWidth: '700px',
                lineHeight: 1.5
              }}
            >
              {caption || alt}
            </p>
          )}
        </div>
      )}
    </>
  );
}

/**
 * Enhanced Inline Text Formatter
 * Handles **bold**, *italic`, `code`, ![img](url), [label](url), direct URLs, and phone links.
 */
export function formatInlineText(text) {
  if (!text) return null;

  // Split by inline markdown tokens: image, bold, italic, code, markdown link, direct url
  const tokenRegex = /(!\[[^\]]*\]\([^\s)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^\s)]+\)|https?:\/\/[^\s<]+|www\.[^\s<]+|wa\.me\/[^\s<]+)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    // 0. Inline image: ![Alt](URL)
    const imgMatch = part.match(/^!\[([^\]]*)\]\(([^\s)]+)\)$/);
    if (imgMatch) {
      const alt = imgMatch[1];
      const src = imgMatch[2];
      return <BlogImage key={index} src={src} alt={alt} />;
    }

    // 1. Bold: **text**
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return <strong key={index} style={{ fontWeight: 700, color: '#09090B' }}>{part.slice(2, -2)}</strong>;
    }

    // 2. Italic: *text*
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return <em key={index} style={{ fontStyle: 'italic' }}>{part.slice(1, -1)}</em>;
    }

    // 3. Inline code: `code`
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code 
          key={index}
          style={{
            background: '#F1F5F9',
            color: '#2563EB',
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '0.9em',
            fontFamily: 'monospace',
            fontWeight: 600
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // 4. Markdown link: [Title](URL)
    const mdMatch = part.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/);
    if (mdMatch) {
      const label = mdMatch[1];
      let href = mdMatch[2];
      if (!/^https?:\/\//i.test(href) && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
        href = href.startsWith('www.') ? `https://${href}` : `https://${href}`;
      }
      return (
        <a
          key={index}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: '#2563EB',
            textDecoration: 'underline',
            fontWeight: 600,
            wordBreak: 'break-word',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '3px'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {label} <ExternalLink size={12} style={{ display: 'inline' }} />
        </a>
      );
    }

    // 5. Direct URL: http://, https://, www., wa.me/
    if (/^(https?:\/\/|www\.|wa\.me\/)/i.test(part)) {
      let cleanUrl = part;
      let trailingPunct = '';
      const punctMatch = cleanUrl.match(/[.,;:)]+$/);
      if (punctMatch) {
        trailingPunct = punctMatch[0];
        cleanUrl = cleanUrl.slice(0, -trailingPunct.length);
      }

      let href = cleanUrl;
      if (/^www\./i.test(cleanUrl)) {
        href = `https://${cleanUrl}`;
      } else if (/^wa\.me\//i.test(cleanUrl)) {
        href = `https://${cleanUrl}`;
      }

      return (
        <React.Fragment key={index}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: '#2563EB',
              textDecoration: 'underline',
              fontWeight: 600,
              wordBreak: 'break-word'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {cleanUrl}
          </a>
          {trailingPunct}
        </React.Fragment>
      );
    }

    return part;
  });
}

/**
 * Render Markdown Tables
 */
function renderMarkdownTable(tableLines, key) {
  if (tableLines.length < 2) return null;

  const parseRow = (line) => {
    return line
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map(cell => cell.trim());
  };

  const headerCells = parseRow(tableLines[0]);
  const bodyRows = tableLines.slice(2).map(parseRow);

  return (
    <div key={key} style={{ overflowX: 'auto', margin: '1.75rem 0', borderRadius: '10px', border: '1px solid #E2E8F0', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.92rem', background: '#FFFFFF' }}>
        <thead>
          <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #CBD5E1' }}>
            {headerCells.map((th, i) => (
              <th key={i} style={{ padding: '0.85rem 1.1rem', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>
                {formatInlineText(th)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bodyRows.map((row, rIdx) => (
            <tr 
              key={rIdx} 
              style={{ 
                borderBottom: rIdx === bodyRows.length - 1 ? 'none' : '1px solid #F1F5F9',
                background: rIdx % 2 === 1 ? '#FAFAFA' : '#FFFFFF',
                transition: 'background 0.15s ease'
              }}
            >
              {row.map((td, cIdx) => (
                <td key={cIdx} style={{ padding: '0.8rem 1.1rem', color: '#334155', verticalAlign: 'middle' }}>
                  {formatInlineText(td)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Main BlogMarkdown component
 */
export default function BlogMarkdown({ content }) {
  if (!content) return null;

  // Split content into blocks by double newlines or block delimiter
  const lines = content.split('\n');
  const elements = [];
  let i = 0;
  let elementKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Alert Callout Blocks (:::tip, :::warning, :::info, :::policy)
    if (trimmed.startsWith(':::')) {
      const type = trimmed.slice(3).trim().toLowerCase(); // 'tip', 'warning', 'info', 'policy'
      const alertLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(':::')) {
        alertLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim().startsWith(':::')) {
        i++; // skip closing :::
      }

      let alertStyles = {
        bg: '#F0FDF4',
        border: '#10B981',
        text: '#065F46',
        title: '#047857',
        icon: <Lightbulb size={20} color="#10B981" />,
        label: 'Best Practice Tip'
      };

      if (type === 'warning') {
        alertStyles = {
          bg: '#FEF2F2',
          border: '#EF4444',
          text: '#991B1B',
          title: '#B91C1C',
          icon: <AlertTriangle size={20} color="#EF4444" />,
          label: 'Regulatory Notice / Warning'
        };
      } else if (type === 'info') {
        alertStyles = {
          bg: '#EFF6FF',
          border: '#2563EB',
          text: '#1E40AF',
          title: '#1D4ED8',
          icon: <Info size={20} color="#2563EB" />,
          label: 'Information & Context'
        };
      } else if (type === 'policy') {
        alertStyles = {
          bg: '#F8FAFC',
          border: '#F59E0B',
          text: '#1E293B',
          title: '#B45309',
          icon: <ShieldCheck size={20} color="#F59E0B" />,
          label: 'Official GES / WAEC Directive'
        };
      }

      elements.push(
        <div
          key={`alert-${elementKey++}`}
          style={{
            margin: '1.75rem 0',
            padding: '1.25rem 1.4rem',
            background: alertStyles.bg,
            borderLeft: `4px solid ${alertStyles.border}`,
            borderRadius: '0 12px 12px 0',
            boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem', fontWeight: 700, color: alertStyles.title, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {alertStyles.icon}
            <span>{alertStyles.label}</span>
          </div>
          <div style={{ color: alertStyles.text, fontSize: '1rem', lineHeight: '1.7', fontWeight: 450 }}>
            {alertLines.map((aLine, aIdx) => (
              <p key={aIdx} style={{ margin: aIdx > 0 ? '0.5rem 0 0' : 0 }}>
                {formatInlineText(aLine)}
              </p>
            ))}
          </div>
        </div>
      );
      continue;
    }

    // 2. Markdown Table Detection
    if (trimmed.startsWith('|') && lines[i + 1] && lines[i + 1].includes('|') && lines[i + 1].includes('-')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      elements.push(renderMarkdownTable(tableLines, `table-${elementKey++}`));
      continue;
    }

    // 3. Headings
    if (trimmed.startsWith('### ')) {
      elements.push(
        <h3
          key={`h3-${elementKey++}`}
          style={{
            fontSize: '1.35rem',
            fontWeight: 700,
            color: '#09090B',
            margin: '2rem 0 0.85rem',
            lineHeight: 1.35,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          {formatInlineText(trimmed.slice(4))}
        </h3>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      elements.push(
        <h2
          key={`h2-${elementKey++}`}
          style={{
            fontSize: '1.65rem',
            fontWeight: 800,
            color: '#09090B',
            margin: '2.5rem 0 1rem',
            lineHeight: 1.3,
            borderBottom: '1px solid #E2E8F0',
            paddingBottom: '0.5rem'
          }}
        >
          {formatInlineText(trimmed.slice(3))}
        </h2>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      elements.push(
        <h1
          key={`h1-${elementKey++}`}
          style={{
            fontSize: '2rem',
            fontWeight: 800,
            color: '#09090B',
            margin: '2.5rem 0 1rem',
            lineHeight: 1.25
          }}
        >
          {formatInlineText(trimmed.slice(2))}
        </h1>
      );
      i++;
      continue;
    }

    // 4. Blockquotes (> ...)
    if (trimmed.startsWith('> ')) {
      const bqLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        bqLines.push(lines[i].trim().slice(1).trim());
        i++;
      }
      elements.push(
        <blockquote
          key={`bq-${elementKey++}`}
          style={{
            borderLeft: '4px solid #2563EB',
            background: '#F8FAFC',
            padding: '1rem 1.25rem',
            margin: '1.5rem 0',
            borderRadius: '0 8px 8px 0',
            fontStyle: 'italic',
            color: '#334155',
            fontSize: '1.05rem',
            lineHeight: 1.7
          }}
        >
          {bqLines.map((bql, bqi) => (
            <p key={bqi} style={{ margin: bqi > 0 ? '0.5rem 0 0' : 0 }}>
              {formatInlineText(bql)}
            </p>
          ))}
        </blockquote>
      );
      continue;
    }

    // 5. Ordered Lists (Numbered Step Badges)
    if (/^\d+\.\s/.test(trimmed)) {
      const listItems = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        const itemMatch = lines[i].trim().match(/^(\d+)\.\s+(.*)$/);
        if (itemMatch) {
          listItems.push({ number: itemMatch[1], text: itemMatch[2] });
        }
        i++;
      }
      elements.push(
        <div key={`ol-${elementKey++}`} style={{ margin: '1.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {listItems.map((item, oIdx) => (
            <div key={oIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <span
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  background: '#2563EB',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  flexShrink: 0,
                  marginTop: '2px'
                }}
              >
                {item.number}
              </span>
              <div style={{ fontSize: '1.05rem', lineHeight: '1.75', color: '#334155', flex: 1 }}>
                {formatInlineText(item.text)}
              </div>
            </div>
          ))}
        </div>
      );
      continue;
    }

    // 6. Unordered Lists (- or *)
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const listItems = [];
      while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
        listItems.push(lines[i].trim().slice(2).trim());
        i++;
      }
      elements.push(
        <ul key={`ul-${elementKey++}`} style={{ margin: '1.25rem 0 1.5rem 1.25rem', paddingLeft: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {listItems.map((li, lIdx) => (
            <li key={lIdx} style={{ fontSize: '1.05rem', lineHeight: '1.75', color: '#334155' }}>
              {formatInlineText(li)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // 7. Standalone Block Image: ![Alt](URL "Caption")
    const blockImgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^\s)"']+)(?:\s+["']([^"']+)["'])?\)$/);
    if (blockImgMatch) {
      const alt = blockImgMatch[1];
      const src = blockImgMatch[2];
      const caption = blockImgMatch[3] || alt;
      elements.push(
        <BlogImage
          key={`img-block-${elementKey++}`}
          src={src}
          alt={alt}
          caption={caption}
        />
      );
      i++;
      continue;
    }

    // 8. Raw HTML <img ...> tag detection
    const htmlImgMatch = trimmed.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/i);
    if (htmlImgMatch) {
      const src = htmlImgMatch[1];
      const altMatch = trimmed.match(/alt=["']([^"']*)["']/i);
      const alt = altMatch ? altMatch[1] : '';
      elements.push(
        <BlogImage
          key={`html-img-${elementKey++}`}
          src={src}
          alt={alt}
          caption={alt}
        />
      );
      i++;
      continue;
    }

    // 9. Standalone Google Drive URL or direct image URL on its own line
    const isStandaloneDriveUrl = /^(https?:\/\/(?:drive|docs)\.google\.com\/[^\s]+|https?:\/\/lh3\.googleusercontent\.com\/d\/[^\s]+)/i.test(trimmed);
    const isDirectImageFileUrl = /^https?:\/\/[^\s]+\.(?:png|jpe?g|webp|gif|svg)(\?[^\s]*)?$/i.test(trimmed);
    if (isStandaloneDriveUrl || isDirectImageFileUrl) {
      elements.push(
        <BlogImage
          key={`url-img-${elementKey++}`}
          src={trimmed}
          alt="Educational directive visual reference"
        />
      );
      i++;
      continue;
    }

    // 10. Regular Paragraph
    elements.push(
      <p
        key={`p-${elementKey++}`}
        style={{
          fontSize: '1.05rem',
          lineHeight: '1.75',
          color: '#334155',
          marginBottom: '1.35rem',
          letterSpacing: '-0.01em',
          wordBreak: 'break-word'
        }}
      >
        {formatInlineText(trimmed)}
      </p>
    );
    i++;
  }

  return (
    <div className="blog-rendered-content" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {elements}
    </div>
  );
}
