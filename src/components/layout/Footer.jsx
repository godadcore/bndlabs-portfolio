import { useEffect, useState } from "react";
import { PERSON_NAME, SOCIAL_LINKS } from "../../lib/site";

const Ext = () => (
  <svg className="siteFootNe" viewBox="0 0 14 14" aria-hidden="true">
    <path
      d="M4 10 10 4M5 4h5v5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function lagosClock(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  return `Lagos · ${hour}:${minute} WAT`;
}

const SOCIAL = [
  ["LinkedIn", SOCIAL_LINKS.linkedin],
  ["X (Twitter)", SOCIAL_LINKS.x],
].filter(([, href]) => href);

export default function Footer() {
  const year = new Date().getFullYear();
  const [clock, setClock] = useState(() => lagosClock());

  useEffect(() => {
    const tick = () => setClock(lagosClock());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="siteFoot">
      <div className="siteFootBar">
        <p>
          © {year} {PERSON_NAME} <span className="siteFootDot">·</span>{" "}
          <span data-clock="">{clock}</span>
        </p>
        <p className="siteFootLinks">
          {SOCIAL.map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer">
              {label}
              <Ext />
            </a>
          ))}
        </p>
        <button
          type="button"
          className="siteFootUp"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          Back to top
          <svg viewBox="0 0 14 14" aria-hidden="true">
            <path
              d="M7 11.5V2.5M3 6.5l4-4 4 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </footer>
  );
}
