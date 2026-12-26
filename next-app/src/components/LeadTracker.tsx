"use client";

import { useEffect } from 'react';
import { trackLead, type LeadChannel } from '@/lib/analytics';

/**
 * One global click listener that detects every WhatsApp / phone / email link
 * on the site (current and future) and records it as a lead. This avoids
 * editing every button and works for links rendered by server components.
 */
function channelFor(href: string): LeadChannel | null {
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|(www\.)?whatsapp\.com)/i.test(href)) return 'whatsapp';
  if (href.toLowerCase().startsWith('tel:')) return 'phone';
  if (href.toLowerCase().startsWith('mailto:')) return 'email';
  return null;
}

export default function LeadTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      const channel = channelFor(href);
      if (!channel) return;

      const label = (anchor.getAttribute('aria-label') || anchor.textContent || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 80);

      // WhatsApp links built from the quote cart contain a multi-line item list.
      const isCartQuote = channel === 'whatsapp' && /%0A/i.test(href);

      trackLead(channel, {
        link_text: label || undefined,
        lead_type: isCartQuote ? 'quote_cart' : 'direct_contact',
      });
    };

    // capture phase: fires even if a component stops propagation
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
