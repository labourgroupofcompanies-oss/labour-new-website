import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_BLOG_POSTS } from '../src/data/defaultBlogPosts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const SITE_URL = 'https://labouredu.app';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineFormat(text = '') {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

/**
 * Lightweight Markdown-to-HTML converter for static pre-rendering of blog posts
 * so Googlebot & Mediapartners-Google receive complete semantic HTML without waiting for JS.
 */
function markdownToHtml(md = '') {
  const lines = md.split(/\r?\n/);
  const html = [];
  let inUl = false;
  let inOl = false;
  let inTable = false;
  let tableRows = [];

  const flushLists = () => {
    if (inUl) { html.push('</ul>'); inUl = false; }
    if (inOl) { html.push('</ol>'); inOl = false; }
  };

  const flushTable = () => {
    if (!inTable || tableRows.length === 0) return;
    const [header, ...body] = tableRows.filter((row) => !row.every((c) => /^:?-+:?$/.test(c)));
    if (header) {
      html.push('<table><thead><tr>' + header.map((c) => `<th>${inlineFormat(c)}</th>`).join('') + '</tr></thead><tbody>');
      for (const row of body) {
        html.push('<tr>' + row.map((c) => `<td>${inlineFormat(c)}</td>`).join('') + '</tr>');
      }
      html.push('</tbody></table>');
    }
    inTable = false;
    tableRows = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushLists();
      flushTable();
      continue;
    }

    if (line.startsWith(':::')) {
      flushLists();
      flushTable();
      continue;
    }

    if (line.startsWith('|') && line.endsWith('|')) {
      flushLists();
      inTable = true;
      const cells = line.slice(1, -1).split('|').map((c) => c.trim());
      tableRows.push(cells);
      continue;
    } else if (inTable) {
      flushTable();
    }

    if (line.startsWith('#### ')) {
      flushLists();
      html.push(`<h4>${inlineFormat(line.slice(5))}</h4>`);
    } else if (line.startsWith('### ')) {
      flushLists();
      html.push(`<h3>${inlineFormat(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      flushLists();
      html.push(`<h2>${inlineFormat(line.slice(3))}</h2>`);
    } else if (/^[-*]\s+/.test(line)) {
      if (inOl) { html.push('</ol>'); inOl = false; }
      if (!inUl) { html.push('<ul>'); inUl = true; }
      html.push(`<li>${inlineFormat(line.replace(/^[-*]\s+/, ''))}</li>`);
    } else if (/^\d+\.\s+/.test(line)) {
      if (inUl) { html.push('</ul>'); inUl = false; }
      if (!inOl) { html.push('<ol>'); inOl = true; }
      html.push(`<li>${inlineFormat(line.replace(/^\d+\.\s+/, ''))}</li>`);
    } else {
      flushLists();
      html.push(`<p>${inlineFormat(line)}</p>`);
    }
  }

  flushLists();
  flushTable();
  return html.join('\n');
}

const STATIC_NAV_AND_FOOTER = (bodyHtml) => `
<div class="prerender-shell" style="font-family:Inter,system-ui,sans-serif;max-width:960px;margin:0 auto;padding:24px 16px;color:#0f172a;line-height:1.7;">
  <header style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid #e2e8f0;margin-bottom:28px;">
    <a href="/" style="font-weight:800;font-size:1.15rem;color:#0f172a;text-decoration:none;">Labour Edu</a>
    <nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:14px;font-size:0.92rem;">
      <a href="/">Home</a>
      <a href="/guide">How It Works</a>
      <a href="/tools">SBA &amp; BECE Tools</a>
      <a href="/blog">Education Blog</a>
      <a href="/learn">Learn</a>
      <a href="/about">About</a>
      <a href="/contact">Contact</a>
    </nav>
  </header>
  <main>
    ${bodyHtml}
  </main>
  <footer style="margin-top:48px;padding-top:20px;border-top:1px solid #e2e8f0;font-size:0.88rem;color:#475569;">
    <p><strong>Labour Edu</strong> — Oti Kadjebi, Ghana • <a href="mailto:labourgroupofcompanies@gmail.com">labourgroupofcompanies@gmail.com</a> • +233 (0) 24 566 0622</p>
    <p style="display:flex;flex-wrap:wrap;gap:14px;">
      <a href="/about">About Us</a>
      <a href="/contact">Contact Us</a>
      <a href="/privacy">Privacy Policy</a>
      <a href="/terms">Terms of Service</a>
      <a href="/disclaimer">Disclaimer</a>
      <a href="/tools">SBA &amp; BECE Calculators</a>
      <a href="/blog">Education Blog</a>
    </p>
  </footer>
</div>`;

function buildPageHtml(template, { routePath, title, description, ogType = 'website', ogImage = `${SITE_URL}/assets/ant_logo.png`, jsonLd = null, bodyHtml }) {
  const canonical = `${SITE_URL}${routePath === '/' ? '/' : routePath}`;
  let out = template;

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`
  );

  const headInjections = [
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
  ];
  if (jsonLd) {
    headInjections.push(`<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`);
  }
  out = out.replace('</head>', `    ${headInjections.join('\n    ')}\n  </head>`);
  out = out.replace('<div id="root"></div>', `<div id="root">${STATIC_NAV_AND_FOOTER(bodyHtml)}</div>`);

  return out;
}

function writeRouteFile(routePath, html) {
  if (routePath === '/') {
    fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html, 'utf8');
    return;
  }
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  const targetDir = path.join(DIST_DIR, clean);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

function main() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const template = fs.readFileSync(templatePath, 'utf8');
  const latestPostsHtml = DEFAULT_BLOG_POSTS.slice(0, 8)
    .map(
      (p) =>
        `<li><a href="/blog/${escapeHtml(p.slug)}"><strong>${escapeHtml(p.title)}</strong></a> — ${escapeHtml(p.summary)}</li>`
    )
    .join('\n');

  const allPostsListHtml = DEFAULT_BLOG_POSTS.map(
    (p) =>
      `<article style="margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid #e2e8f0;">
        <h2><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></h2>
        <p style="font-size:0.85rem;color:#64748b;">${escapeHtml(p.category)} • ${escapeHtml(p.date)} • ${escapeHtml(p.read_time)}</p>
        <p>${escapeHtml(p.summary)}</p>
      </article>`
  ).join('\n');

  const staticPages = [
    {
      routePath: '/',
      priority: '1.0',
      changefreq: 'weekly',
      title: 'Labour Edu | GES Report Card Software, SBA Calculators & Basic School Guides for Ghana',
      description:
        'Labour Edu helps headteachers, teachers, and learners in Ghana with GES-compliant terminal report card software, free SBA 50:50 and BECE aggregate calculators, Basic 1–JHS 3 learning games, and practical education guides.',
      bodyHtml: `
        <h1>Print Accurate GES Terminal Report Cards in Minutes</h1>
        <p>Labour Edu is an educational platform built in Oti Kadjebi, Ghana to support headteachers, subject teachers, parents, and learners across KG 1 through JHS 3.</p>
        <h2>Core Resources on Labour Edu</h2>
        <ul>
          <li><a href="/tools"><strong>Free GES SBA 50:50 &amp; BECE Aggregate Calculators</strong></a> — Instantly scale continuous assessment marks, verify 9-point grades, and estimate WAEC BECE 6-subject aggregates.</li>
          <li><a href="/blog"><strong>Ghana Basic Education Blog (${DEFAULT_BLOG_POSTS.length} In-Depth Guides)</strong></a> — Practical playbooks on GES SBA computation, NaCCA Standard-Based Curriculum lesson planning, BECE revision, and school administration.</li>
          <li><a href="/learn"><strong>Free Basic 1–JHS 3 English &amp; Phonics Learning Hub</strong></a> — Interactive phonics, alphabet tracing, letter blending, and mastery quizzes.</li>
          <li><a href="/guide"><strong>School Setup Guide</strong></a> — Step-by-step instructions to register your school, invite teachers, and print clean PDF terminal report cards.</li>
        </ul>
        <h2>Recent Education Guides</h2>
        <ul>${latestPostsHtml}</ul>
      `,
    },
    {
      routePath: '/tools',
      priority: '0.9',
      changefreq: 'monthly',
      title: 'Free GES SBA 50:50 & BECE Aggregate Calculators | Labour Edu',
      description:
        'Free online GES School-Based Assessment (SBA) 50:50 score converter and WAEC BECE 6-subject aggregate calculator with 9-point grading tables and worked examples for Ghana schools.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Labour Edu GES SBA & BECE Aggregate Calculators',
        url: `${SITE_URL}/tools`,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'GHS' },
      },
      bodyHtml: `
        <h1>GES SBA 50:50 Score &amp; WAEC BECE Aggregate Calculators</h1>
        <p>Calculate scaled continuous assessment marks (50:50 and 30:70 modes), check standard 9-point grades and NaCCA SBC proficiency levels, and compute your WAEC BECE 6-subject aggregate from the 4 core subjects plus your best 2 electives.</p>
        <h2>How the GES 50:50 Formula Works</h2>
        <p>Sum raw continuous assessment marks (Class Exercises out of 30, Class Tests out of 30, Projects out of 20, Homework out of 20 = 100), scale to 50%, then add half of the End-of-Term Examination score (out of 100) to obtain the final composite percentage.</p>
        <h2>How the WAEC BECE 6-Subject Aggregate Works</h2>
        <p>Add the grades (1 to 9) earned in the 4 compulsory Core subjects (English Language, Mathematics, Integrated Science, Social Studies) plus the lowest two grade numbers from your remaining elective subjects. Aggregate 6 is the highest possible score.</p>
      `,
    },
    {
      routePath: '/blog',
      priority: '0.9',
      changefreq: 'weekly',
      title: 'Education Blog, GES SBA Guides & BECE Study Resources | Labour Edu',
      description:
        'In-depth guides on Ghana Education Service (GES) SBA 50:50 continuous assessment, BECE stanine grading, NaCCA Standard-Based Curriculum lesson planning, and basic school management.',
      bodyHtml: `
        <h1>GES SBA Guides, BECE Revision &amp; Classroom Playbooks</h1>
        <p>Original, practical articles written for Ghanaian headteachers, basic school facilitators, JHS candidates, and parents.</p>
        ${allPostsListHtml}
      `,
    },
    {
      routePath: '/guide',
      priority: '0.8',
      changefreq: 'monthly',
      title: 'How It Works & School Setup Guide | Labour Edu',
      description:
        'Step-by-step instructions for headteachers to register a school, add classes, subjects, teachers, and learners, enter scores, and generate GES terminal report cards.',
      bodyHtml: `
        <h1>How Labour Edu Works: School Setup Guide</h1>
        <p>Follow four straightforward steps to register your school, configure classes and subjects from KG 1 to JHS 3, invite subject teachers with their own logins, and print accurate GES-compliant terminal report cards.</p>
        <ol>
          <li>Register your school profile and set the current academic year and term.</li>
          <li>Add classes, subjects, grading weights (50:50 or 30:70), and learner lists.</li>
          <li>Assign subject teachers so each teacher enters scores only for their assigned classes.</li>
          <li>Review auto-calculated broadsheets and export clean printable PDF terminal report cards.</li>
        </ol>
      `,
    },
    {
      routePath: '/learn',
      priority: '0.8',
      changefreq: 'weekly',
      title: 'Labour Learn | Free GES English Learning Hub (Basic 1–JHS 3) | Labour Edu',
      description:
        'Interactive, curriculum-aligned English and phonics lessons, alphabet tracing, letter blending, and mastery quizzes for Ghanaian Basic 1 to JHS 3 learners.',
      bodyHtml: `
        <h1>Labour Learn: Free GES English &amp; Phonics Learning Hub (Basic 1 – JHS 3)</h1>
        <p>Interactive browser-based lessons and practice activities aligned with Ghana's Standard-Based Curriculum (SBC) and Common Core Programme (CCP) for learners in Basic 1 through JHS 3.</p>
        <h2>English &amp; Phonics Track (Levels 1–9)</h2>
        <p>Covers alphabet recognition, tracing, phonemic awareness, CVC letter blending, grammar, comprehension, and composition skills.</p>
      `,
    },
    {
      routePath: '/register',
      priority: '0.8',
      changefreq: 'monthly',
      title: 'Register Your School & Download | Labour Edu',
      description:
        'Complete the Labour Edu school registration form with your personal and school details to receive your school account, download link, and WhatsApp setup assistance.',
      bodyHtml: `
        <h1>Register Your School on Labour Edu</h1>
        <p>Submit your school details to receive your Labour Edu account, download instructions, and direct WhatsApp onboarding support for your headteacher and teaching staff.</p>
      `,
    },
    {
      routePath: '/about',
      priority: '0.7',
      changefreq: 'monthly',
      title: 'About Us & Editorial Standards | Labour Edu',
      description:
        'Learn about Labour Edu in Oti Kadjebi, Ghana, our report card platform, our editorial review process, and our free educational resources for Ghanaian basic schools.',
      bodyHtml: `
        <h1>About Labour Edu</h1>
        <p>Labour Edu is an independent Ghanaian educational technology platform based in Oti Kadjebi, Ghana. We build simple, reliable terminal report card software alongside free educational guides, SBA and BECE calculators, and curriculum practice games for KG 1 through JHS 3.</p>
        <h2>Editorial Standards &amp; Independence</h2>
        <p>All articles and tools on Labour Edu are written and reviewed by the Labour Edu Editorial Team in consultation with practicing Ghanaian educators. Labour Edu is independent and not affiliated with GES, NaCCA, or WAEC.</p>
      `,
    },
    {
      routePath: '/contact',
      priority: '0.7',
      changefreq: 'monthly',
      title: 'Contact Us & WhatsApp Support | Labour Edu',
      description:
        'Contact the Labour Edu team via WhatsApp, phone, or email for school registration, editorial feedback, and remote setup assistance.',
      bodyHtml: `
        <h1>Contact Labour Edu</h1>
        <p>Reach our team in Oti Kadjebi, Ghana via email at <a href="mailto:labourgroupofcompanies@gmail.com">labourgroupofcompanies@gmail.com</a> or WhatsApp/phone at +233 (0) 24 566 0622.</p>
      `,
    },
    {
      routePath: '/privacy',
      priority: '0.5',
      changefreq: 'yearly',
      title: 'Privacy Policy | Labour Edu',
      description:
        'Read the Labour Edu Privacy Policy covering school data protection under Ghana DPA Act 843, cookies, children privacy, and Google AdSense advertising.',
      bodyHtml: `
        <h1>Privacy Policy</h1>
        <p>Labour Edu respects the privacy of headteachers, teachers, parents, students, and visitors under Ghana's Data Protection Act, 2012 (Act 843). This page explains the information we collect, how school records are protected, children's privacy in our free games, and how cookies and Google AdSense work.</p>
      `,
    },
    {
      routePath: '/terms',
      priority: '0.5',
      changefreq: 'yearly',
      title: 'Terms of Service | Labour Edu',
      description:
        'Review the Terms of Service for using the Labour Edu report card generation platform, calculators, blog, and educational games.',
      bodyHtml: `
        <h1>Terms of Service</h1>
        <p>These Terms of Service govern your use of the Labour Edu website, educational articles, SBA and BECE calculators, learning games, and school report card platform.</p>
      `,
    },
    {
      routePath: '/disclaimer',
      priority: '0.5',
      changefreq: 'yearly',
      title: 'Disclaimer | Labour Edu',
      description:
        'Read the Labour Edu Disclaimer covering educational content accuracy, non-affiliation with GES/NaCCA/WAEC, AI-assisted practice tools, and advertising disclosures.',
      bodyHtml: `
        <h1>Disclaimer</h1>
        <p>Labour Edu is an independent Ghanaian educational technology platform and is not affiliated with, endorsed by, or officially connected to GES, NaCCA, or WAEC. Educational guides and calculators are provided for general informational purposes.</p>
      `,
    },
  ];

  const sitemapEntries = [];

  for (const page of staticPages) {
    const html = buildPageHtml(template, page);
    writeRouteFile(page.routePath, html);
    sitemapEntries.push({
      loc: `${SITE_URL}${page.routePath === '/' ? '/' : page.routePath}`,
      changefreq: page.changefreq,
      priority: page.priority,
    });
  }

  for (const post of DEFAULT_BLOG_POSTS) {
    const routePath = `/blog/${post.slug}`;
    const articleBody = `
      <nav aria-label="Breadcrumb" style="font-size:0.85rem;color:#64748b;margin-bottom:14px;">
        <a href="/">Home</a> / <a href="/blog">Education Blog</a> / <span>${escapeHtml(post.category)}</span>
      </nav>
      <article>
        <h1>${escapeHtml(post.title)}</h1>
        <p style="font-size:0.88rem;color:#64748b;">By ${escapeHtml(post.author || 'Labour Edu Editorial Team')} • Published ${escapeHtml(post.date)} • ${escapeHtml(post.read_time)}</p>
        <p><strong>${escapeHtml(post.summary)}</strong></p>
        ${markdownToHtml(post.content)}
      </article>
    `;

    const html = buildPageHtml(template, {
      routePath,
      title: `${post.title} | Labour Edu`,
      description: post.summary,
      ogType: 'article',
      ogImage: post.cover_image || `${SITE_URL}/assets/ant_logo.png`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.summary,
        image: post.cover_image || `${SITE_URL}/assets/ant_logo.png`,
        author: {
          '@type': 'Organization',
          name: post.author || 'Labour Edu Editorial Team',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Labour Edu',
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/assets/ant_logo.png`,
          },
        },
        datePublished: post.date,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${SITE_URL}${routePath}`,
        },
      },
      bodyHtml: articleBody,
    });

    writeRouteFile(routePath, html);
    sitemapEntries.push({
      loc: `${SITE_URL}${routePath}`,
      changefreq: 'monthly',
      priority: '0.8',
    });
  }

  const today = new Date().toISOString().slice(0, 10);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(
    `[prerender] Generated ${staticPages.length} core pages + ${DEFAULT_BLOG_POSTS.length} blog post HTML files (${sitemapEntries.length} total URLs in sitemap.xml).`
  );
}

main();
