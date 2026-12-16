function pickImage(values, allowSample) {
  for (const value of values) {
    const src = String(value ?? "").trim();
    if (!src) continue;
    if (src.includes("/placeholders/")) continue;
    if (src.includes("picsum.photos") && !allowSample) continue;
    return src;
  }
  return "";
}

export function displayImage(...values) {
  return pickImage(values, false);
}

export function presentImage(value, maxWidth = 1600) {
  const src = String(value ?? "").trim();
  if (!src || !/^https:\/\/cdn\.sanity\.io\/images\//i.test(src)) return src;

  try {
    const url = new URL(src);
    if (!url.searchParams.has("w")) url.searchParams.set("w", String(maxWidth));
    if (!url.searchParams.has("h")) url.searchParams.set("h", String(Math.round(maxWidth * 2.4)));
    if (!url.searchParams.has("fit")) url.searchParams.set("fit", "max");
    if (!url.searchParams.has("auto")) url.searchParams.set("auto", "format");
    if (!url.searchParams.has("q")) url.searchParams.set("q", "80");
    return url.toString();
  } catch {
    return src;
  }
}

export function imageShape(src, width = 0, height = 0) {
  let nextWidth = Number(width) || 0;
  let nextHeight = Number(height) || 0;

  if (!nextWidth || !nextHeight) {
    const match = String(src || "").match(/-(\d+)x(\d+)\./);
    if (match) {
      nextWidth = Number(match[1]);
      nextHeight = Number(match[2]);
    }
  }

  if (!nextWidth || !nextHeight) return "";
  const ratio = nextHeight / nextWidth;
  if (ratio >= 1.55) return "tall";
  if (ratio <= 0.85) return "wide";
  return "standard";
}

export function projectImage(project) {
  return presentImage(
    pickImage(
      [project?.image, project?.cover, project?.thumbnail],
      Boolean(project?.sample),
    ),
  );
}
