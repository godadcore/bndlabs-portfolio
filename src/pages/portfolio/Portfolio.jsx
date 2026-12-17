import { Link, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import BackMark from "../../components/shared/BackMark";
import Footer from "../../components/layout/Footer";
import Seo from "../../components/seo/Seo";
import OptimizedImage from "../../components/shared/OptimizedImage";
import SectionDivider from "../../components/motion/SectionDivider";
import { DEPARTMENTS, getDepartment, projectDiscipline } from "../../content/departments";
import { PAGE_COPY, SITE_NAME } from "../../lib/site";
import { projectImage } from "../../lib/media";
import { loadAllProjects } from "../../lib/projectData";
import "../../styles/work-page.css";

function plain(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function yearOf(project) {
  const raw = project?.year || project?.date || project?.caseStudy?.year || "";
  const match = String(raw).match(/20\d{2}/);
  return match ? match[0] : "";
}

const FILTERS = [
  { slug: "all", title: "All" },
  ...DEPARTMENTS.map((department) => ({
    slug: department.slug,
    title: department.title
      .replace(" & UI/UX", "")
      .replace(" & Branding", "")
      .replace("Product Design", "Product")
      .replace("Software Engineering", "Software")
      .replace("Graphic Design", "Brand"),
  })),
];

function WorkCard({ project }) {
  const kind = projectDiscipline(project);
  const image = projectImage(project);
  const blurb = plain(project.summary || project.description);
  const year = yearOf(project);

  return (
    <Link
      className="workGeoCard"
      to={`/work/${project.slug}`}
      data-kind={kind}
      data-cursor="hover"
    >
      <span className="workGeoBand" aria-hidden="true" />
      <span className="workGeoShot">
        {image ? (
          <OptimizedImage src={image} alt={plain(project.title)} width="1200" height="900" />
        ) : null}
      </span>
      <span className="workGeoBody">
        <h3>{plain(project.title)}</h3>
        {blurb ? <p>{blurb}</p> : null}
        <span className="workGeoMeta">
          <span className="meta">{plain(project.category) || "Work"}</span>
          <span className="workGeoTag">{year || "Case"}</span>
        </span>
      </span>
    </Link>
  );
}

function WorkArchive({ projects, filter, onFilter, title = "Work", lede, showFilters = true }) {
  const filtered = useMemo(() => {
    const list = Array.isArray(projects) ? projects : [];
    const next = filter === "all"
      ? list
      : list.filter((project) => projectDiscipline(project) === filter);
    return [...next].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [projects, filter]);

  return (
    <>
      <header className="workHero">
        <p className="meta">Archive</p>
        <div className="workHeroRow">
          <div>
            <h1>{title}</h1>
            {lede ? <p className="workHeroLead">{lede}</p> : null}
          </div>
          <span className="workCount" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "project" : "projects"}
          </span>
        </div>
      </header>

      {showFilters ? (
        <div className="workFilters" role="group" aria-label="Filter work">
          {FILTERS.map((item) => (
            <button
              key={item.slug}
              type="button"
              aria-pressed={filter === item.slug}
              onClick={() => onFilter(item.slug)}
            >
              {item.title}
            </button>
          ))}
        </div>
      ) : null}

      {filtered.length ? (
        <div className="workGeoGrid">
          {filtered.map((project) => (
            <WorkCard key={project.id || project.slug} project={project} />
          ))}
        </div>
      ) : (
        <p className="workEmpty">Nothing in that category yet.</p>
      )}
    </>
  );
}

export function PortfolioIndex() {
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let active = true;
    loadAllProjects()
      .then((items) => {
        if (active) setProjects(Array.isArray(items) ? items : []);
      })
      .catch(() => {
        if (active) setProjects([]);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="bnd geoPack workPage">
      <Seo
        title={PAGE_COPY.work.title}
        description={PAGE_COPY.work.description}
        canonicalPath="/work"
      />
      <div className="mercyShell pageFrame pageStack">
        <WorkArchive
          projects={projects}
          filter={filter}
          onFilter={setFilter}
          lede="Product design, software, and branding. Hard edges, clear case studies."
        />
      </div>
      <SectionDivider />
      <Footer />
    </main>
  );
}

export default function DepartmentPage() {
  const { slug } = useParams();
  const department = getDepartment(slug);
  const [projects, setProjects] = useState([]);
  const [state, setState] = useState("loading");

  useEffect(() => {
    if (!department) return undefined;
    let active = true;
    loadAllProjects()
      .then((items) => {
        if (!active) return;
        const list = (Array.isArray(items) ? items : [])
          .filter((project) => projectDiscipline(project) === department.slug)
          .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
        setProjects(list);
        setState("ready");
      })
      .catch(() => {
        if (active) setState("error");
      });
    return () => {
      active = false;
    };
  }, [department]);

  if (!department) {
    return (
      <main className="bnd geoPack workPage">
        <Seo title="Work | bndlabs" description="This page is not part of the work." canonicalPath="/work" />
        <section className="mercyShell pageFrame pageIntro">
          <h1>This page is not part of the work.</h1>
          <Link className="liquid is-solid" to="/work">Work</Link>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="bnd geoPack workPage">
      <Seo
        title={`${department.title} | ${SITE_NAME}`}
        description={`${department.summary} Selected work by Bodunde Emmanuel of Bndlabs.`}
        canonicalPath={`/work/${department.slug}`}
      />
      <div className="mercyShell pageFrame pageStack">
        <div className="workDeptHead">
          <BackMark to="/work" label="Work" title={department.title} />
          <p className="workHeroLead">{department.summary}</p>
        </div>
        {state === "loading" ? <p>Loading work.</p> : null}
        {state === "error" ? <p>Work could not be loaded.</p> : null}
        {state === "ready" ? (
          <WorkArchive
            projects={projects}
            filter={department.slug}
            onFilter={() => {}}
            title={department.title.replace(" & UI/UX", "").replace(" & Branding", "")}
            lede={null}
            showFilters={false}
          />
        ) : null}
        {state === "ready" && !projects.length ? (
          <p className="workEmpty">
            New work is on the way.{" "}
            <Link className="liquid is-solid" to="/contact">Contact</Link>
          </p>
        ) : null}
      </div>
      <SectionDivider />
      <Footer />
    </main>
  );
}
