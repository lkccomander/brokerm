const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() ?? '';
const UMAMI_WEBSITE_ID = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim() ?? '';
const UMAMI_SRC = import.meta.env.VITE_UMAMI_SRC?.trim() ?? '';

let analyticsBooted = false;
let lastTrackedPageView: string | null = null;

export function initializeAnalytics() {
  if (analyticsBooted || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  analyticsBooted = true;

  if (UMAMI_WEBSITE_ID && UMAMI_SRC) {
    const existingUmamiScript = document.querySelector('script[data-website-id="' + UMAMI_WEBSITE_ID + '"]');
    if (!existingUmamiScript) {
      const script = document.createElement('script');
      script.defer = true;
      script.src = UMAMI_SRC;
      script.dataset.websiteId = UMAMI_WEBSITE_ID;
      document.head.appendChild(script);
    }
  }

  if (!import.meta.env.PROD || !GA_MEASUREMENT_ID) {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args as unknown as IArguments);
  };

  const existingScript = document.querySelector('script[data-ga-id="' + GA_MEASUREMENT_ID + '"]');
  if (!existingScript) {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
    script.dataset.gaId = GA_MEASUREMENT_ID;
    document.head.appendChild(script);
  }

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
}

export function trackEvent(eventName: string, params: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window === 'undefined') {
    return;
  }

  const payload = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined)
  );

  if (import.meta.env.PROD && GA_MEASUREMENT_ID && typeof window.gtag === 'function') {
    window.gtag('event', eventName, payload);
  }

  if (typeof window.umami?.track === 'function') {
    window.umami.track(eventName, payload);
  }
}

function sanitizePagePath(pagePath: string) {
  const url = new URL(pagePath, window.location.origin);
  const propertyId = url.searchParams.get('propiedad');
  const safePropertyId = propertyId && /^prop-[a-z0-9-]+$/i.test(propertyId)
    ? '?propiedad=' + encodeURIComponent(propertyId)
    : '';

  return url.pathname + safePropertyId;
}

export function trackPageView(pagePath: string) {
  if (!import.meta.env.PROD || !GA_MEASUREMENT_ID || typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }

  const safePagePath = sanitizePagePath(pagePath);
  if (safePagePath === lastTrackedPageView) {
    return;
  }
  lastTrackedPageView = safePagePath;

  window.gtag('event', 'page_view', {
    page_path: safePagePath,
    page_location: new URL(safePagePath, window.location.origin).toString(),
    page_title: document.title,
  });
}

export function analyticsMeasurementId() {
  return GA_MEASUREMENT_ID;
}

export function umamiWebsiteId() {
  return UMAMI_WEBSITE_ID;
}