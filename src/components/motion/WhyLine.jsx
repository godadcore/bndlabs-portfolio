import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { RESUME_HREF, WHY_PREVIEW, WHY_REEL } from "../../content/homeStrengths";
import TagSandbox from "../geo/TagSandbox";
import SectionDivider from "./SectionDivider";

const WORDS = "My strength lies in simplifying complexity, connecting user needs with business goals, and turning them into intuitive products I design and build myself.".split(" ");

export default function WhyLine() {
  const ref = useRef(null);
  const videoRef = useRef(null);
  const wordRefs = useRef([]);
  const litRef = useRef(-1);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.28 });
  const phoneInView = useInView(ref, { amount: 0.2 });
  const [dropped, setDropped] = useState(reduced);
  const [reelReady, setReelReady] = useState(false);

  useEffect(() => {
    if (reduced || inView) setDropped(true);
  }, [reduced, inView]);

  useEffect(() => {
    if (reduced) {
      wordRefs.current.forEach((node) => node?.classList.add("is-on"));
      return undefined;
    }
    const node = ref.current;
    if (!node) return undefined;

    let pending = false;
    let scrollRaf = 0;

    const applyLit = (nextLit) => {
      if (nextLit === litRef.current) return;
      litRef.current = nextLit;
      wordRefs.current.forEach((el, index) => {
        if (!el) return;
        el.classList.toggle("is-on", index < nextLit);
      });
    };

    const read = () => {
      pending = false;
      const span = Math.max(1, node.offsetHeight - window.innerHeight * 0.5);
      const top = node.getBoundingClientRect().top;
      const progress = Math.min(1, Math.max(0, -top / span));
      applyLit(Math.round(progress * WORDS.length));
    };

    const onScroll = () => {
      if (pending) return;
      pending = true;
      scrollRaf = window.requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(scrollRaf);
    };
  }, [reduced]);

  useEffect(() => {
    if (reduced || !phoneInView) return undefined;
    setReelReady(true);
    const video = videoRef.current;
    if (!video) return undefined;
    const play = () => {
      video.play().catch(() => {
        /* autoplay can wait for gesture */
      });
    };
    play();
    return () => {
      video.pause();
    };
  }, [phoneInView, reduced, reelReady]);

  return (
    <section className={`whyPin${reduced ? " is-still" : ""}${dropped ? " is-dropped" : ""}`} id="about" data-section-end ref={ref} aria-labelledby="why-title">
      <div className="mercyShell geoPack">
        <div className="whySticky whyCard">
          <p className="meta whyEye">Why me</p>
          <div className="whyLayout is-compact">
            <div className="whyPhone is-fill">
              <div className="whyPhoneScreen">
                {reduced ? (
                  <img src={WHY_PREVIEW} alt="Food app UI design preview" width={540} height={960} loading="lazy" decoding="async" />
                ) : (
                  <video
                    ref={videoRef}
                    className="whyReel"
                    poster={WHY_PREVIEW}
                    muted
                    playsInline
                    loop
                    preload={reelReady ? "metadata" : "none"}
                    autoPlay={reelReady}
                    aria-label="Food app UI design reel"
                  >
                    {reelReady ? <source src={WHY_REEL} type="video/mp4" /> : null}
                  </video>
                )}
              </div>
            </div>
            <div className="whyCopy">
              <h2 id="why-title">
                {WORDS.map((word, index) => (
                  <span
                    key={`${word}-${index}`}
                    ref={(node) => {
                      wordRefs.current[index] = node;
                    }}
                  >
                    {word}{" "}
                  </span>
                ))}
              </h2>
              <a className="liquid is-line whyResume" href={RESUME_HREF} target="_blank" rel="noreferrer" data-cursor="hover">
                View my résumé
              </a>
              {dropped ? (
                <div className="whyTags">
                  <TagSandbox height={240} />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
      <div className="whyScrub" aria-hidden="true" />
      <SectionDivider />
    </section>
  );
}
