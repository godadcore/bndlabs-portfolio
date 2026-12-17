/** Playground filters — fixed dock chips (Shots removed). */
export const PLAYGROUND_FILTERS = [
  { id: "all", label: "All", icon: "fi-rs-apps", tint: "#6a3fdc" },
  { id: "mobile", label: "App", icon: "fi-rs-smartphone", tint: "#0f766e" },
  { id: "website", label: "Web", icon: "fi-rs-browser", tint: "#1d4ed8" },
  { id: "development", label: "Dev", icon: "fi-rs-square-terminal", tint: "#b45309" },
  { id: "branding", label: "Brand", icon: "fi-rs-palette", tint: "#be185d" },
];

export function playgroundKind(project) {
  const text = `${project?.title || ""} ${project?.summary || ""} ${project?.category || ""} ${project?.tag1 || ""} ${project?.tag2 || ""}`.toLowerCase();
  const slug = project?.discipline || project?.department || "";

  if (/brand|identity|logo|visual system|editorial|graphic/.test(text) || slug === "graphic-design") {
    return "branding";
  }

  if (
    /develop|engineer|build|react|frontend|front-end|software|coded|github/.test(text) ||
    slug === "software-engineering"
  ) {
    if (!/mobile|ios|android|iphone/.test(text)) return "development";
  }

  if (/landing|website|web app|web design|saas|dashboard site|marketing site|\bsite\b/.test(text)) {
    return "website";
  }

  if (/mobile|ios|android|iphone|figma app|\bapp\b|redesign|product design|ui\/ux|ux\/ui|screenshot|store shot|gallery/.test(text)) {
    return "mobile";
  }
  if (slug === "product-design") return "mobile";

  return "website";
}

function usableHttp(href) {
  return typeof href === "string" && /^https?:\/\//i.test(href) && !/example\.|localhost|placeholder/i.test(href);
}

export function projectLiveUrl(project) {
  const href =
    project?.liveUrl ||
    project?.liveProjectUrl ||
    project?.caseStudy?.liveUrl ||
    project?.caseStudy?.liveProjectUrl ||
    project?.links?.live ||
    "";
  return usableHttp(href) ? href : "";
}

export function projectPrototypeUrl(project) {
  const href = project?.prototypeUrl || project?.caseStudy?.prototypeUrl || project?.links?.prototype || "";
  return usableHttp(href) ? href : "";
}

export function isLiveProject(project) {
  return Boolean(projectLiveUrl(project));
}

/** Kind order for the All grid — finish one group before the next row. */
export const PLAYGROUND_KIND_ORDER = ["mobile", "website", "development", "branding"];

/** Keep kinds grouped so rows stay even (apps finish before websites start). */
export function sortPlayground(cards) {
  const rank = Object.fromEntries(PLAYGROUND_KIND_ORDER.map((id, i) => [id, i]));
  return [...cards].sort((a, b) => {
    const diff = (rank[a.kind] ?? 9) - (rank[b.kind] ?? 9);
    if (diff !== 0) return diff;
    return String(a.title || "").localeCompare(String(b.title || ""));
  });
}

/**
 * Insert row-break markers between kind groups so the next kind
 * always starts on a fresh flex row (equal card widths per group).
 */
export function withPlaygroundBreaks(cards) {
  const out = [];
  let prev = null;
  for (const card of cards) {
    if (prev && prev !== card.kind) {
      out.push({ break: true, key: `break-${prev}-${card.kind}` });
    }
    out.push(card);
    prev = card.kind;
  }
  return out;
}
