import { useEffect, useRef, useState } from "react";
import { HOME_SERVICES } from "../../content/homeServices";
import { bookCallHref } from "../../lib/bookCall";
import SectionDivider from "./SectionDivider";

/** Cursor-following service preview (Mercy peek) — desktop fine-pointer only. */
function useServicePeek() {
  const peekRef = useRef(null);
  const rafRef = useRef(0);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [active, setActive] = useState(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return undefined;

    const tick = () => {
      const el = peekRef.current;
      if (!el) return;
      pos.current.x += (pos.current.tx - pos.current.x) * 0.18;
      pos.current.y += (pos.current.ty - pos.current.y) * 0.18;
      el.style.transform = `translate3d(${pos.current.x + 18}px, ${pos.current.y + 14}px, 0)`;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const onEnter = (item, event) => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    pos.current.tx = event.clientX;
    pos.current.ty = event.clientY;
    pos.current.x = event.clientX;
    pos.current.y = event.clientY;
    setActive(item);
  };

  const onMove = (event) => {
    pos.current.tx = event.clientX;
    pos.current.ty = event.clientY;
  };

  const onLeave = () => setActive(null);

  const peek = (
    <div
      ref={peekRef}
      className={`svcPeek${active ? " is-on" : ""}`}
      data-shape={active?.shape || "tall"}
      aria-hidden="true"
    >
      {active?.image ? <img src={active.image} alt="" /> : null}
      {active ? <span className="svcPeekTag">{active.short || active.title}</span> : null}
    </div>
  );

  return { peek, onEnter, onMove, onLeave, active };
}

export default function ServicesAccord() {
  const [open, setOpen] = useState(HOME_SERVICES[0]?.index || "");
  const { peek, onEnter, onMove, onLeave } = useServicePeek();

  return (
    <section className="servicesSec mercyShell" id="services" data-section-end aria-labelledby="services-title">
      <div className="secHead servicesHead">
        <div>
          <p className="meta geoChip">My services</p>
          <h2 id="services-title">What I can help you with</h2>
          <p className="secLead">
            I work with founders, startups and product teams to turn ideas into thoughtful digital experiences,
            improve existing products and solve complex design challenges.
          </p>
        </div>
        <a className="liquid is-solid" href={bookCallHref()} target="_blank" rel="noreferrer">Book a call</a>
      </div>

      <div className="servicesSplit">
        <div className="accList">
          {HOME_SERVICES.map((item) => {
            const isOpen = open === item.index;
            return (
              <div
                key={item.index}
                className={`accItem${isOpen ? " is-open" : ""}`}
                onPointerEnter={(event) => onEnter(item, event)}
                onPointerMove={onMove}
                onPointerLeave={onLeave}
              >
                <button
                  type="button"
                  className="accBtn"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(item.index)}
                >
                  <span className="accHead">
                    <span className="accNum">{item.index}</span>
                    <strong className="accTitle">{item.title}</strong>
                  </span>
                  <span className="accTog" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                </button>
                <div className={`accBody${isOpen ? " is-open" : ""}`}>
                  <div className="svcBody">
                    <p>{item.body}</p>
                    <div className="accTags">
                      {item.tags.map((tag, index) => (
                        <span key={tag} style={{ "--i": index }}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {peek}
      <SectionDivider />
    </section>
  );
}
