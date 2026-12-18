export const CALENDLY_OPEN_EVENT = "bndlabs:calendly-open";

export function openCalendlyModal(url) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(CALENDLY_OPEN_EVENT, {
      detail: { url: String(url || "").trim() },
    })
  );
}
