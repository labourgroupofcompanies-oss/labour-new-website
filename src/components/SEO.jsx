import React, { useEffect } from 'react';

export const seoMetadata = {
  home: {
    title: 'Labour Edu | Efficient Report Card Generation for Schools in Ghana',
    description:
      'Generate accurate GES-compliant terminal report cards in minutes. Register your school, set up classes and learners, invite teachers, and get WhatsApp support.',
    type: 'website',
  },
  guide: {
    title: 'How It Works & School Setup Guide | Labour Edu',
    description:
      'Step-by-step instructions for headteachers to register a school, add classes, subjects, teachers, and learners, enter scores, and get WhatsApp remote support.',
    type: 'website',
  },
  register: {
    title: 'Register Your School & Download | Labour Edu',
    description:
      'Complete the Labour Edu school registration form with your personal and school details to receive your account, download link, and setup assistance.',
    type: 'website',
  },
  learn: {
    title: 'Labour Learn | Free GES English Learning Hub (Basic 1–JHS 3) | Labour Edu',
    description:
      'Interactive, curriculum-aligned English and phonics lessons, alphabet tracing, letter blending, and mastery quizzes for Ghanaian Basic 1 to JHS 3 learners.',
    type: 'website',
  },
  games: {
    title: 'Labour Learn | Free GES English Learning Hub (Basic 1–JHS 3) | Labour Edu',
    description:
      'Interactive, curriculum-aligned English and phonics lessons, alphabet tracing, letter blending, and mastery quizzes for Ghanaian Basic 1 to JHS 3 learners.',
    type: 'website',
  },
  tools: {
    title: 'Free GES SBA 50:50 & BECE Aggregate Calculators | Labour Edu',
    description:
      'Free online GES School-Based Assessment (SBA) 50:50 score converter and WAEC BECE 6-subject aggregate calculator with grading tables and worked examples for Ghana schools.',
    type: 'website',
  },
  blog: {
    title: 'Education Blog & GES SBA Guides | Labour Edu',
    description:
      'Practical articles on GES continuous assessment, BECE grading, and simple report card workflows for headteachers and teachers in Ghana.',
    type: 'website',
  },
  about: {
    title: 'About Us | Labour Edu Report Card System',
    description:
      'Learn about Labour Edu in Oti Kadjebi, Ghana, and our mission to make terminal report card generation fast, accurate, and stress-free.',
    type: 'website',
  },
  contact: {
    title: 'Contact Us & WhatsApp Support | Labour Edu',
    description:
      'Contact the Labour Edu team via WhatsApp, phone, or email for school registration and remote setup assistance.',
    type: 'website',
  },
  privacy: {
    title: 'Privacy Policy | Labour Edu',
    description:
      'Read the Labour Edu Privacy Policy covering school data protection under Ghana DPA Act 843, cookies, and Google AdSense advertising.',
    type: 'website',
  },
  terms: {
    title: 'Terms of Service | Labour Edu',
    description:
      'Review the Terms of Service for using the Labour Edu report card generation platform, blog, and educational games.',
    type: 'website',
  },
  disclaimer: {
    title: 'Disclaimer | Labour Edu',
    description:
      'Read the Labour Edu Disclaimer covering educational content accuracy, non-affiliation with GES/WAEC, AI-assisted practice tools, and advertising disclosures.',
    type: 'website',
  },
  notFound: {
    title: 'Page Not Found (404) | Labour Edu',
    description: 'The page you are looking for could not be found. Return to the Labour Edu homepage.',
    type: 'website',
  },
};

export default function SEO({ pageKey, customTitle, customDesc, article = null }) {
  const baseMeta = seoMetadata[pageKey] || seoMetadata.home;
  const title = customTitle || baseMeta.title;
  const description = customDesc || baseMeta.description;
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const canonicalUrl = `https://labouredu.app${pathname === '/' ? '/' : pathname.replace(/\/+$/, '')}`;
  const ogImage = article?.image || 'https://labouredu.app/assets/ant_logo.png';

  useEffect(() => {
    document.title = title;

    const setMetaTag = (attrName, attrValue, contentValue) => {
      let element = document.querySelector(`meta[${attrName}="${attrValue}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrValue);
        document.head.appendChild(element);
      }
      element.setAttribute('content', contentValue);
    };

    setMetaTag('name', 'description', description);
    setMetaTag(
      'name',
      'robots',
      pageKey === 'notFound' ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'
    );

    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', article ? 'article' : 'website');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', ogImage);

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const existingLd = document.getElementById('seo-article-jsonld');
    if (article) {
      const ldScript = existingLd || document.createElement('script');
      ldScript.id = 'seo-article-jsonld';
      ldScript.type = 'application/ld+json';
      ldScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        description,
        image: ogImage,
        author: {
          '@type': 'Organization',
          name: article.author || 'Labour Edu Editorial Team',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Labour Edu',
          logo: {
            '@type': 'ImageObject',
            url: 'https://labouredu.app/assets/ant_logo.png',
          },
        },
        datePublished: article.datePublished || '2026-08-28',
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
      });
      if (!existingLd) document.head.appendChild(ldScript);
    } else if (existingLd) {
      existingLd.remove();
    }
  }, [title, description, canonicalUrl, ogImage, pageKey, article]);

  return null;
}
