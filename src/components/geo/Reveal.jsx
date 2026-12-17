import { Children } from "react";
import { motion, useReducedMotion } from "motion/react";

const EASE = [0.7, 0, 0.2, 1];

const FROM = {
  left: "inset(0% 100% 0% 0%)",
  right: "inset(0% 0% 0% 100%)",
  up: "inset(100% 0% 0% 0%)",
  down: "inset(0% 0% 100% 0%)",
};
const TO = "inset(-10% -10% -10% -10%)";

export function WipeReveal({ children, from = "left", delay = 0, className }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ clipPath: FROM[from] }}
      whileInView={{ clipPath: TO }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.85, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

export function BlockRise({ children, stagger = 0.09, className, as: Tag = "div" }) {
  const reduce = useReducedMotion();
  const MotionTag = motion[Tag];
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ staggerChildren: reduce ? 0 : stagger }}
    >
      {Children.map(children, (child) => (
        <div className="mask">
          <motion.div
            variants={{ hidden: { y: reduce ? 0 : "108%" }, show: { y: 0 } }}
            transition={{ duration: reduce ? 0 : 0.75, ease: EASE }}
          >
            {child}
          </motion.div>
        </div>
      ))}
    </MotionTag>
  );
}
