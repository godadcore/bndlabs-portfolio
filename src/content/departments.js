export const DEPARTMENTS = [
  {
    slug: "product-design",
    index: "01",
    title: "Product Design & UI/UX",
    summary: "Interface design, product flows and case studies.",
  },
  {
    slug: "software-engineering",
    index: "02",
    title: "Software Engineering",
    summary: "Web applications, APIs and the systems behind a product. AI work lives here.",
  },
  {
    slug: "graphic-design",
    index: "03",
    title: "Graphic Design & Branding",
    summary: "Identity, editorial graphics and image work.",
  },
];

const LEGACY_DEPARTMENTS = [
  {
    slug: "ai-machine-learning",
    index: "02",
    title: "Software Engineering",
    summary: "Applied AI work, filed with software.",
  },
  {
    slug: "content-language",
    index: "",
    title: "Content & Language",
    summary: "Writing and editing in English, Yoruba and Nigerian Pidgin.",
  },
  {
    slug: "video-clipping",
    index: "",
    title: "Video Clipping & Creative Media",
    summary: "Clips, cuts and short highlights.",
  },
];

export function getDepartment(slug) {
  return DEPARTMENTS.find((department) => department.slug === slug)
    || LEGACY_DEPARTMENTS.find((department) => department.slug === slug)
    || null;
}

export function projectDiscipline(project) {
  const explicit = String(project?.discipline || "").trim();
  if (explicit === "ai-machine-learning") return "software-engineering";
  if (DEPARTMENTS.some((item) => item.slug === explicit)) return explicit;
  if (explicit === "video-clipping" || explicit === "content-language") return explicit;
  const text = `${project?.category || ""} ${project?.tag1 || ""} ${project?.title || ""}`.toLowerCase();
  if (/video clip|clipping|podcast cut|short highlight/.test(text)) return "video-clipping";
  if (/machine learning|\bai\b|artificial intelligence/.test(text)) return "software-engineering";
  if (/branding|graphic design|identity/.test(text)) return "graphic-design";
  if (/yoruba|pidgin|copywriting|content & language/.test(text)) return "content-language";
  if (/software engineering|full-stack|web application/.test(text)) return "software-engineering";
  return "product-design";
}

export function isListedProject(project) {
  return DEPARTMENTS.some((department) => department.slug === projectDiscipline(project));
}

export function departmentsWithWork(projects) {
  const list = Array.isArray(projects) ? projects : [];
  return DEPARTMENTS.filter((department) =>
    list.some((project) => projectDiscipline(project) === department.slug)
  );
}

export function nextProjectInCategory(projects, project) {
  const slug = String(project?.slug || "").trim();
  if (!slug) return null;

  const discipline = projectDiscipline(project);
  const peers = (Array.isArray(projects) ? projects : []).filter(
    (item) => item?.slug && projectDiscipline(item) === discipline
  );
  if (peers.length < 2) return null;

  const index = peers.findIndex((item) => item.slug === slug);
  if (index < 0) return null;

  const next = peers[(index + 1) % peers.length];
  if (!next?.slug || next.slug === slug) return null;
  return next;
}

export function previousProjectInCategory(projects, project) {
  const slug = String(project?.slug || "").trim();
  if (!slug) return null;

  const discipline = projectDiscipline(project);
  const peers = (Array.isArray(projects) ? projects : []).filter(
    (item) => item?.slug && projectDiscipline(item) === discipline
  );
  if (peers.length < 2) return null;

  const index = peers.findIndex((item) => item.slug === slug);
  if (index < 0) return null;

  const previous = peers[(index - 1 + peers.length) % peers.length];
  if (!previous?.slug || previous.slug === slug) return null;
  return previous;
}
