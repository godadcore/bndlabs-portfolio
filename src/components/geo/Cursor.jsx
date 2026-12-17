import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";

/**
 * Fun geometric cursor — small sharp diamond + ink tip.
 * Hover grows a colored square; drag shows a lime chip. Not a giant empty ring.
 */
const SELECTOR = "[data-cursor], a, button, input, textarea, [role='button']";

export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState("default");
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotion();

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const cfg = reduce
    ? { stiffness: 1400, damping: 90, mass: 0.15 }
    : { stiffness: 560, damping: 38, mass: 0.28 };
  const sx = useSpring(x, cfg);
  const sy = useSpring(y, cfg);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const apply = () => {
      setEnabled(mq.matches);
      document.documentElement.classList.toggle("has-cursor", mq.matches);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    const resolve = (target) => {
      const el = target?.closest?.(SELECTOR);
      if (!el) return "default";
      const data = el.dataset?.cursor;
      if (data === "drag" || data === "hover" || data === "text") return data;
      if (el.matches("input, textarea")) return "text";
      return "hover";
    };
    const move = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
      setMode(resolve(event.target));
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    const leave = () => setVisible(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const size = mode === "drag" ? 36 : mode === "hover" ? 22 : mode === "text" ? 3 : 14;
  const h = mode === "text" ? 28 : size;
  const w = mode === "text" ? 3 : size;
  const rotate = mode === "text" ? 0 : 45;
  const scale = pressed ? 0.82 : 1;

  return (
    <>
      <motion.div
        className={`geoCursor geoCursor--${mode}`}
        style={{ x: sx, y: sy, opacity: visible ? 1 : 0 }}
        aria-hidden
      >
        <motion.span
          className="geoCursorFace"
          animate={{ width: w, height: h, rotate, scale }}
          transition={{ type: "spring", stiffness: 640, damping: 34 }}
        />
      </motion.div>
      {mode !== "text" ? (
        <motion.div className="geoCursorTip" style={{ x, y, opacity: visible ? 1 : 0 }} aria-hidden />
      ) : null}
    </>
  );
}
