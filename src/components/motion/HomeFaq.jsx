import { CaretDown } from "@phosphor-icons/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { HOME_FAQ } from "../../content/homeFaq";

export default function HomeFaq() {
  const [open, setOpen] = useState(HOME_FAQ[0]?.id || "");

  return (
    <section className="homeFaq homeShell" id="faq" data-section-end aria-labelledby="faq-title">
      <div className="faqHead">
        <div>
          <p className="meta">Questions, answered</p>
          <h2 id="faq-title">A few things people ask first</h2>
          <p className="faqLead">
            Prefer a direct line?{" "}
            <Link to="/contact">Send me a message</Link>.
          </p>
        </div>
      </div>
      <div className="faqList">
        {HOME_FAQ.map((item) => {
          const isOpen = open === item.id;
          return (
            <div key={item.id} className={`faqItem${isOpen ? " is-open" : ""}`}>
              <button
                type="button"
                className="faqItemHead"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? "" : item.id)}
              >
                <span className="faqQ">{item.question}</span>
                <CaretDown className="faqChevron" size={18} weight="bold" aria-hidden="true" />
              </button>
              {isOpen ? <p className="faqA">{item.answer}</p> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
