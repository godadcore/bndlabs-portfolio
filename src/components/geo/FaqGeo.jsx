import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { bookCallHref } from "../../lib/bookCall";
import { CONTACT_EMAIL } from "../../lib/site";
import { HOME_FAQ } from "../../content/homeFaq";

/** Geometric FAQ + send-me-a-message footer. */
export default function FaqGeo({ items = HOME_FAQ }) {
  const [open, setOpen] = useState(0);
  const reduce = useReducedMotion();
  const active = items[open] || items[0];

  return (
    <div className="faqStack">
      <div className="faqGeo">
        <div className="faqGeoList" role="tablist" aria-label="Questions">
          {items.map((it, i) => {
            const q = it.question || it.q;
            const isOpen = open === i;
            return (
              <button
                key={it.id || q}
                type="button"
                role="tab"
                aria-selected={isOpen}
                className={`faqGeoTab${isOpen ? " is-on" : ""}`}
                style={{ "--faq-accent": `var(--geo-faq-${(i % 4) + 1})` }}
                onClick={() => setOpen(i)}
                data-cursor="hover"
              >
                <i className="faqGeoMark" aria-hidden />
                <span>{q}</span>
              </button>
            );
          })}
        </div>
        <div className="faqGeoPanel" role="tabpanel">
          <AnimatePresence mode="wait">
            <motion.div
              key={active?.id || open}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="meta">Answer</p>
              <h3>{active?.question || active?.q}</h3>
              <p>{active?.answer || active?.a}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="faqSend">
        <p>Can&apos;t find what you&apos;re looking for?</p>
        <div className="faqSendActs">
          <a className="liquid is-solid" href={`mailto:${CONTACT_EMAIL}`} data-cursor="hover">Send me a message</a>
          <a className="liquid is-line" href={bookCallHref()} target="_blank" rel="noreferrer" data-cursor="hover">Book a call</a>
        </div>
      </div>
    </div>
  );
}
