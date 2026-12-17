import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { HOME_BUILT } from "../../content/homeBuilt";
import SectionDivider from "./SectionDivider";

const TONES = ["var(--geo-lime)", "var(--geo-cyan)", "var(--accent)", "var(--geo-amber)"];

export default function BuiltList() {
  const reduce = useReducedMotion();

  return (
    <section className="builtList homeShell" id="built" data-section-end aria-labelledby="built-title">
      <div className="bandHead">
        <div>
          <p className="meta">Things I’ve built</p>
          <h2 id="built-title">Beyond the canvas</h2>
          <p className="secLead">Design is the start. Code, brand, and tools finish the job.</p>
        </div>
        <Link className="liquid is-line" to="/work" data-cursor="hover">See work</Link>
      </div>
      <div className="builtGrid">
        {HOME_BUILT.map((row, i) => (
          <motion.article
            key={row.index}
            className="builtCard"
            style={{ "--built-tone": TONES[i % TONES.length] }}
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -8% 0px" }}
            transition={{ duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduce ? undefined : { y: -6 }}
            data-cursor="hover"
          >
            <span className="builtIndex">{row.index}</span>
            <strong>{row.title}</strong>
            <p>{row.description}</p>
            <span className="builtMeta">{row.kind} · {row.year}</span>
          </motion.article>
        ))}
      </div>
      <SectionDivider />
    </section>
  );
}
