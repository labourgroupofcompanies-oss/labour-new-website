// Zero-dependency Supabase REST Client helper for Labour Edu App

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qyavwtumduldesrajvzm.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_etvCCbykjKm4I7qRFF8hIw_OJ_fk70d';

export const isSupabaseConfigured = () => {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
};

// Generic REST fetch helper for Supabase
async function supabaseFetch(endpoint, options = {}) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured.');
  }

  const url = `${SUPABASE_URL}/rest/v1/${endpoint}`;
  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    'Prefer': options.prefer || 'return=representation',
    ...options.headers
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Supabase API Error (${response.status}): ${errorText}`);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// ----------------------------------------------------
// BLOG POSTS API
// ----------------------------------------------------
export const blogApi = {
  async getAll() {
    try {
      return await supabaseFetch('blog_posts?select=*&order=created_at.desc');
    } catch (err) {
      // Fallback if created_at column isn't present in legacy schema
      return await supabaseFetch('blog_posts?select=*&order=id.desc');
    }
  },

  async getBySlug(slug) {
    const res = await supabaseFetch(`blog_posts?slug=eq.${encodeURIComponent(slug)}&select=*`);
    return res && res.length > 0 ? res[0] : null;
  },

  async incrementViews(id, currentCount = 0) {
    try {
      const nextCount = (Number(currentCount) || 0) + 1;
      const res = await supabaseFetch(`blog_posts?id=eq.${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ views_count: nextCount })
      });
      return res ? res[0] : null;
    } catch (err) {
      console.warn('Could not increment views count:', err);
      return null;
    }
  },

  async create(postData) {
    const slug = postData.slug || postData.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const res = await supabaseFetch('blog_posts', {
      method: 'POST',
      body: JSON.stringify({
        title: postData.title,
        slug: slug,
        category: postData.category || 'GES Directives & Policy',
        target_role: postData.targetRole || postData.target_role || 'Headteachers & Teachers',
        featured_badge: postData.featuredBadge || postData.featured_badge || null,
        read_time: postData.readTime || postData.read_time || '5 min read',
        summary: postData.summary,
        content: postData.content,
        author: postData.author || 'Labour Edu Editorial Desk',
        date: postData.date,
        cover_image: postData.coverImage || postData.cover_image || null,
        tags: Array.isArray(postData.tags) ? postData.tags : (postData.tags ? postData.tags.split(',').map(t => t.trim()) : []),
        official_source_url: postData.officialSourceUrl || postData.official_source_url || null,
        is_published: postData.isPublished !== undefined ? postData.isPublished : true,
        views_count: postData.viewsCount || postData.views_count || 120
      })
    });
    return res ? res[0] : null;
  },

  async update(id, postData) {
    const payload = {};
    if (postData.title !== undefined) payload.title = postData.title;
    if (postData.slug !== undefined) payload.slug = postData.slug;
    if (postData.category !== undefined) payload.category = postData.category;
    if (postData.targetRole !== undefined || postData.target_role !== undefined) {
      payload.target_role = postData.targetRole || postData.target_role;
    }
    if (postData.featuredBadge !== undefined || postData.featured_badge !== undefined) {
      payload.featured_badge = postData.featuredBadge !== undefined ? postData.featuredBadge : postData.featured_badge;
    }
    if (postData.readTime !== undefined || postData.read_time !== undefined) {
      payload.read_time = postData.readTime || postData.read_time;
    }
    if (postData.summary !== undefined) payload.summary = postData.summary;
    if (postData.content !== undefined) payload.content = postData.content;
    if (postData.author !== undefined) payload.author = postData.author;
    if (postData.date !== undefined) payload.date = postData.date;
    if (postData.coverImage !== undefined || postData.cover_image !== undefined) {
      payload.cover_image = postData.coverImage !== undefined ? postData.coverImage : postData.cover_image;
    }
    if (postData.tags !== undefined) {
      payload.tags = Array.isArray(postData.tags) ? postData.tags : (postData.tags ? postData.tags.split(',').map(t => t.trim()) : []);
    }
    if (postData.officialSourceUrl !== undefined || postData.official_source_url !== undefined) {
      payload.official_source_url = postData.officialSourceUrl !== undefined ? postData.officialSourceUrl : postData.official_source_url;
    }
    if (postData.isPublished !== undefined || postData.is_published !== undefined) {
      payload.is_published = postData.isPublished !== undefined ? postData.isPublished : postData.is_published;
    }
    if (postData.viewsCount !== undefined || postData.views_count !== undefined) {
      payload.views_count = postData.viewsCount !== undefined ? postData.viewsCount : postData.views_count;
    }

    const res = await supabaseFetch(`blog_posts?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
    return res ? res[0] : null;
  },

  async delete(id) {
    return supabaseFetch(`blog_posts?id=eq.${id}`, {
      method: 'DELETE'
    });
  }
};

// ----------------------------------------------------
// BLOG IMAGE STORAGE API (Supabase Storage — no base64!)
// ----------------------------------------------------
const BLOG_IMAGES_BUCKET = import.meta.env.VITE_SUPABASE_BLOG_BUCKET || 'blog-images';

async function optimizeImageFile(file, { maxWidth = 1600, quality = 0.82 } = {}) {
  // Keep GIFs and SVGs untouched
  if (!file || !file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return { blob: file, ext: (file?.name?.split('.').pop() || 'png').toLowerCase(), contentType: file?.type || 'image/png' };
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      // Prefer WebP for smaller size; fallback to JPEG
      const targetType = 'image/webp';
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size > 0) {
            resolve({ blob, ext: 'webp', contentType: targetType });
          } else {
            canvas.toBlob(
              (jpegBlob) => {
                resolve({
                  blob: jpegBlob || file,
                  ext: jpegBlob ? 'jpg' : (file.name.split('.').pop() || 'jpg').toLowerCase(),
                  contentType: jpegBlob ? 'image/jpeg' : file.type
                });
              },
              'image/jpeg',
              quality
            );
          }
        },
        targetType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ blob: file, ext: (file.name.split('.').pop() || 'png').toLowerCase(), contentType: file.type });
    };

    img.src = objectUrl;
  });
}

export const blogStorageApi = {
  async uploadImage(file, folder = 'posts') {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase is not configured. Cannot upload image.');
    }
    if (!file || !file.type.startsWith('image/')) {
      throw new Error('Please select a valid image file (JPG, PNG, WebP, or GIF).');
    }
    if (file.size > 15 * 1024 * 1024) {
      throw new Error('Image is too large (max 15 MB).');
    }

    const { blob, ext, contentType } = await optimizeImageFile(file);
    const safeBase = (file.name || 'image')
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'image';

    const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const filePath = `${folder}/${uniqueId}-${safeBase}.${ext}`;

    const uploadUrl = `${SUPABASE_URL}/storage/v1/object/${BLOG_IMAGES_BUCKET}/${filePath}`;
    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': contentType,
        'x-upsert': 'true'
      },
      body: blob
    });

    if (!response.ok) {
      const errorText = await response.text();
      if (response.status === 404 || errorText.includes('Bucket not found')) {
        throw new Error(`Supabase Storage bucket "${BLOG_IMAGES_BUCKET}" not found. Run supabase_blog_storage.sql in your Supabase SQL Editor first.`);
      }
      if (response.status === 403 || errorText.includes('row-level security')) {
        throw new Error(`Upload blocked by Supabase Storage policy on "${BLOG_IMAGES_BUCKET}". Run supabase_blog_storage.sql in your Supabase SQL Editor.`);
      }
      throw new Error(`Image upload failed (${response.status}): ${errorText}`);
    }

    return `${SUPABASE_URL}/storage/v1/object/public/${BLOG_IMAGES_BUCKET}/${filePath}`;
  }
};

// ----------------------------------------------------
// FAQ ITEMS API
// ----------------------------------------------------
export const faqApi = {
  async getAll() {
    return supabaseFetch('faq_items?select=*&order=id.asc');
  },

  async create(faqData) {
    const res = await supabaseFetch('faq_items', {
      method: 'POST',
      body: JSON.stringify({
        question: faqData.question,
        answer: faqData.answer
      })
    });
    return res ? res[0] : null;
  },

  async update(id, faqData) {
    const res = await supabaseFetch(`faq_items?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        question: faqData.question,
        answer: faqData.answer
      })
    });
    return res ? res[0] : null;
  },

  async delete(id) {
    return supabaseFetch(`faq_items?id=eq.${id}`, {
      method: 'DELETE'
    });
  }
};

