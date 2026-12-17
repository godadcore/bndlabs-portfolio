import { useState } from "react";
import { HOME_TESTIMONIALS } from "../../content/homeSocialProof";

export default function WhatPeopleSay() {
  const [active, setActive] = useState(0);
  const item = HOME_TESTIMONIALS[active] || HOME_TESTIMONIALS[0];

  return (
    <section className="peopleSay homeShell" id="testimonials" data-section-end aria-labelledby="say-title">
      <div className="bandHead">
        <div>
          <p className="meta">Testimonials</p>
          <h2 id="say-title">Words people say</h2>
        </div>
      </div>
      <div className="sayLayout">
        <ul className="sayPins">
          {HOME_TESTIMONIALS.map((entry, index) => (
            <li key={entry.id}>
              <button
                type="button"
                className={index === active ? "is-on" : ""}
                onClick={() => setActive(index)}
              >
                <strong>{entry.name}</strong>
                <span>{entry.role}</span>
              </button>
            </li>
          ))}
        </ul>
        <article className="sayThread">
          <header>
            <strong>{item.name}</strong>
            <span>{item.role}</span>
          </header>
          <p className="sayQuote">{item.quote}</p>
          <div className="sayReply">
            <p className="meta">Reply</p>
            <p>{item.reply}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
