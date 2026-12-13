/**
 * Converts any Google Drive share link into a direct high-speed embeddable image URL.
 * Handles all Google Drive URL formats:
 * - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 * - https://drive.google.com/file/u/0/d/FILE_ID/view
 * - https://drive.google.com/open?id=FILE_ID
 * - https://drive.google.com/uc?id=FILE_ID
 * - https://drive.google.com/uc?export=view&id=FILE_ID
 * - https://drive.google.com/thumbnail?id=FILE_ID
 * - https://lh3.googleusercontent.com/d/FILE_ID
 */
export function formatImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();

  // Check if it's a Google Drive link
  if (
    trimmed.includes('drive.google.com') || 
    trimmed.includes('docs.google.com') || 
    trimmed.includes('googleusercontent.com')
  ) {
    // 1. /file/d/FILE_ID or /file/u/X/d/FILE_ID
    const fileIdMatch = trimmed.match(/\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/);
    if (fileIdMatch && fileIdMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${fileIdMatch[1]}`;
    }

    // 2. Query param ?id=FILE_ID or &id=FILE_ID
    const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (idParamMatch && idParamMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${idParamMatch[1]}`;
    }

    // 3. /d/FILE_ID
    const directDMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (directDMatch && directDMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${directDMatch[1]}`;
    }
  }

  return trimmed;
}

/**
 * Extracts the first image URL from markdown (![alt](url)) or HTML (<img src="url">) post content.
 */
export function extractFirstImageFromContent(content) {
  if (!content || typeof content !== 'string') return '';

  // 1. Markdown image: ![alt](url "optional title")
  const mdMatch = content.match(/!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)/);
  if (mdMatch && mdMatch[1]) {
    return mdMatch[1].trim();
  }

  // 2. HTML <img src="...">
  const htmlMatch = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (htmlMatch && htmlMatch[1]) {
    return htmlMatch[1].trim();
  }

  return '';
}

/**
 * Resolves the best thumbnail image URL for a blog post card:
 * prefers explicit coverImage / cover_image, then falls back to the first image inside post content.
 */
export function getPostThumbnailUrl(post) {
  if (!post) return '';
  const explicit = (post.coverImage || post.cover_image || '').trim();
  if (explicit) return explicit;
  return extractFirstImageFromContent(post.content);
}

export default formatImageUrl;
