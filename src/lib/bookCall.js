import { SOCIAL_LINKS } from "./site";

const NOTE = "Hi Bodunde, I would like to book a call about a project.";

export function bookCallHref() {
  const base = SOCIAL_LINKS.whatsapp || "https://wa.me/2349052321666";
  try {
    const url = new URL(base);
    if (!url.searchParams.has("text")) url.searchParams.set("text", NOTE);
    return url.toString();
  } catch {
    return `https://wa.me/2349052321666?text=${encodeURIComponent(NOTE)}`;
  }
}
