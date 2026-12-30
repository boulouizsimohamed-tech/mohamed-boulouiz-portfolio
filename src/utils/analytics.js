import { track } from '@vercel/analytics';

/**
 * Safely send custom analytics events to Vercel Analytics.
 * Never throws in local development or when blocked by content blockers.
 */
export function trackEvent(name, props = {}) {
  try {
    if (typeof window === 'undefined') return;
    track(name, props);
  } catch {
    // Analytics must never interrupt user actions.
  }
}