// ----------------------------------------------------
// CUSTOMER SUCCESS STORIES API
// ----------------------------------------------------
export const customerStoriesApi = {
  async getAll() {
    return supabaseFetch('customer_stories?select=*&order=id.asc');
  },

  async create(storyData) {
    const res = await supabaseFetch('customer_stories', {
      method: 'POST',
      body: JSON.stringify({
        school_name: storyData.schoolName,
        type: storyData.type,
        size: storyData.size,
        quote: storyData.quote,
        author: storyData.author,
        title: storyData.title,
        stat_primary: storyData.statPrimary || (storyData.stats && storyData.stats.primary) || '',
        stat_label: storyData.statLabel || (storyData.stats && storyData.stats.label) || ''
      })
    });
    return res ? res[0] : null;
  },

  async update(id, storyData) {
    const res = await supabaseFetch(`customer_stories?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        school_name: storyData.schoolName,
        type: storyData.type,
        size: storyData.size,
        quote: storyData.quote,
        author: storyData.author,
        title: storyData.title,
        stat_primary: storyData.statPrimary || (storyData.stats && storyData.stats.primary) || '',
        stat_label: storyData.statLabel || (storyData.stats && storyData.stats.label) || ''
      })
    });
    return res ? res[0] : null;
  },

  async delete(id) {
    return supabaseFetch(`customer_stories?id=eq.${id}`, {
      method: 'DELETE'
    });
  }
};

