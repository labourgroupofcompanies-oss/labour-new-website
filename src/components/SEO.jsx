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
  games: {
    title: 'Educational Games for Students & Classrooms | Labour Edu',
    description:
      'Play free browser-based Mental Math, Spelling Bee, Ghana & School Quiz, and Memory Match games designed for Ghanaian learners and teachers.',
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

export default function SEO({ pageKey, customTitle, customDesc }) {
  const baseMeta = seoMetadata[pageKey] || seoMetadata.home;
  const title = customTitle || baseMeta.title;
  const description = customDesc || baseMeta.description;
  const canonicalUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}`;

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
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', '/assets/ant_logo.png');

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', '/assets/ant_logo.png');

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);
  }, [title, description, canonicalUrl, pageKey]);

  return null;
}
