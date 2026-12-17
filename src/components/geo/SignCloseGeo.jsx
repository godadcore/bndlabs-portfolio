import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import BookCallLink from "../calendly/BookCallLink";
import { bookCallHref } from "../../lib/bookCall";
import { CONTACT_EMAIL } from "../../lib/site";
import { BlockRise } from "./Reveal";
import SignatureInk from "./SignatureInk";

function lagosDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);
}

function lagosStamp(now = new Date()) {
  const date = lagosDate(now);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  return { date, time };
}

/** Red rubber stamp slam + ink imprint (name / product designer / date). */
function RubberStamp({ reduce, signed, imprintDate }) {
  return (
    <div className="sgStampWrap" aria-hidden="true">
      <motion.div
        className="sgImprint"
        initial={reduce ? { opacity: 0.92, scale: 1, rotate: -12 } : { opacity: 0, scale: 0.6, rotate: -18 }}
        animate={
          signed || reduce
            ? { opacity: 0.92, scale: [0.6, 1.08, 0.96, 1], rotate: -12 }
            : { opacity: 0, scale: 0.6, rotate: -18 }
        }
        transition={
          reduce
            ? { duration: 0 }
            : { duration: 0.42, delay: 0.15, times: [0, 0.45, 0.72, 1], ease: [0.16, 1, 0.3, 1] }
        }
      >
        <svg viewBox="0 0 200 200">
          <defs>
            <filter id="sgInkGrain" x="-12%" y="-12%" width="124%" height="124%">
              <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n" />
              <feColorMatrix
                in="n"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.15 1.35"
                result="m"
              />
              <feComposite in="SourceGraphic" in2="m" operator="in" />
            </filter>
            <path id="sgRingPath" d="M100 100 m-72 0 a72 72 0 1 1 144 0 a72 72 0 1 1 -144 0" />
          </defs>
          <g filter="url(#sgInkGrain)" fill="currentColor" stroke="currentColor">
            <circle cx="100" cy="100" r="94" fill="none" strokeWidth="5" />
            <circle cx="100" cy="100" r="84" fill="none" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="52" fill="none" strokeWidth="1.4" />
            <text fontSize="10.5" fontWeight="700" letterSpacing="1.4" stroke="none">
              <textPath href="#sgRingPath" textLength="445">
                BODUNDE EMMANUEL · PRODUCT DESIGNER ·
              </textPath>
            </text>
            <path d="M56 86 H144 M56 120 H144" strokeWidth="1.3" />
            <text x="100" y="100" textAnchor="middle" fontSize="11" fontWeight="800" stroke="none">
              {imprintDate}
            </text>
            <text x="100" y="114" textAnchor="middle" fontSize="9" fontWeight="700" letterSpacing="0.06em" stroke="none">
              LAGOS
            </text>
          </g>
        </svg>
      </motion.div>

      <motion.div
        className="sgRubber"
        initial={
          reduce
            ? { opacity: 0, y: 0, rotate: -18, scale: 1 }
            : { opacity: 0, y: -120, rotate: -38, scale: 1.15 }
        }
        animate={
          signed || reduce
            ? {
                opacity: [0, 1, 1, 0],
                y: [-120, 8, 0, -28],
                rotate: [-38, -8, -14, -22],
                scale: [1.15, 0.94, 1, 1.02],
              }
            : { opacity: 0, y: -120, rotate: -38, scale: 1.15 }
        }
        transition={
          reduce
            ? { duration: 0 }
            : { duration: 0.85, times: [0, 0.38, 0.52, 1], ease: [0.22, 1, 0.36, 1] }
        }
      >
        <svg className="sgRubberSvg" viewBox="0 0 120 140" aria-hidden="true">
          <defs>
            <radialGradient id="sgBall" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ff6b63" />
              <stop offset="55%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#9f1239" />
            </radialGradient>
            <linearGradient id="sgBase" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="50%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#9f1239" />
            </linearGradient>
            <filter id="sgSoft" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="2" dy="6" stdDeviation="4" floodColor="#9f1239" floodOpacity="0.35" />
            </filter>
          </defs>
          <g filter="url(#sgSoft)">
            <ellipse cx="60" cy="128" rx="38" ry="6" fill="#0f172a" opacity="0.18" />
            <rect x="28" y="78" width="64" height="42" rx="8" fill="url(#sgBase)" />
            <rect x="34" y="84" width="52" height="30" rx="4" fill="#881337" opacity="0.35" />
            <rect x="52" y="58" width="16" height="28" rx="4" fill="url(#sgBase)" />
            <circle cx="60" cy="42" r="28" fill="url(#sgBall)" />
            <ellipse cx="48" cy="30" rx="10" ry="6" fill="#fff" opacity="0.45" />
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

export default function SignCloseGeo({
  bookHref = bookCallHref(),
  emailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Let's work together")}`,
}) {
  const reduce = useReducedMotion();
  const stageRef = useRef(null);
  const [writing, setWriting] = useState(Boolean(reduce));
  const [signed, setSigned] = useState(Boolean(reduce));
  const [imprintDate] = useState(() => lagosDate());
  const [stamp] = useState(() => lagosStamp());

  useEffect(() => {
    if (reduce) {
      setWriting(true);
      return undefined;
    }
    const node = stageRef.current;
    if (!node) return undefined;

    const start = () => setWriting(true);
    const rect = node.getBoundingClientRect();
    const alreadyIn =
      rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.1;
    if (alreadyIn) {
      start();
      return undefined;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          start();
          io.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -5% 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <div className={`sgClose${signed ? " is-signed" : ""}`}>
      <p className="meta sgK">One last thing</p>

      <div className="sgStage" ref={stageRef}>
        <SignatureInk
          reduce={Boolean(reduce)}
          active={writing}
          onDone={() => {
            if (!reduce) window.setTimeout(() => setSigned(true), 120);
            else setSigned(true);
          }}
        />
        <RubberStamp reduce={reduce} signed={signed} imprintDate={imprintDate} />
        <div className="sgMeta" aria-label="Signed and stamped">
          <strong className="sgNameStack">
            <span>Bodunde</span>
            <span>Emmanuel</span>
          </strong>
          <span>Product designer / Software designer</span>
          <span>
            Signed · {stamp.date} · Lagos · {stamp.time} WAT
          </span>
        </div>
      </div>

      <BlockRise as="h2" className="sgThanks">
        Thanks for scrolling all the way.
      </BlockRise>
      <p className="sgLede">
        Signed, stamped and ready for the next brief. If it&apos;s yours, let&apos;s make it happen.
      </p>

      <motion.div
        className="sgCtas"
        initial={reduce ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.15, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <BookCallLink className="btn btn--solid">
          Book a call <i />
        </BookCallLink>
        <a className="btn" href={emailHref} data-cursor="hover">
          Email me <i />
        </a>
      </motion.div>
    </div>
  );
}
