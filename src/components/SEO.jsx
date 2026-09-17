import React, { useEffect } from 'react';

// Static SEO metadata mapping for every route in the website
export const seoMetadata = {
  home: {
    title: "Labour Edu App | School Management & Report Card Software Ghana",
    description: "Compile GES terminal report cards in minutes, track school fees, and issue instant receipts. Works 100% offline and built for schools across Ghana.",
    type: "website"
  },
  products: {
    title: "School Software Editions | AYAN & VINE | Labour Edu App",
    description: "Explore Labour Edu App editions: AYAN for report card compilation, and VINE for complete school operations and fee bookkeeping.",
    type: "product"
  },
  standard: {
    title: "AYAN Edition | Mobile Report Cards & SBA Generator Ghana",
    description: "Built for headteachers and subject teachers. Automate GES continuous assessment scores, generate PDF report cards, and send parent updates.",
    type: "product"
  },
  enterprise: {
    title: "VINE Edition (Coming Soon) | Complete School System & Fee Ledger Ghana",
    description: "Preview the upcoming VINE edition for Ghanaian schools: bursar fee accounting, receipts, headteacher controls, and parent portal access.",
    type: "product"
  },
  private: {
    title: "Private School Software Ghana | Maximize Fee Collections",
    description: "Streamline fee payment receipts, track arrears, automate terminal report cards, and communicate with parents effortlessly.",
    type: "website"
  },
  public: {
    title: "Public & District School Software | GES Audits & Offline Access",
    description: "Empower municipal and district basic schools to compile SBA grades offline, track attendance, and export standardized GES reports.",
    type: "website"
  },
  basic: {
    title: "Basic School Software (Nursery, Primary, JHS) | Labour Edu App",
    description: "Purpose-built management portals matching the exact GES curriculum structure for KG through JHS 3 basic schools in Ghana.",
    type: "website"
  },
  shs: {
    title: "Senior High School System (Coming Soon) | Labour Edu App",
    description: "Previewing continuous assessment tracking, multi-campus ledgers, and boarding management tools for Ghanaian secondary schools.",
    type: "website"
  },
  features: {
    title: "Features & Capabilities | Labour Edu App Ghana",
    description: "Discover all features: GES grading compiler, offline-first sync, bursar fee accounting, SMS messaging, and DPA Act 843 data protection.",
    type: "website"
  },
  pricing: {
    title: "Pricing Plans | Transparent School Software Rates Ghana",
    description: "Affordable termly pricing with no hidden setup fees. First full academic term is 100% free for new schools. Compare AYAN and VINE plans.",
    type: "website"
  },
  stories: {
    title: "Customer Success Stories | School Testimonials Ghana",
    description: "Read how headteachers, proprietors, and district directors across Ghana save over 80+ admin hours using Labour Edu App.",
    type: "website"
  },
  resources: {
    title: "Resources & Knowledge Hub | Labour Edu App Support",
    description: "Access user documentation, help articles, platform FAQ, blog insights, and release changelogs for Labour Edu App.",
    type: "website"
  },
  help: {
    title: "Help Center & User Support | Labour Edu App",
    description: "Find step-by-step guides on entering continuous assessment marks, generating PDF reports, logging fee receipts, and offline syncing.",
    type: "website"
  },
  faq: {
    title: "Frequently Asked Questions | Labour Edu App Ghana",
    description: "Answers to common questions about offline capability during dumsor, fee accounting security, pricing, and free school onboarding.",
    type: "website"
  },
  blog: {
    title: "Labour Edu Insights & School Operations Blog | Ghana",
    description: "Expert advice on modernizing Ghanaian school administration, fee collection strategies, GES report cards, and digital workflows.",
    type: "website"
  },
  documentation: {
    title: "User Manuals & Documentation | Labour Edu App",
    description: "Comprehensive setup and user documentation for proprietors, headteachers, subject teachers, and school accountants.",
    type: "website"
  },
  changelog: {
    title: "Release Notes & Updates | Labour Edu App Ghana",
    description: "Track the latest feature releases, security enhancements, performance improvements, and GES report template updates.",
    type: "website"
  },
  security: {
    title: "Security & DPA Act 843 Compliance | Labour Edu App",
    description: "Learn how we protect student records with role-based access keys, end-to-end encryption, and full Ghana Data Protection Act compliance.",
    type: "website"
  },
  about: {
    title: "About Us & Our Mission | Labour Edu App Ghana",
    description: "Discover our mission to simplify school administration, eliminate report card delays, and empower educators across Ghana.",
    type: "website"
  },
  contact: {
    title: "Contact Sales & Regional Support | Labour Edu App Ghana",
    description: "Reach our team via Phone, WhatsApp, or Email. Schedule an on-site school consultation or virtual demonstration.",
    type: "website"
  },
  book: {
    title: "Book a Guided Demo Consultation | Labour Edu App",
    description: "Request a personalized demonstration for your school setup. Discover how AYAN or VINE can transform your operations.",
    type: "website"
  },
  demo: {
    title: "Interactive Product Tour | Labour Edu App Sandbox",
    description: "Experience the headteacher dashboard, teacher mark entry, and bursar fee ledger in a live interactive sandbox environment.",
    type: "website"
  },
  privacy: {
    title: "Privacy Policy & Data Compliance | Labour Edu App",
    description: "Review our privacy practices and data protection policies compliant with the Data Protection Act 2012 (Act 843).",
    type: "website"
  },
  terms: {
    title: "Terms of Service & License Agreement | Labour Edu App",
    description: "Review terms of use, service level agreements, and software licensing conditions for Labour Edu App.",
    type: "website"
  },
  notFound: {
    title: "Page Not Found (404) | Labour Edu App",
    description: "The page you are looking for does not exist. Return to Labour Edu App home page.",
    type: "website"
  }
};

