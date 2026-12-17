import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const PORTRAIT = "/home-hero-portrait.webp";

export default function PortraitPeek() {
  const location = useLocation();
  const [pos, setPos] = useState({ x: 0, y: 0, on: false });

  useEffect(() => {
    const onEnter = (event) => {
      const target = event.target.closest?.("[data-peek]");
      if (!target) return;
      const box = target.getBoundingClientRect();
      setPos({
        x: box.left + box.width / 2,
        y: box.top + box.height / 2,
        on: true,
      });
    };
    const onMove = (event) => {
      const target = event.target.closest?.("[data-peek]");
      if (!target) return;
      setPos({ x: event.clientX, y: event.clientY, on: true });
    };
    const onLeave = (event) => {
      if (event.target.closest?.("[data-peek]") && !event.relatedTarget?.closest?.("[data-peek]")) {
        setPos((current) => ({ ...current, on: false }));
      }
    };

    document.addEventListener("pointerover", onEnter);
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerout", onLeave);
    return () => {
      document.removeEventListener("pointerover", onEnter);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
    };
  }, [location.pathname]);

  return (
    <div
      className={`portraitPeek${pos.on ? " is-on" : ""}`}
      aria-hidden="true"
      style={{ left: pos.x, top: pos.y }}
    >
      <img src={PORTRAIT} alt="" />
    </div>
  );
}
