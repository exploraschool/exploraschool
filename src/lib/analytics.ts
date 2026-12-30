type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
    dataLayer?: unknown[];
  }
}

/** Fire a GA4 event when Analytics is loaded (cookie consent accepted). */
export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>,
) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag !== "function") return;
  window.gtag("event", name, params ?? {});
}

const COOKIE_CONSENT_ACCEPTED_EVENT = "explora-cookies-accepted";

/** Fire now, or once more after the visitor accepts analytics cookies. */
export function trackEventWhenReady(
  name: string,
  params?: Record<string, string | number | boolean>,
) {
  if (typeof window === "undefined") return () => {};
  if (typeof window.gtag === "function") {
    trackEvent(name, params);
    return () => {};
  }

  function onAccept() {
    trackEvent(name, params);
    window.removeEventListener(COOKIE_CONSENT_ACCEPTED_EVENT, onAccept);
  }

  window.addEventListener(COOKIE_CONSENT_ACCEPTED_EVENT, onAccept);
  return () => window.removeEventListener(COOKIE_CONSENT_ACCEPTED_EVENT, onAccept);
}

export function isWhatsAppHref(href: string) {
  return /(?:whatsapp\.com|wa\.me)/i.test(href);
}
