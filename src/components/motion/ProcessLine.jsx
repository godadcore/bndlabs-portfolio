import { Code, Compass, Cube, PaintBrush, Rocket } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const STEPS = [
  { name: "Discover", text: "I learn the product, the people, and what already exists.", Icon: Compass, tools: ["Research", "Audit"] },
  { name: "Define", text: "We name the problem and the flow before any screens.", Icon: Cube, tools: ["Flows", "Scope"] },
  { name: "Design", text: "The interface is drawn in Figma and shared early.", Icon: PaintBrush, tools: ["Figma", "Critique"] },
  { name: "Build", text: "I code the product with AI as a partner in the build.", Icon: Code, tools: ["Cursor", "ChatGPT", "Claude"] },
  { name: "Ship", text: "It goes live, and I stay with it through launch.", Icon: Rocket, tools: ["Launch", "Polish"] },
];

const WORDS = STEPS.flatMap((step) => [step.name, ...step.text.split(" ")]);

export default function ProcessLine() {
  const ref = useRef(null);
  const fillRef = useRef(null);
  const wordRefs = useRef([]);
  const chipRefs = useRef([]);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setReady(true);
      fillRef.current?.style.setProperty("transform", "scaleX(1)");
      wordRefs.current.forEach((el) => el?.classList.add("is-on"));
      chipRefs.current.forEach((el) => el?.classList.add("is-on"));
      return undefined;
    }

    let lastLit = -1;
    let pending = false;
    let raf = 0;

    const read = () => {
      pending = false;
      const node = ref.current;
      if (!node) return;
      const span = node.offsetHeight - window.innerHeight * 0.5;
      const next = span <= 0 ? 1 : Math.min(1, Math.max(0, -node.getBoundingClientRect().top / span));
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${next})`;

      const nextLit = Math.round(next * WORDS.length);
      if (nextLit === lastLit) return;
      lastLit = nextLit;

      let cursor = 0;
      STEPS.forEach((step, stepIndex) => {
        const nameIndex = cursor;
        cursor += 1;
        chipRefs.current[stepIndex]?.classList.toggle("is-on", nameIndex < nextLit);
        step.text.split(" ").forEach(() => {
          const index = cursor;
          cursor += 1;
          const el = wordRefs.current[index];
          if (el) el.classList.toggle("is-on", index < nextLit);
        });
      });
    };

    const onScroll = () => {
      if (pending) return;
      pending = true;
      raf = window.requestAnimationFrame(read);
    };

    setReady(true);
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, [reduced]);

  let cursor = 0;

  return (
    <section className={`processPin${reduced ? " is-still" : ""}`} id="process" data-section-end ref={ref} aria-labelledby="process-title">
      <div className="processSticky processCard">
        <p className="meta">My process</p>
        <h2 id="process-title">How I work</h2>
        <div className="procFill" ref={fillRef} style={{ transform: ready && reduced ? "scaleX(1)" : "scaleX(0)" }} aria-hidden="true" />
        <p className="processCopy">
          {STEPS.map((step, stepIndex) => {
            const nameIndex = cursor;
            cursor += 1;
            const parts = step.text.split(" ").map((word) => {
              const index = cursor;
              cursor += 1;
              return { word, index };
            });
            const Icon = step.Icon;
            return (
              <span key={step.name} className="processStep">
                <motion.span
                  className="processChip"
                  ref={(node) => {
                    chipRefs.current[stepIndex] = node;
                  }}
                  data-name-index={nameIndex}
                  initial={false}
                  whileHover={reduced ? undefined : { rotate: -5, scale: 1.08 }}
                  transition={{ type: "spring", stiffness: 420, damping: 18 }}
                >
                  <Icon size={16} weight="bold" aria-hidden="true" />
                  {step.name}
                </motion.span>
                <span className="processTools">
                  {step.tools.map((tool) => (
                    <span key={tool} className="processToolMark">{tool}</span>
                  ))}
                </span>
                {parts.map(({ word, index }) => (
                  <span
                    key={`${step.name}-${index}`}
                    ref={(node) => {
                      wordRefs.current[index] = node;
                    }}
                  >
                    {word}{" "}
                  </span>
                ))}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}
