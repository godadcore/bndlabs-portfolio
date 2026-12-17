import { SOCIAL_LINKS, getFallbackSiteSettings } from "./site";
import { sanitizeExternalUrl } from "./urlSecurity.js";

const NOTE = "Hi Bodunde, I would like to book a call about a project.";

/** Prefer Calendly for Book a call. WhatsApp only if Calendly is empty. */
export function bookCallHref(siteData) {
  const fromSite = sanitizeExternalUrl(siteData?.calendly || siteData?.socialLinks?.calendly || "");
  const fromSettings = sanitizeExternalUrl(getFallbackSiteSettings()?.calendly || "");
  const calendly = fromSite || fromSettings;
  if (calendly) return calendly;

  const base = SOCIAL_LINKS.whatsapp || "https://wa.me/2349052321666";
  try {
    const url = new URL(base);
    if (!url.searchParams.has("text")) url.searchParams.set("text", NOTE);
    return url.toString();
  } catch {
    return `https://wa.me/2349052321666?text=${encodeURIComponent(NOTE)}`;
  }
}

export function hasCalendly(siteData) {
  return Boolean(
    sanitizeExternalUrl(siteData?.calendly || siteData?.socialLinks?.calendly || "") ||
      sanitizeExternalUrl(getFallbackSiteSettings()?.calendly || "")
  );
}
