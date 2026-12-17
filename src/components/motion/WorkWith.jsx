import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import ToolIcon from "../about/ToolIcon";
import { HOME_TOOLS } from "../../content/homeTools";

export default function WorkWith() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [spin, setSpin] = useState(0);
  const current = HOME_TOOLS[active] || HOME_TOOLS[0];

  useEffect(() => {
    if (reduced) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      const delta = (now - last) / 1000;
      last = now;
      setSpin((value) => (value + delta * 28) % 360);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <section className={`workWith${reduced ? " is-still" : ""}`} id="tools" data-section-end aria-labelledby="tools-title">
      <div className="mercyShell">
        <p className="meta">My tools</p>
        <h2 id="tools-title">Tools and the way I think through a build</h2>
        <div className="toolOrbit is-diamond" style={{ "--spin": `${spin}deg` }}>
          <div className="orbitRing diamond" aria-hidden="true" />
          <div className="orbitRing diamond is-inner" aria-hidden="true" />
          <div className="orbitRing diamond is-core" aria-hidden="true" />
          <div className="orbitCore" aria-live="polite">
            <strong>{current.name}</strong>
            <span>Selected tool</span>
          </div>
          {HOME_TOOLS.map((tool, index) => {
            const angle = (index / HOME_TOOLS.length) * 360;
            return (
              <button
                key={tool.name}
                type="button"
                className={`orbitItem${index === active ? " is-on" : ""}`}
                style={{ "--a": `${angle}deg` }}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                {tool.kind === "asset" ? <ToolIcon name={tool.name} /> : (
                  <span className="toolLetter">{tool.letter}</span>
                )}
                <span className="srOnly">{tool.name}</span>
              </button>
            );
          })}
        </div>
        <ul className="orbitList">
          {HOME_TOOLS.map((tool, index) => (
            <li key={`list-${tool.name}`}>
              <button type="button" className={index === active ? "is-on" : ""} onClick={() => setActive(index)}>
                {tool.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
