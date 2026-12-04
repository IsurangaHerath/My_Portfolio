// Privacy-friendly analytics via Umami (https://umami.is) — no cookies, no personal data.
// The website ID comes from `.env.production` (only loaded by `npm run build`), so `npm run dev` never tracks.
// Only visits on the live domain are counted (not `npm run preview` or Lighthouse CI).

const LIVE_DOMAIN = 'isurangaherath.github.io';

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string | number | boolean>) => void };
  }
}

export function initAnalytics() {
  const websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID;
  if (!websiteId || import.meta.env.DEV) return;
  const script = document.createElement('script');
  script.defer = true;
  script.src = import.meta.env.VITE_UMAMI_SRC || 'https://cloud.umami.is/script.js';
  script.dataset.websiteId = websiteId;
  script.dataset.domains = LIVE_DOMAIN;
  script.dataset.doNotTrack = 'true'; // respect the visitor's Do-Not-Track setting
  document.head.appendChild(script);
}

/** Record a custom event (no-op when analytics is not loaded). */
export function track(event: string, data?: Record<string, string | number | boolean>) {
  try {
    window.umami?.track(event, data);
  } catch {
    /* never let analytics break the page */
  }
}
