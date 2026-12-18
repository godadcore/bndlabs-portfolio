const VISITOR_KEY = "bndlabs.visitor.v1";

let snapshotPromise = null;
let snapshotCache = null;

export function visitorId() {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) return existing;
    const next = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_KEY, next);
    return next;
  } catch {
    return `v-${Date.now().toString(36)}`;
  }
}

function emptySnapshot() {
  return {
    likes: {},
    liked: {},
    comments: {},
    commentCounts: {},
    wall: [],
    wallLiked: {},
  };
}

async function request(url, options) {
  const response = await fetch(url, {
    cache: "no-store",
    ...options,
    headers: {
      Accept: "application/json",
      ...(options?.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Social request failed");
  }
  return data;
}

export function peekSocialSnapshot() {
  return snapshotCache;
}

export async function getSocialSnapshot({ force = false } = {}) {
  if (!force && snapshotCache) return snapshotCache;
  if (!force && snapshotPromise) return snapshotPromise;
  snapshotPromise = request(`/api/social?visitor=${encodeURIComponent(visitorId())}`)
    .then((data) => {
      snapshotCache = {
        likes: data.likes || {},
        liked: data.liked || {},
        comments: data.comments || {},
        commentCounts: data.commentCounts || {},
        wall: Array.isArray(data.wall) ? data.wall : [],
        wallLiked: data.wallLiked || {},
      };
      return snapshotCache;
    })
    .catch(() => snapshotCache || emptySnapshot())
    .finally(() => {
      snapshotPromise = null;
    });
  return snapshotPromise;
}

export async function postSocial(payload) {
  const data = await request("/api/social", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, visitor: visitorId() }),
  });
  snapshotCache = {
    likes: data.likes || {},
    liked: data.liked || {},
    comments: data.comments || {},
    commentCounts: data.commentCounts || {},
    wall: Array.isArray(data.wall) ? data.wall : [],
    wallLiked: data.wallLiked || {},
  };
  return snapshotCache;
}

export function commentCount(target, snapshot = snapshotCache) {
  if (!snapshot) return 0;
  if (snapshot.commentCounts && snapshot.commentCounts[target] != null) {
    return Number(snapshot.commentCounts[target]) || 0;
  }
  const rows = snapshot.comments?.[target];
  return Array.isArray(rows) ? rows.length : 0;
}
