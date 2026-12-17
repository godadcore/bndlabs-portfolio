import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { bookCallHref } from "../../lib/bookCall";
import { SOCIAL_LINKS } from "../../lib/site";

export default function SignatureClose() {
  const ref = useRef(null);
  const canvasRef = useRef(null);
  const rowRef = useRef(null);
  const progressRef = useRef(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const draw = (progress) => {
      const ratio = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const ink = getComputedStyle(document.documentElement).getPropertyValue("--text").trim() || "#f4f1fb";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "square";
      ctx.lineJoin = "miter";
      const text = "Bodunde Emmanuel";
      ctx.font = `italic 64px "Instrument Serif", "Newsreader", serif`;
      const metrics = ctx.measureText(text);
      const drawWidth = Math.min(width - 24, metrics.width);
      const end = Math.max(0.02, progress);
      ctx.beginPath();
      ctx.moveTo(12, height * 0.62);
      ctx.bezierCurveTo(width * 0.2, height * 0.1, width * 0.45, height * 0.9, width * 0.55 * end + 12, height * 0.45);
      ctx.bezierCurveTo(width * 0.7, height * 0.2, width * 0.85, height * 0.75, 12 + drawWidth * end, height * 0.58);
      ctx.stroke();
      ctx.globalAlpha = Math.min(1, progress * 1.4);
      ctx.fillStyle = ink;
      ctx.fillText(text, 12, height * 0.7);
      ctx.globalAlpha = 1;
    };

    if (reduced) {
      progressRef.current = 1;
      draw(1);
      rowRef.current?.classList.add("is-stamped");
      return undefined;
    }

    let pending = false;
    let raf = 0;
    let lastBucket = -1;

    const read = () => {
      pending = false;
      const node = ref.current;
      if (!node) return;
      const span = Math.max(1, node.offsetHeight * 0.42);
      const next = Math.min(1, Math.max(0, -node.getBoundingClientRect().top / span));
      progressRef.current = next;
      const bucket = Math.round(next * 40);
      if (bucket === lastBucket) return;
      lastBucket = bucket;
      draw(next);
      rowRef.current?.classList.toggle("is-stamped", next > 0.72);
    };

    const onScroll = () => {
      if (pending) return;
      pending = true;
      raf = window.requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <section className="signClose" data-section-end ref={ref} aria-labelledby="sign-title">
      <div className="signStage">
        <p className="meta">One last thing</p>
        <div className="sgStage">
          <canvas ref={canvasRef} className="sgCanvas" aria-hidden="true" />
          <h2 id="sign-title" className="srOnly">Bodunde Emmanuel</h2>
        </div>
        <div className="signRow" ref={rowRef}>
          <p className="signStamp">Open for work</p>
          <div className="signLinks">
            {SOCIAL_LINKS.x ? <a href={SOCIAL_LINKS.x} target="_blank" rel="noreferrer">X</a> : null}
            {SOCIAL_LINKS.linkedin ? <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a> : null}
            <a href={bookCallHref()} target="_blank" rel="noreferrer">Book a call</a>
          </div>
        </div>
      </div>
    </section>
  );
}
