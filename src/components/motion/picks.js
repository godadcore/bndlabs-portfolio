import { getDepartment, isListedProject, projectDiscipline } from "../../content/departments";
import { sortProjectsNewestFirst } from "../../lib/projectData";

const TAG = {
  "product-design": "Product",
  "software-engineering": "Software",
  "graphic-design": "Branding",
};

export function projectTag(project) {
  const slug = projectDiscipline(project);
  return TAG[slug] || getDepartment(slug)?.title?.split(" & ")[0] || "Work";
}

export function listedProjects(projects) {
  return sortProjectsNewestFirst(
    (Array.isArray(projects) ? projects : []).filter((project) => isListedProject(project) && !project.sample),
  );
}

export function selectedProjects(projects, limit = 5) {
  const list = listedProjects(projects);
  const featured = list
    .filter((project) => project.featured)
    .sort((a, b) => {
      const orderA = Number.isFinite(Number(a.selectedOrder)) ? Number(a.selectedOrder) : 999;
      const orderB = Number.isFinite(Number(b.selectedOrder)) ? Number(b.selectedOrder) : 999;
      if (orderA !== orderB) return orderA - orderB;
      return 0;
    });
  return (featured.length ? featured : list).slice(0, limit);
}

function directVideoUrl(value) {
  const href = String(value || "").trim();
  return /\.(mp4|webm)(\?|#|$)/i.test(href) ? href : "";
}

export function clipSource(project) {
  const fromSelected =
    directVideoUrl(project?.selectedReelUrl) ||
    directVideoUrl(project?.selectedReelFile?.asset?.url) ||
    directVideoUrl(project?.selectedReelFile?.url);
  if (fromSelected) return fromSelected;

  const videos = project?.caseStudy?.videos;
  if (!Array.isArray(videos)) return "";
  for (const video of videos) {
    const href = directVideoUrl(video?.hostedUrl);
    if (href) return href;
  }
  return "";
}

export function plain(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}
