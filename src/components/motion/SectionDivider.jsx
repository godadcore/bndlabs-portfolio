/** Full hatch ruler that sits at the end of a section — static, never floats. */
export default function SectionDivider() {
  const marks = Array.from({ length: 19 }, (_, index) => (index + 1) * 100);
  return (
    <div className="sectionDivider" aria-hidden="true">
      <div className="sectionDividerBar">
        {marks.map((mark) => (
          <span key={mark} className="sectionDividerMark" style={{ left: `${mark}px` }}>
            {mark}
          </span>
        ))}
      </div>
    </div>
  );
}
