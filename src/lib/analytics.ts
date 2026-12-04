// Google Analytics 4 (GA4) integration helper
// Set VITE_GA_MEASUREMENT_ID in your environment variables (e.g. Vercel) to activate tracking.

export const GA_MEASUREMENT_ID: string =
  import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-REPLACE_WITH_ACTUAL_MEASUREMENT_ID';

let initialized = false;
let lastTrackedPath: string | null = null;

function isConfiguredMeasurementId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.startsWith('G-') &&
    id !== 'G-REPLACE_WITH_ACTUAL_MEASUREMENT_ID'
  );
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function initGA(): void {
  if (initialized || typeof window === 'undefined') return;
  if (!isConfiguredMeasurementId(GA_MEASUREMENT_ID)) return;

  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export function trackPageView(path: string, title?: string): void {
  if (typeof window === 'undefined' || !isConfiguredMeasurementId(GA_MEASUREMENT_ID)) return;
  if (!initialized) initGA();
  if (lastTrackedPath === path) return;
  lastTrackedPath = path;

  window.gtag?.('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
    page_location: window.location.href,
  });
}
