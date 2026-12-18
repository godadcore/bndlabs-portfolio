import { Link } from "react-router-dom";

export default function BackMark({ to, label, title }) {
  return (
    <div className="backMark">
      <Link className="backMarkBox" to={to} aria-label={`Back to ${label}`}>
        <i className="fi fi-rs-angle-left" aria-hidden="true" />
      </Link>
      {title ? <h1>{title}</h1> : <Link className="backMarkLabel" to={to}>{label}</Link>}
    </div>
  );
}
