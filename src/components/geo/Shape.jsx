/** Sharp-only SVG glyphs. Colour via currentColor. No circles. */
export default function Shape({ kind, className }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" fill="currentColor">
      {kind === "square" && <rect x="8" y="8" width="84" height="84" />}
      {kind === "outline" && <rect x="10" y="10" width="80" height="80" fill="none" stroke="currentColor" strokeWidth="8" />}
      {kind === "triangle" && <polygon points="50,6 96,92 4,92" />}
      {kind === "bar" && (
        <>
          <rect x="6" y="10" width="88" height="20" />
          <rect x="6" y="40" width="60" height="20" />
          <rect x="6" y="70" width="34" height="20" />
        </>
      )}
      {kind === "cross" && (
        <>
          <rect x="38" y="4" width="24" height="92" />
          <rect x="4" y="38" width="92" height="24" />
        </>
      )}
      {kind === "diamond" && <polygon points="50,2 98,50 50,98 2,50" />}
      {kind === "stairs" && <polygon points="6,94 6,66 34,66 34,36 64,36 64,8 94,8 94,94" />}
    </svg>
  );
}
