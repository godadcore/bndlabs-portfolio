import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

const STEP = 100;

/** Side hatch rails — RAF + direct DOM, no React scroll state. */
export default function ScrollRulers() {
  const reduced = useReducedMotion();
  const rootRef = useRef(null);
  const leftTrack = useRef(null);
  const rightTrack = useRef(null);
  const leftLabel = useRef(null);
  const rightLabel = useRef(null);

  useEffect(() => {
    if (reduced) return undefined;

    let raf = 0;
    let pending = false;
    let lastY = -1;

    const paint = () => {
      pending = false;
      const y = window.scrollY || 0;
      if (y === lastY) return;
      lastY = y;

      const mid = Math.round(y + window.innerHeight / 2);
      const shift = -(y % STEP);
      if (leftTrack.current) leftTrack.current.style.transform = `translate3d(0, ${shift}px, 0)`;
      if (rightTrack.current) rightTrack.current.style.transform = `translate3d(0, ${shift}px, 0)`;
      const label = String(Math.round(mid / STEP) * STEP);
      if (leftLabel.current) leftLabel.current.textContent = label;
      if (rightLabel.current) rightLabel.current.textContent = label;
    };

    const onScroll = () => {
      if (pending) return;
      pending = true;
      raf = window.requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className={`scrollRulers${reduced ? " is-still" : ""}`} aria-hidden="true">
      <div className="rulerRail is-left">
        <div className="rulerTrack" ref={leftTrack} />
        <span className="rulerPos">
          <i ref={leftLabel}>0</i>
          <span className="rulerMark" aria-hidden />
        </span>
      </div>
      <div className="rulerRail is-right">
        <div className="rulerTrack" ref={rightTrack} />
        <span className="rulerPos">
          <i ref={rightLabel}>0</i>
          <span className="rulerMark" aria-hidden />
        </span>
      </div>
    </div>
  );
}
