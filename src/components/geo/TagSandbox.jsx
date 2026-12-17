import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { useReducedMotion } from "motion/react";
import { HOME_STRENGTHS } from "../../content/homeStrengths";

const TONES = ["violet", "lime", "cyan", "coral", "amber", "ink", "paper", "lilac"];

export const DEFAULT_TAGS = HOME_STRENGTHS.map((item, index) => ({
  t: item.label,
  v: TONES[index % TONES.length],
}));

const MAX_V = 26;
const MAX_AV = 0.28;
const SCATTER_R = 130;

/** Matter tags: drag-to-throw + kinetic mouse scatter. No hint copy. */
export default function TagSandbox({ tags = DEFAULT_TAGS, height = 420 }) {
  const reduce = useReducedMotion();
  const fieldRef = useRef(null);
  const els = useRef([]);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reduce) return undefined;
    const field = fieldRef.current;
    if (!field) return undefined;

    const { Engine, Bodies, Body, Composite, Constraint } = Matter;
    const engine = Engine.create({ gravity: { x: 0, y: 1.1, scale: 0.001 }, positionIterations: 8 });
    const world = engine.world;

    let W = field.clientWidth;
    let H = field.clientHeight;
    let walls = [];

    const buildWalls = () => {
      Composite.remove(world, walls);
      const t = 300;
      const o = { isStatic: true, friction: 0.5 };
      walls = [
        Bodies.rectangle(W / 2, H + t / 2, W + t * 2, t, o),
        Bodies.rectangle(-t / 2, H / 2 - 400, t, H + 1200, o),
        Bodies.rectangle(W + t / 2, H / 2 - 400, t, H + 1200, o),
        Bodies.rectangle(W / 2, -1000, W + t * 2, t, o),
      ];
      Composite.add(world, walls);
    };
    buildWalls();

    field.querySelectorAll(".tag").forEach((el) => {
      el.style.visibility = "hidden";
    });
    const nodes = els.current.filter(Boolean);
    const sizes = nodes.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }));
    const bodies = nodes.map((_, i) => {
      const { w, h } = sizes[i];
      const b = Bodies.rectangle(
        w / 2 + 12 + Math.random() * Math.max(1, W - w - 24),
        -h - i * 80,
        w,
        h,
        {
          restitution: 0.32,
          friction: 0.45,
          frictionAir: 0.012,
          density: 0.002,
          angle: (Math.random() - 0.5) * 0.7,
        },
      );
      Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.1);
      return b;
    });
    Composite.add(world, bodies);

    const sync = () => {
      bodies.forEach((b, i) => {
        const el = nodes[i];
        const { w, h } = sizes[i];
        el.style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
        el.style.visibility = "visible";
      });
    };

    let raf = 0;
    let last = 0;
    let running = false;
    const tick = (now) => {
      const dt = Math.min(32, now - last);
      last = now;
      Engine.update(engine, dt);
      for (const b of bodies) {
        const sp = Math.hypot(b.velocity.x, b.velocity.y);
        if (sp > MAX_V) Body.setVelocity(b, { x: (b.velocity.x * MAX_V) / sp, y: (b.velocity.y * MAX_V) / sp });
        if (Math.abs(b.angularVelocity) > MAX_AV) {
          Body.setAngularVelocity(b, Math.sign(b.angularVelocity) * MAX_AV);
        }
      }
      sync();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.05 });
    io.observe(field);

    const local = (e) => {
      const r = field.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    let grab = null;
    let lastP = null;

    const onDown = (e) => {
      const idx = nodes.findIndex((n) => n.contains(e.target));
      if (idx < 0) return;
      const p = local(e);
      const b = bodies[idx];
      const dx = p.x - b.position.x;
      const dy = p.y - b.position.y;
      const c = Math.cos(-b.angle);
      const s = Math.sin(-b.angle);
      grab = Constraint.create({
        pointA: p,
        bodyB: b,
        pointB: { x: dx * c - dy * s, y: dx * s + dy * c },
        stiffness: 0.18,
        damping: 0.12,
        length: 0,
      });
      Composite.add(world, grab);
      field.setPointerCapture(e.pointerId);
    };
    const release = () => {
      if (grab) {
        Composite.remove(world, grab);
        grab = null;
      }
    };
    const scatter = (p, speed) => {
      for (const b of bodies) {
        const dx = b.position.x - p.x;
        const dy = b.position.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d > SCATTER_R || d < 0.001) continue;
        const f = 1 - d / SCATTER_R;
        const imp = (1.4 + Math.min(speed, 50) * 0.3) * f;
        Body.setVelocity(b, {
          x: b.velocity.x + (dx / d) * imp,
          y: b.velocity.y + (dy / d) * imp - 0.5 * f,
        });
        Body.setAngularVelocity(b, b.angularVelocity + (Math.random() - 0.5) * 0.09 * f);
      }
    };
    const onMove = (e) => {
      const p = local(e);
      const sp = lastP ? Math.hypot(p.x - lastP.x, p.y - lastP.y) : 0;
      lastP = p;
      if (grab) {
        grab.pointA = p;
        return;
      }
      scatter(p, sp);
    };

    field.addEventListener("pointerdown", onDown);
    field.addEventListener("pointermove", onMove);
    field.addEventListener("pointerup", release);
    field.addEventListener("pointercancel", release);

    const ro = new ResizeObserver(() => {
      W = field.clientWidth;
      H = field.clientHeight;
      buildWalls();
    });
    ro.observe(field);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      field.removeEventListener("pointerdown", onDown);
      field.removeEventListener("pointermove", onMove);
      field.removeEventListener("pointerup", release);
      field.removeEventListener("pointercancel", release);
      Composite.clear(world, false);
      Engine.clear(engine);
    };
  }, [reduce, run, tags]);

  if (reduce) {
    return (
      <ul className="tag-static">
        {tags.map((t) => (
          <li key={t.t} className={`tag tag--${t.v}`}>{t.t}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className="tags-wrap">
      <div className="tags-field" ref={fieldRef} style={{ height }} data-cursor="drag">
        <button
          type="button"
          className="tags-reset"
          aria-label="Reset pile"
          title="Reset pile"
          onClick={() => setRun((n) => n + 1)}
          data-cursor="hover"
        >
          <i className="fi fi-rs-refresh" aria-hidden="true" />
        </button>
        {tags.map((t, i) => (
          <div
            key={`${run}-${t.t}`}
            ref={(el) => {
              els.current[i] = el;
            }}
            className={`tag tag--${t.v}`}
          >
            {t.t}
          </div>
        ))}
      </div>
    </div>
  );
}
