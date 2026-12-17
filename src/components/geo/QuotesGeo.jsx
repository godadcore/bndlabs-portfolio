import { motion, useReducedMotion } from "motion/react";
import { HOME_TESTIMONIALS } from "../../content/homeSocialProof";

/** Figma-comment style testimonials — geometric, not generic quote cards. */
export default function QuotesGeo({ quotes = HOME_TESTIMONIALS }) {
  const reduce = useReducedMotion();

  return (
    <div className="figComments">
      <div className="figCommentsHead">
        <span className="figDot" aria-hidden />
        <p className="meta">Messages</p>
      </div>
      <ul className="figCommentList">
        {quotes.map((q, i) => {
          const name = q.name || "Guest";
          const initials = name
            .replace(/[^a-zA-Z\s]/g, " ")
            .split(/\s+/)
            .filter(Boolean)
            .map((w) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          return (
            <motion.li
              key={q.id || i}
              className="figComment"
              style={{ "--t": `var(--geo-faq-${(i % 4) + 1})` }}
              initial={reduce ? false : { opacity: 0, x: i % 2 ? 24 : -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              data-cursor="hover"
            >
              <span className="figAvatar" aria-hidden>
                {initials}
              </span>
              <div className="figThread">
                <div className="figBubble">
                  <header>
                    <b>{name}</b>
                    <span>{q.role}</span>
                  </header>
                  <p>{q.quote || q.text}</p>
                </div>
                {q.reply ? (
                  <div className="figReply">
                    <span className="figReplyMark" aria-hidden />
                    <p>
                      <b>Bodunde</b> {q.reply}
                    </p>
                  </div>
                ) : null}
              </div>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
