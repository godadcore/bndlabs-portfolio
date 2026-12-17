import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import OptimizedImage from "../shared/OptimizedImage";
import { DEPARTMENTS, projectDiscipline } from "../../content/departments";
import { projectImage } from "../../lib/media";
import { listedProjects, plain } from "./picks";

const FILTERS = [{ slug: "all", title: "All" }, ...DEPARTMENTS.map((department) => ({
  slug: department.slug,
  title: department.title.replace(" & UI/UX", "").replace(" & Branding", ""),
}))];

export default function WorkMelt({ projects }) {
  const reduced = useReducedMotion();
  const root = useRef(null);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const listed = listedProjects(projects);
  const filtered = filter === "all"
    ? listed
    : listed.filter((project) => projectDiscipline(project) === filter);
  const visible = open ? filtered : filtered.slice(0, 3);

  useEffect(() => {
    const node = root.current;
    if (!node || reduced) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setOpen(true);
    }, { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  if (!listed.length) return null;

  return (
    <section className={`workMelt${open ? " is-open" : ""}`} ref={root} aria-labelledby="archive-title">
      <div className="bandHead">
        <h2 id="archive-title">All work</h2>
        <div className="meltFilters" role="group" aria-label="Filter work">
          {FILTERS.map((item) => (
            <button
              key={item.slug}
              type="button"
              aria-pressed={filter === item.slug}
              onClick={() => {
                setFilter(item.slug);
                setOpen(true);
              }}
            >
              {item.title}
            </button>
          ))}
        </div>
      </div>
      <div className="meltGrid">
        {visible.map((project) => (
          <article key={project.slug}>
            <Link to={`/work/${project.slug}`}>
              <figure className="shot">
                <span>
                  <OptimizedImage src={projectImage(project)} alt={plain(project.title)} />
                </span>
              </figure>
              <h3>{plain(project.title)}</h3>
            </Link>
          </article>
        ))}
      </div>
      {!open && filtered.length > 3 ? (
        <button type="button" className="liquid is-line" onClick={() => setOpen(true)}>All</button>
      ) : null}
    </section>
  );
}
