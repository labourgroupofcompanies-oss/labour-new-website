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

