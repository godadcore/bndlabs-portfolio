import { useCallback, useEffect, useRef, useState } from "react";
import { bookCallHref, hasCalendly } from "../../lib/bookCall";
import { sanitizeExternalUrl } from "../../lib/urlSecurity.js";
import { useSiteSettings } from "../../providers/siteSettingsContext";
import { CALENDLY_OPEN_EVENT } from "./calendlyEvents";
import "./calendly-modal.css";

/**
 * Site-wide Calendly modal.
 * The iframe stays mounted after first open so closing and reopening
 * (without a reload) continues from the same step.
 */
export default function CalendlyModal() {
  const settings = useSiteSettings();
  const defaultUrl = hasCalendly(settings) ? bookCallHref(settings) : "";
  const [open, setOpen] = useState(false);
  const [src, setSrc] = useState("");
  const frameRef = useRef(null);
  const closeBtnRef = useRef(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onOpen = (event) => {
      const next = sanitizeExternalUrl(event?.detail?.url || defaultUrl);
      if (!next) return;
      setSrc((current) => current || next);
      setOpen(true);
    };

    window.addEventListener(CALENDLY_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CALENDLY_OPEN_EVENT, onOpen);
  }, [defaultUrl]);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKey = (event) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [close, open]);

  if (!src && !open) return null;

  return (
    <div
      className={`calendlyModal${open ? " is-open" : ""}`}
      hidden={!open && !src}
      aria-hidden={!open}
    >
      <button
        type="button"
        className="calendlyModalBackdrop"
        aria-label="Close booking calendar"
        tabIndex={open ? 0 : -1}
        onClick={close}
      />
      <div
        className="calendlyModalPanel"
        role="dialog"
        aria-modal="true"
        aria-label="Book a call"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="calendlyModalHead">
          <div>
            <p className="meta">Schedule</p>
            <strong>Book a call</strong>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="calendlyModalClose"
            aria-label="Close"
            onClick={close}
          >
            Close
          </button>
        </header>
        {src ? (
          <iframe
            ref={frameRef}
            className="calendlyModalFrame"
            title="Calendly booking calendar"
            src={src}
            loading="eager"
          />
        ) : null}
      </div>
    </div>
  );
}
