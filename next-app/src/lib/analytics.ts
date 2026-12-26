/**
 * Lead & conversion tracking — sends each event to Google Analytics 4 (gtag)
 * and the Meta (Facebook) Pixel. Safe to call anywhere on the client: if a
 * tool isn't loaded (e.g. GA ID not configured, ad-blocker), it silently no-ops.
 */

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export type LeadChannel = 'whatsapp' | 'phone' | 'email' | 'quote_form';

/** Maps our lead channels to Meta Pixel standard events. */
const FB_EVENT: Record<LeadChannel, string> = {
  whatsapp: 'Contact',
  phone: 'Contact',
  email: 'Contact',
  quote_form: 'Lead',
};

/** GA4 event name per channel. */
const GA_EVENT: Record<LeadChannel, string> = {
  whatsapp: 'whatsapp_click',
  phone: 'phone_click',
  email: 'email_click',
  quote_form: 'quote_form_submit',
};

export function trackEvent(name: string, params: Params = {}) {
  if (typeof window === 'undefined') return;
  try {
    window.gtag?.('event', name, params);
  } catch {
    /* never break the UI because of analytics */
  }
}

export function trackLead(channel: LeadChannel, params: Params = {}) {
  if (typeof window === 'undefined') return;
  const payload: Params = {
    lead_channel: channel,
    page_path: window.location.pathname,
    ...params,
  };

  // GA4: one specific event per channel + the standard "generate_lead"
  // (generate_lead is what you mark as a Key Event / conversion in GA4).
  trackEvent(GA_EVENT[channel], payload);
  trackEvent('generate_lead', payload);

  try {
    window.fbq?.('track', FB_EVENT[channel], { content_category: channel, ...payload });
  } catch {
    /* ignore */
  }
}
