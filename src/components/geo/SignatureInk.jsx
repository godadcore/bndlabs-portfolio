import { useEffect, useRef } from "react";
import { SIGNATURE_PATHS } from "../../content/signaturePaths";
import { PERSON_NAME } from "../../lib/site";

const WRITE_MS = 5200;
const VIEW = { w: 596, h: 54 };

/**
 * Mercy-style ink signature: SVG strokes → particles, write-on, pen tip,
 * pointer scatter / dissolve. Reduced-motion skips to the finished ink.
 */
export default function SignatureInk({ reduce = false, active = false, onDone }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const geoRef = useRef(null);
  const penRef = useRef(null);
  const shadowRef = useRef(null);
  const doneOnce = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (reduce) {
      if (!doneOnce.current) {
        doneOnce.current = true;
        onDoneRef.current?.();
      }
      return undefined;
    }
    if (!active) return undefined;

    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const geo = geoRef.current;
    const pen = penRef.current;
    const shadow = shadowRef.current;
    if (!stage || !canvas || !geo) return undefined;

    const ctx = canvas.getContext("2d", { alpha: true });
    const pathNodes = [...geo.querySelectorAll("path")];
    if (!pathNodes.length) return undefined;

    const inkLight = ["#1a1524", "#2a2540", "#4c1d95"];
    const inkDark = ["#f4f1fb", "#d4cce8", "#c4b6f5"];
    let palette = document.documentElement.dataset.theme === "dark" ? inkDark : inkLight;

    let built = false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let pathX = new Float32Array(0);
    let pathY = new Float32Array(0);
    let pathDist = new Float32Array(0);
    let pathLen = 1;
    let count = 0;
    let homeX = new Float32Array(0);
    let homeY = new Float32Array(0);
    let curX = new Float32Array(0);
    let curY = new Float32Array(0);
    let velX = new Float32Array(0);
    let velY = new Float32Array(0);
    let appear = new Float32Array(0);
    let tint = new Uint8Array(0);

    let progress = 0;
    let writing = false;
    let mouseX = -9999;
    let mouseY = -9999;
    let mouseAt = 0;
    let penX = 0;
    let penY = 0;
    let penReady = false;
    let raf = 0;
    let last = performance.now();
    let inView = false;
    let resizeTimer = 0;

    const themeObs = new MutationObserver(() => {
      palette = document.documentElement.dataset.theme === "dark" ? inkDark : inkLight;
      kick();
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    function build() {
      if (stage.clientWidth < 120) return false;
      built = true;
      width = stage.clientWidth;
      const pad = 28;
      const scale = (width - pad * 2) / VIEW.w;
      height = Math.round(VIEW.h * scale + pad * 2);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      stage.style.height = `${height}px`;

      const mapX = (x) => x * scale + pad;
      const mapY = (y) => y * scale + pad;

      const px = [];
      const py = [];
      const pd = [];
      let walked = 0;
      pathNodes.forEach((node) => {
        const len = node.getTotalLength();
        const step = Math.max(0.8, 1.4 / scale);
        for (let d = 0; d <= len; d += step) {
          const pt = node.getPointAtLength(d);
          px.push(mapX(pt.x));
          py.push(mapY(pt.y));
          pd.push(walked + d * scale);
        }
        walked += len * scale;
      });
      pathX = Float32Array.from(px);
      pathY = Float32Array.from(py);
      pathDist = Float32Array.from(pd);
      pathLen = Math.max(1, walked);

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d");
      octx.lineCap = "round";
      octx.lineJoin = "round";
      octx.strokeStyle = "#000";
      SIGNATURE_PATHS.forEach((d) => {
        octx.setTransform(scale, 0, 0, scale, pad, pad);
        octx.lineWidth = (width < 640 ? 2.6 : 3.1) / scale;
        octx.stroke(new Path2D(d));
      });

      const pixels = octx.getImageData(0, 0, width, height).data;
      const step = width < 640 ? 1.7 : 2.1;
      const cell = 6;
      const buckets = new Map();
      for (let i = 0; i < pathX.length; i += 1) {
        const key = ((pathX[i] / cell) | 0) * 4096 + ((pathY[i] / cell) | 0);
        const list = buckets.get(key);
        if (list) list.push(i);
        else buckets.set(key, [i]);
      }

      const sx = [];
      const sy = [];
      const sd = [];
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          if (pixels[(((y | 0) * width + (x | 0)) * 4) + 3] < 128) continue;
          const cx = (x / cell) | 0;
          const cy = (y / cell) | 0;
          let best = 1e9;
          let dist = 0;
          for (let oy = -1; oy <= 1; oy += 1) {
            for (let ox = -1; ox <= 1; ox += 1) {
              const hits = buckets.get((cx + ox) * 4096 + (cy + oy));
              if (!hits) continue;
              for (const idx of hits) {
                const dx = pathX[idx] - x;
                const dy = pathY[idx] - y;
                const score = dx * dx + dy * dy;
                if (score < best) {
                  best = score;
                  dist = pathDist[idx];
                }
              }
            }
          }
          sx.push(x + (Math.random() - 0.5) * 0.55);
          sy.push(y + (Math.random() - 0.5) * 0.55);
          sd.push(dist);
        }
      }

      count = sx.length;
      homeX = Float32Array.from(sx);
      homeY = Float32Array.from(sy);
      curX = Float32Array.from(sx);
      curY = Float32Array.from(sy);
      velX = new Float32Array(count);
      velY = new Float32Array(count);
      appear = Float32Array.from(sd);
      tint = Uint8Array.from({ length: count }, () => {
        const r = Math.random();
        if (r < 0.55) return 0;
        if (r < 0.85) return 1;
        return 2;
      });
      return true;
    }

    function nearestPathIndex(dist) {
      let lo = 0;
      let hi = pathDist.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (pathDist[mid] < dist) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    }

    function frame() {
      raf = 0;
      if (!built) return;
      const now = performance.now();
      const dt = Math.min(50, now - last);
      last = now;

      if (writing && progress < 1) {
        progress = Math.min(1, progress + dt / WRITE_MS);
      }

      const revealed = progress * pathLen;
      let moving = false;
      const radius = width < 640 ? 42 : 58;
      const radius2 = radius * radius;
      const mouseHot = now - mouseAt < 1200;

      for (let i = 0; i < count; i += 1) {
        if (appear[i] > revealed) continue;
        let ax = (homeX[i] - curX[i]) * 0.06;
        let ay = (homeY[i] - curY[i]) * 0.06;
        if (mouseHot) {
          const dx = curX[i] - mouseX;
          const dy = curY[i] - mouseY;
          const d2 = dx * dx + dy * dy;
          if (d2 < radius2) {
            const dist = Math.sqrt(d2) || 1;
            const push = (1 - dist / radius) * 2.35;
            ax += (dx / dist) * push + (Math.random() - 0.5) * 1.3;
            ay += (dy / dist) * push + (Math.random() - 0.5) * 1.3;
          }
        }
        velX[i] = (velX[i] + ax) * 0.82;
        velY[i] = (velY[i] + ay) * 0.82;
        curX[i] += velX[i];
        curY[i] += velY[i];
        if (!moving && (Math.abs(velX[i]) > 0.02 || Math.abs(velY[i]) > 0.02)) moving = true;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const size = width < 640 ? 1.85 : 2.25;
      for (let layer = 0; layer < 3; layer += 1) {
        ctx.fillStyle = palette[layer];
        ctx.beginPath();
        for (let i = 0; i < count; i += 1) {
          if (tint[i] !== layer || appear[i] > revealed) continue;
          const fade = Math.min(1, (revealed - appear[i]) / 36);
          const s = size * fade;
          ctx.rect(curX[i] - s / 2, curY[i] - s / 2, s, s);
        }
        ctx.fill();
      }

      const tip = nearestPathIndex(revealed);
      const targetX = pathX[Math.min(tip, pathX.length - 1)] ?? 28;
      const targetY = pathY[Math.min(tip, pathY.length - 1)] ?? 28;
      if (!penReady) {
        penX = targetX;
        penY = targetY;
        penReady = true;
      }
      /* Smooth follow — tip leads, biro sits to the right */
      penX += (targetX - penX) * 0.28;
      penY += (targetY - penY) * 0.28;

      const done = progress > 0.995;
      stage.classList.toggle("is-done", done);
      if (done && !doneOnce.current) {
        doneOnce.current = true;
        onDoneRef.current?.();
      }

      const speed = Math.hypot(targetX - penX, targetY - penY);
      const lift = Math.min(1, speed / 24);
      const tilt = Math.max(-5, Math.min(5, (targetX - penX) * 0.14));
      const transform = `translate(${penX.toFixed(1)}px, ${penY.toFixed(1)}px)`;
      if (pen) {
        pen.style.setProperty("--lift", lift.toFixed(3));
        pen.style.setProperty("--tilt", tilt.toFixed(2));
        pen.style.transform = transform;
      }
      if (shadow) {
        shadow.style.setProperty("--lift", lift.toFixed(3));
        shadow.style.transform = transform;
      }

      const penMoving = Math.abs(targetX - penX) + Math.abs(targetY - penY) > 0.3;
      if (inView && (writing && progress < 1 || moving || mouseHot || penMoving)) {
        raf = requestAnimationFrame(frame);
      }
    }

    function kick() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function rebuild() {
      if (build()) kick();
    }

    const onMove = (event) => {
      const box = canvas.getBoundingClientRect();
      mouseX = event.clientX - box.left;
      mouseY = event.clientY - box.top;
      mouseAt = performance.now();
      kick();
    };
    const onLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (built) rebuild();
      }, 180);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", kick, { passive: true });

    const viewObs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          if (!built) rebuild();
          kick();
        }
      },
      { rootMargin: "480px 0px" },
    );
    viewObs.observe(stage);

    const startObs = new IntersectionObserver(
      ([entry], obs) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        window.setTimeout(() => {
          writing = true;
          last = performance.now();
          kick();
        }, 280);
      },
      { threshold: 0.45 },
    );
    startObs.observe(stage);

    // If already in view when mounted, start after a tick.
    requestAnimationFrame(() => {
      if (!built) rebuild();
      const rect = stage.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
        writing = true;
        kick();
      }
    });

    return () => {
      themeObs.disconnect();
      viewObs.disconnect();
      startObs.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", kick);
      window.clearTimeout(resizeTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [active, reduce]);

  if (reduce) {
    return (
      <div className="sgInkStage is-reduced" aria-label={PERSON_NAME}>
        <svg className="sgInkStatic" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden="true">
          {SIGNATURE_PATHS.map((d) => (
            <path key={d.slice(0, 24)} d={d} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div className="sgInkStage" ref={stageRef} aria-label={PERSON_NAME}>
      <canvas ref={canvasRef} />
      <svg className="sgInkGeo" ref={geoRef} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden="true">
        {SIGNATURE_PATHS.map((d) => (
          <path key={d.slice(0, 24)} d={d} />
        ))}
      </svg>
      <div className="sgInkShadow" ref={shadowRef} aria-hidden="true" />
      <div className="sgInkPen" ref={penRef} aria-hidden="true">
        <span className="sgInkBiro" />
        <span className="sgInkPenTip" />
      </div>
    </div>
  );
}
