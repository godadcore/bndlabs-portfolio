import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useReducedMotion } from "motion/react";

const STEPS = [
  {
    week: "Week 1",
    name: "Discover",
    body: "I start by getting to know your business, your users and what already exists.",
    out: "Problem brief",
    tools: ["Calls", "Research", "Notes"],
    icon: "fi-rs-search",
    tone: "var(--geo-lime)",
  },
  {
    week: "Week 2",
    name: "Define",
    body: "Then we turn what we learn into clear problems, flows and priorities.",
    out: "Scope + metrics",
    tools: ["FigJam", "Flows", "Scope"],
    icon: "fi-rs-list-check",
    tone: "var(--geo-cyan)",
  },
  {
    week: "Week 3",
    name: "Design",
    body: "I design from wireframes to polished screens and a system, shared early in Figma.",
    out: "Figma system",
    tools: ["Figma", "Critique"],
    icon: "fi-rs-pencil",
    tone: "var(--violet)",
  },
  {
    week: "Week 4",
    name: "Build",
    body: "I build it in code, with AI in the loop. No handoff gap.",
    out: "Working front end",
    tools: ["Cursor", "React", "Claude"],
    icon: "fi-rs-code-simple",
    tone: "var(--geo-coral)",
  },
  {
    week: "Week 5",
    name: "Ship",
    body: "Launch, measure, fix. Then go again.",
    out: "Live product",
    tools: ["GitHub", "Vercel", "Analytics"],
    icon: "fi-rs-rocket",
    tone: "var(--geo-amber)",
  },
];

export default function ProcessGeo() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(-1);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(v <= 0.02 ? -1 : Math.min(STEPS.length - 1, Math.floor(v * STEPS.length)));
  });

  return (
    <div ref={ref} className="processMercy">
      <div className="process-rail" aria-hidden>
        <motion.div style={{ scaleX: reduce ? 1 : scrollYProgress }} />
      </div>
      <ol className="process-list is-weeks">
        {STEPS.map((s, i) => (
          <motion.li
            key={s.name}
            className="step is-row"
            data-lit={!reduce && i <= active}
            style={{ "--step-accent": s.tone }}
            data-cursor="hover"
            whileHover={reduce ? undefined : { x: 4 }}
            transition={{ type: "spring", stiffness: 500, damping: 28 }}
          >
            <span className="step-glyph" aria-hidden="true">
              <i className={`fi ${s.icon}`} />
            </span>
            <div className="step-body">
              <div className="step-top">
                <span className="step-idx mono">{s.week}</span>
                <span className="step-num mono">0{i + 1}</span>
              </div>
              <h3>{s.name}</h3>
              <p>{s.body}</p>
              <span className="step-out mono">Output: {s.out}</span>
              <ul className="stepTools">
                {s.tools.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
