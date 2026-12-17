import { motion, useReducedMotion } from "motion/react";

const TOOLS = [
  { name: "Figma", role: "Design system", logo: "/tools/figma.svg", hub: true },
  { name: "Cursor", role: "Build", logo: "/tools/cursor.svg" },
  { name: "Claude", role: "Think + code", logo: "/tools/claude.svg" },
  { name: "React", role: "Front end", logo: "/tools/react.svg" },
  { name: "ChatGPT", role: "Partner", logo: "/tools/chatgpt.svg" },
  { name: "Pinterest", role: "Refs", logo: "/tools/pinterest.svg" },
  { name: "Canva", role: "Design", logo: "/tools/canva.svg" },
  { name: "GitHub", role: "Ship", logo: "/tools/github.svg" },
  { name: "CapCut", role: "Video edit", logo: "/tools/capcut.png" },
];

export default function ToolsGeo() {
  const reduce = useReducedMotion();

  return (
    <ul className="tools-list" aria-label="Tools I work with">
      {TOOLS.map((c) => (
        <motion.li
          className={`toolRow${c.hub ? " is-hub" : ""}`}
          key={c.name}
          data-cursor="hover"
          whileHover={reduce ? undefined : { x: 4 }}
          transition={{ type: "spring", stiffness: 320, damping: 18 }}
        >
          <img className="toolLogo" src={c.logo} alt="" width={28} height={28} />
          <div className="toolRowCopy">
            <b>{c.name}</b>
            <span className="mono">{c.role}</span>
          </div>
        </motion.li>
      ))}
    </ul>
  );
}