export default function SEO({ pageKey }) {
  const metadata = seoMetadata[pageKey] || seoMetadata.home;
  const canonicalUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}`;

  useEffect(() => {
    // 1. Update document title
    document.title = metadata.title;

    // Helper function to update or create meta tags
    const setMetaTag = (attrName, attrValue, contentValue) => {
      let element = document.querySelector(`meta[${attrName}="${attrValue}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrValue);
        document.head.appendChild(element);
      }
      element.setAttribute('content', contentValue);
    };

    // 2. Set dynamic meta description & robots indexing
    setMetaTag('name', 'description', metadata.description);
    setMetaTag('name', 'robots', pageKey === 'notFound' ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1');

    // 3. Set OpenGraph tags
    setMetaTag('property', 'og:title', metadata.title);
    setMetaTag('property', 'og:description', metadata.description);
    setMetaTag('property', 'og:type', metadata.type === 'product' ? 'product' : 'website');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', '/assets/ant_logo.png');

    // 4. Set Twitter card tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', metadata.title);
    setMetaTag('name', 'twitter:description', metadata.description);
    setMetaTag('name', 'twitter:image', '/assets/ant_logo.png');

    // 5. Update Canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // 6. Inject JSON-LD Schema (Organization and Breadcrumb)
    const existingSchemaScript = document.getElementById('seo-jsonld-schema');
    if (existingSchemaScript) {
      existingSchemaScript.remove();
    }

    const schemaScript = document.createElement('script');
    schemaScript.id = 'seo-jsonld-schema';
    schemaScript.type = 'application/ld+json';

    const schemaData = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Labour Edu App",
      "url": canonicalUrl,
      "description": metadata.description,
      "applicationCategory": "EducationalApplication",
      "operatingSystem": "All",
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": "GHS",
        "lowPrice": "0",
        "highPrice": "Contact Sales"
      },
      "provider": {
        "@type": "Organization",
        "name": "Labour Edu App",
        "url": "https://labouredu.app",
        "logo": "/favicon.svg",
        "sameAs": [
          "https://twitter.com/labouredu",
          "https://facebook.com/labouredu",
          "https://linkedin.com/company/labouredu"
        ]
      }
    };

    schemaScript.innerHTML = JSON.stringify(schemaData);
    document.head.appendChild(schemaScript);

    // Cleanup script on component update/unmount
    return () => {
      const scriptToRemove = document.getElementById('seo-jsonld-schema');
      if (scriptToRemove) scriptToRemove.remove();
    };
  }, [metadata, canonicalUrl]);

  return null;
}
