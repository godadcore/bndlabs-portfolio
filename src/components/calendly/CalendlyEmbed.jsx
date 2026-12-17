import { useEffect, useId, useRef } from "react";
import { sanitizeExternalUrl } from "../../lib/urlSecurity.js";

const SCRIPT_SRC = "https://assets.calendly.com/assets/external/widget.js";
const STYLE_HREF = "https://assets.calendly.com/assets/external/widget.css";

function ensureCalendlyAssets() {
  if (typeof document === "undefined") return;
  if (!document.querySelector(`link[href="${STYLE_HREF}"]`)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = STYLE_HREF;
    document.head.appendChild(link);
  }
  if (!document.querySelector(`script[src="${SCRIPT_SRC}"]`)) {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    document.body.appendChild(script);
  }
}

export function loadCalendlyAssets() {
  ensureCalendlyAssets();
}

export function openCalendlyPopup(url) {
  const safe = sanitizeExternalUrl(url);
  if (!safe || typeof window === "undefined") return false;
  ensureCalendlyAssets();
  const tryOpen = () => {
    if (window.Calendly?.initPopupWidget) {
      window.Calendly.initPopupWidget({ url: safe });
      return true;
    }
    return false;
  };
  if (tryOpen()) return true;
  window.open(safe, "_blank", "noopener,noreferrer");
  return true;
}

/** Inline Calendly scheduler for Contact / booking surfaces. */
export default function CalendlyEmbed({ url, title = "Book a call", minHeight = 700 }) {
  const hostRef = useRef(null);
  const uid = useId().replace(/:/g, "");
  const safeUrl = sanitizeExternalUrl(url);

  useEffect(() => {
    if (!safeUrl) return undefined;
    ensureCalendlyAssets();

    let tries = 0;
    const mount = () => {
      const host = hostRef.current;
      if (!host || !window.Calendly?.initInlineWidget) {
        if (tries++ < 40) window.setTimeout(mount, 150);
        return;
      }
      host.replaceChildren();
      window.Calendly.initInlineWidget({
        url: safeUrl,
        parentElement: host,
        resize: true,
      });
    };

    mount();
    return () => {
      if (hostRef.current) hostRef.current.replaceChildren();
    };
  }, [safeUrl]);

  if (!safeUrl) return null;

  return (
    <section className="calendlyEmbed" aria-label={title}>
      <header className="calendlyEmbedHead">
        <p className="meta">Schedule</p>
        <strong>{title}</strong>
        <p>Pick a time that works. You’ll get a calendar invite right away.</p>
      </header>
      <div
        ref={hostRef}
        id={`calendly-embed-${uid}`}
        className="calendlyEmbedFrame"
        style={{ minWidth: "320px", height: `${minHeight}px` }}
        tabIndex={-1}
      />
    </section>
  );
}
