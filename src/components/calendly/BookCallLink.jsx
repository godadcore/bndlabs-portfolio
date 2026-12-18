import { bookCallHref, hasCalendly } from "../../lib/bookCall";
import { useSiteSettings } from "../../providers/siteSettingsContext";
import { openCalendlyModal } from "./calendlyEvents";

/**
 * Book a call CTA — opens the site Calendly modal when configured.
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
      data-cursor="hover"
      onClick={(event) => {
        if (!calendly) return;
        event.preventDefault();
        openCalendlyModal(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
