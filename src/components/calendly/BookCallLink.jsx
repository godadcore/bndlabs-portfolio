import { bookCallHref, hasCalendly } from "../../lib/bookCall";
import { useSiteSettings } from "../../providers/siteSettingsContext";
import { loadCalendlyAssets, openCalendlyPopup } from "./CalendlyEmbed";

/**
 * Book a call CTA — opens Calendly popup when configured, else WhatsApp fallback.
 */
export default function BookCallLink({
  className = "liquid is-solid",
  children = "Book a call",
  ...rest
}) {
  const settings = useSiteSettings();
  const href = bookCallHref(settings);
  const calendly = hasCalendly(settings);

  return (
    <a
      className={className}
      href={href}
      target="_blank"
      rel="noreferrer"
      data-cursor="hover"
      onMouseEnter={calendly ? loadCalendlyAssets : undefined}
      onFocus={calendly ? loadCalendlyAssets : undefined}
      onClick={(event) => {
        if (!calendly) return;
        event.preventDefault();
        openCalendlyPopup(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
