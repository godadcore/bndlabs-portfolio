import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { bookCallHref } from "../../lib/bookCall";
import { CONTACT_EMAIL, PERSON_NAME, SOCIAL_LINKS } from "../../lib/site";
import SectionDivider from "./SectionDivider";

const PORTRAIT = "/home-hero-portrait.webp";
const EMAIL = CONTACT_EMAIL;

function LinkedInLogo() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function XLogo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.879L1.254 2.25H8.08l4.258 5.686L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function ContactBadge() {
  const stage = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(stage, { once: true, amount: 0.35 });
  const [dropped, setDropped] = useState(Boolean(reduce));
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [copied, setCopied] = useState(false);
  const pointer = useRef(null);

  useEffect(() => {
    if (reduce || inView) setDropped(true);
  }, [reduce, inView]);

  const copyMail = async () => {
    try {
      await navigator.clipboard?.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const onPointerDown = (event) => {
    if (event.button != null && event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointer.current = {
      id: event.pointerId,
      ox: event.clientX - drag.x,
      oy: event.clientY - drag.y,
    };
  };

  const onPointerMove = (event) => {
    if (!pointer.current || pointer.current.id !== event.pointerId) return;
    const nx = event.clientX - pointer.current.ox;
    const ny = event.clientY - pointer.current.oy;
    setDrag({
      x: Math.max(-48, Math.min(48, nx)),
      y: Math.max(-24, Math.min(72, ny)),
    });
  };

  const onPointerUp = (event) => {
    if (!pointer.current || pointer.current.id !== event.pointerId) return;
    pointer.current = null;
    setDrag({ x: 0, y: 0 });
  };

  return (
    <section className="ctaSec" id="contact" data-section-end aria-labelledby="cta-title">
      <div className="mercyShell ctaCard">
        <div className="ctaCopy">
          <p className="meta">Your next teammate</p>
          <h2 id="cta-title">
            The badge is ready. <span className="ctaDim">I just need a team to join.</span>
          </h2>
          <p className="secLead">
            Full-time, contract or freelance. I show up with ideas, the right questions, and the craft to ship them.
          </p>
          <div className="ctaLinks">
            <a className="liquid is-solid" href={bookCallHref()} target="_blank" rel="noreferrer" data-cursor="hover">
              Book a call
            </a>
            <a className="liquid is-line" href={`mailto:${EMAIL}`} data-cursor="hover">
              Email me
            </a>
          </div>
          <p className="ctaMeta">
            <button type="button" className="ctaText" onClick={copyMail} data-cursor="hover">
              {copied ? "Copied" : "Copy email"}
            </button>
          </p>
          <p className="ctaNote">Usually reply within two days</p>
        </div>

        <div className={`bdStage${dropped ? " is-dropped" : ""}`} ref={stage}>
          <div className="bdSlot" aria-hidden="true">
            <span className="bdGeoWeb" />
          </div>
          <motion.div
            className="bdHang"
            initial={reduce ? false : { y: -220, rotate: -18, opacity: 0 }}
            animate={
              dropped
                ? { y: 0, rotate: [-18, 8, -4, 2, 0], opacity: 1 }
                : { y: -220, rotate: -18, opacity: 0 }
            }
            transition={
              reduce
                ? { duration: 0 }
                : { duration: 1.05, times: [0, 0.45, 0.68, 0.86, 1], ease: [0.22, 1, 0.36, 1] }
            }
            style={{ x: drag.x, y: drag.y }}
          >
            <div
              className="bdCard"
              role="group"
              aria-label={`${PERSON_NAME} badge`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              <img src={PORTRAIT} alt="" draggable={false} />
              <div className="bdCardCopy">
                <strong>{PERSON_NAME}</strong>
                <span>Product · Software</span>
              </div>
              <div className="bdSocial" aria-label="Profiles">
                {SOCIAL_LINKS.linkedin ? (
                  <a
                    href={SOCIAL_LINKS.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="hover"
                    aria-label="LinkedIn"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    <LinkedInLogo />
                  </a>
                ) : null}
                {SOCIAL_LINKS.x ? (
                  <a
                    href={SOCIAL_LINKS.x}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="hover"
                    aria-label="X"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    <XLogo />
                  </a>
                ) : null}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      <SectionDivider />
    </section>
  );
}
