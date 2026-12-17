/** Client logo + name. Static — no magnetic drift on desktop. */
export default function MagnetMark({ label, logo, className = "" }) {
  return (
    <span className="workedBrand" aria-label={label} data-cursor="hover">
      <span className="workedLogoSlot">
        {logo ? (
          <img className={`workedLogo ${className}`.trim()} src={logo} alt="" width={40} height={40} draggable={false} />
        ) : (
          <span className="workedLogoFallback">{label?.slice(0, 2)}</span>
        )}
      </span>
      <em>{label}</em>
    </span>
  );
}
