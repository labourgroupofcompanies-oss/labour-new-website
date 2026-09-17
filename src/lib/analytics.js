// Google Analytics 4 (GA4) Tracker for Labour Edu App SPA

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || '';

/**
 * Dynamically loads the Google Analytics gtag.js script if a Measurement ID is configured
 */
export function initGA() {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined') return;

  // Prevent duplicate script injection
  if (document.getElementById('ga-script')) return;

  const script = document.createElement('script');
  script.id = 'ga-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;

  gtag('js', new Date());
  gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
}

/**
 * Tracks single-page application page views on route changes
 * @param {string} pathname - Current route path (e.g., '/pricing')
 */
export function trackPageView(pathname) {
  if (!GA_MEASUREMENT_ID || typeof window.gtag !== 'function') return;

  window.gtag('config', GA_MEASUREMENT_ID, {
    page_path: pathname,
    page_title: document.title
  });
}

/**
 * Tracks custom user interactions (e.g. CTA clicks, form submissions)
 */
export function trackEvent(action, category = 'engagement', label = '', value = 0) {
  if (!GA_MEASUREMENT_ID || typeof window.gtag !== 'function') return;

  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value
  });
}
