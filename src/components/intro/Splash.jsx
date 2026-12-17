import { useEffect, useMemo, useRef, useState } from "react";
import { isListedProject } from "../../content/departments";
import { projectImage } from "../../lib/media";
import { loadAllProjects } from "../../lib/projectData";

const RUN_MS = 8200;
const HOLD_MS = 600;
const EXIT_MS = 560;
const REDUCED_MS = 1000;
const CARD_COUNT = 14;
const YEAR = new Date().getFullYear();

let dismissedInDocument = false;

function plainTitle(project) {
  return String(project?.title || "").replace(/\s+/g, " ").trim();
}

export default function Splash() {
  const [visible, setVisible] = useState(() => !dismissedInDocument);
  const [leaving, setLeaving] = useState(false);
  const [formed, setFormed] = useState(false);
  const [named, setNamed] = useState(false);
  const [percent, setPercent] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [runId, setRunId] = useState(0);
  const [cards, setCards] = useState([]);
  const closing = useRef(false);
  const cardsRef = useRef([]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    let active = true;
    loadAllProjects()
      .then((items) => {
        if (!active) return;
        const listed = (Array.isArray(items) ? items : []).filter(
          (project) => isListedProject(project) && !project.sample
        );
        const next = listed
          .map((project) => ({
            src: projectImage(project),
            title: plainTitle(project),
          }))
          .filter((item) => item.src)
          .slice(0, CARD_COUNT);
        cardsRef.current = next;
        setCards(next);
      })
      .catch(() => {
        if (active) {
          cardsRef.current = [];
          setCards([]);
        }
      });
    return () => {
      active = false;
    };
  }, [runId]);

  useEffect(() => {
    const replay = () => {
      dismissedInDocument = false;
      closing.current = false;
      setLeaving(false);
      setFormed(false);
      setNamed(false);
      setPercent(0);
      setVisible(true);
      setRunId((value) => value + 1);
    };
    window.addEventListener("bndlabs:replay-intro", replay);
    return () => window.removeEventListener("bndlabs:replay-intro", replay);
  }, []);

  const unlockScroll = () => {
    document.documentElement.classList.remove("is-loading");
    document.body.style.overflow = "";
  };

  useEffect(() => {
    if (!visible) {
      unlockScroll();
      return undefined;
    }
    document.documentElement.classList.add("is-loading");
    document.body.style.overflow = "hidden";
    return () => unlockScroll();
  }, [visible, runId]);

  useEffect(() => {
    if (!visible) return undefined;
    let raf = 0;
    let hold = 0;
    let exit = 0;
    const runFor = reduced ? REDUCED_MS : RUN_MS;
    const started = performance.now();
    const close = () => {
      if (closing.current) return;
      closing.current = true;
      dismissedInDocument = true;
      setLeaving(true);
      try {
        window.__bndSpotifyKick?.();
      } catch {
        /* spotify may not be mounted yet */
      }
      window.dispatchEvent(new Event("bndlabs:intro-done"));
      exit = window.setTimeout(() => {
        unlockScroll();
        setVisible(false);
      }, EXIT_MS);
    };
    const tick = (now) => {
      const next = Math.max(0, Math.min(100, Math.round(((now - started) / runFor) * 100)));
      setPercent(next);
      if (next >= 16) setFormed(true);
      if (next >= 72) setNamed(true);
      if (next < 100) {
        raf = window.requestAnimationFrame(tick);
        return;
      }
      if (reduced) close();
      else hold = window.setTimeout(close, HOLD_MS);
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(hold);
      window.clearTimeout(exit);
    };
  }, [visible, reduced, runId]);

  const finish = () => {
    if (closing.current) return;
    closing.current = true;
    dismissedInDocument = true;
    setLeaving(true);
    try {
      window.__bndSpotifyKick?.();
    } catch {
      /* spotify may not be mounted yet */
    }
    window.dispatchEvent(new Event("bndlabs:intro-done"));
    window.setTimeout(() => {
      unlockScroll();
      setVisible(false);
    }, EXIT_MS);
  };

  useEffect(() => {
    if (!visible) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, runId]);

  const ring = useMemo(() => {
    const count = Math.max(cards.length, 10);
    const source = cards.length
      ? cards
      : Array.from({ length: count }, () => ({ src: "", title: "" }));
    return Array.from({ length: count }, (_, index) => {
      const item = source[index % source.length];
      return {
        key: `${item.src || "blank"}-${index}`,
        src: item.src,
        title: item.title,
        angle: (index / count) * 360,
        delay: index * 40,
      };
    });
  }, [cards]);

  if (!visible) return null;

  return (
    <section
      key={runId}
      className={`splash ringSplash is-fullbleed${leaving ? " is-leaving" : ""}${formed ? " is-formed" : ""}${named ? " is-named" : ""}${reduced ? " is-reduced" : ""}`}
      role="dialog"
      aria-label="Introduction"
      aria-modal="true"
      onClick={finish}
    >
      <div className="ringStage" aria-hidden="true">
        <div className="ringViewport is-web">
          <p className="ringYear">{YEAR}</p>
          <p className="ringMeta">
            {cards.length || "—"} {cards.length === 1 ? "project" : "projects"}
          </p>

          <div className="ringScene">
            <div className="ringSpin">
              {ring.map((card) => (
                <article
                  key={card.key}
                  className={`ringCard${card.src ? "" : " is-blank"}`}
                  style={{
                    "--a": `${card.angle}deg`,
                    "--delay": `${card.delay}ms`,
                  }}
                >
                  <div className="ringCardFace">
                    {card.src ? <img src={card.src} alt="" /> : <span />}
                    {card.title ? <strong>{card.title}</strong> : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="ringHud">
        {!named ? (
          <p className="spCount" aria-live="polite">
            {percent}
            <span>%</span>
          </p>
        ) : (
          <div className="spName">
            <p>I design the product, then I build the software.</p>
            <p className="spSub">Product designer · Software engineer</p>
          </div>
        )}
        <button type="button" className="spSkip" onClick={finish}>
          Tap anywhere to skip
        </button>
      </div>

      <div className="srOnly" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        Loading {percent}%
      </div>
    </section>
  );
}
