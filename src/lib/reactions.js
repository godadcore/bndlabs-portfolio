import { commentCount, getSocialSnapshot, postSocial } from "./social";

const KEY = "bndlabs.reactions.v1";
let inflight = Promise.resolve();

function track(promise) {
  inflight = Promise.resolve(promise).catch(() => undefined);
  return promise;
}

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : { likes: {}, comments: {}, counts: {} };
  } catch {
    return { likes: {}, comments: {}, counts: {} };
  }
}

function write(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore quota */
  }
}

function normalizeComment(row) {
  const body = String(row?.body || row?.text || "").trim();
  return {
    id: row?.id || `c-${Date.now()}`,
    name: row?.name || "Anonymous",
    body,
    text: body,
    createdAt: row?.createdAt || row?.created_at || "",
  };
}

export function loadReactions() {
  return read();
}

export function saveLikes(likes) {
  const data = read();
  data.likes = likes;
  write(data);
}

export function saveComments(comments) {
  const data = read();
  data.comments = comments;
  write(data);
}

export function getLikeState(key) {
  const data = read();
  return {
    liked: Boolean(data.likes?.[key]),
    count: Number(data.counts?.[key] || 0),
  };
}

export function getCommentCount(key) {
  const data = read();
  const rows = data.comments?.[key];
  return Array.isArray(rows) ? rows.length : 0;
}

function applySnapshot(snapshot) {
  if (!snapshot) return read();
  const data = read();
  const likes = { ...(data.likes || {}) };
  for (const [key, on] of Object.entries(snapshot.liked || {})) {
    likes[key] = Boolean(on);
  }
  const counts = { ...(data.counts || {}), ...(snapshot.likes || {}) };
  const comments = { ...(data.comments || {}) };
  for (const [target, rows] of Object.entries(snapshot.comments || {})) {
    comments[target] = (Array.isArray(rows) ? rows : []).map(normalizeComment);
  }
  const next = { ...data, likes, counts, comments };
  write(next);
  return next;
}

export async function hydrateReactions() {
  await inflight;
  const snapshot = await getSocialSnapshot({ force: true });
  return applySnapshot(snapshot);
}

export function toggleLike(key) {
  const data = read();
  const likes = { ...(data.likes || {}) };
  const counts = { ...(data.counts || {}) };
  const on = !likes[key];
  likes[key] = on;
  counts[key] = Math.max(0, (Number(counts[key]) || 0) + (on ? 1 : -1));
  if (!counts[key]) delete counts[key];
  write({ ...data, likes, counts });
  track(
    postSocial({ action: "like", key, liked: on }).then((snapshot) => applySnapshot(snapshot)),
  );
  return { liked: on, count: counts[key] || 0 };
}

export async function fetchLikeCount(key) {
  const local = getLikeState(key);
  try {
    await inflight;
    const snapshot = await getSocialSnapshot({ force: true });
    applySnapshot(snapshot);
    return {
      liked: Boolean(snapshot.liked?.[key] ?? local.liked),
      count: Number(snapshot.likes?.[key] || 0),
    };
  } catch {
    return local;
  }
}

export async function fetchReactionMaps() {
  await inflight;
  const snapshot = await getSocialSnapshot({ force: true });
  const stored = applySnapshot(snapshot);
  return {
    likes: stored.likes || {},
    counts: stored.counts || {},
    comments: stored.comments || {},
    commentCounts: snapshot.commentCounts || {},
  };
}

export function listComments(target) {
  const all = read().comments || {};
  const rows = all[target];
  return Array.isArray(rows) ? rows.map(normalizeComment) : [];
}

export async function fetchComments(target) {
  const local = listComments(target);
  try {
    const snapshot = await getSocialSnapshot();
    applySnapshot(snapshot);
    const remote = snapshot.comments?.[target];
    if (Array.isArray(remote)) return remote.map(normalizeComment);
  } catch {
    /* keep local */
  }
  return local;
}

export async function fetchCommentCount(target) {
  try {
    const snapshot = await getSocialSnapshot();
    return commentCount(target, snapshot);
  } catch {
    return getCommentCount(target);
  }
}

export function addComment(target, { name, body, text }) {
  const data = read();
  const comments = { ...(data.comments || {}) };
  const rows = Array.isArray(comments[target]) ? comments[target] : [];
  const value = String(body || text || "").trim().slice(0, 500);
  const entry = normalizeComment({
    id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: String(name || "Anonymous").trim().slice(0, 40) || "Anonymous",
    body: value,
    createdAt: new Date().toISOString(),
  });
  if (!entry.body) return Promise.resolve(rows.map(normalizeComment));
  const next = [entry, ...rows.map(normalizeComment)].slice(0, 120);
  comments[target] = next;
  write({ ...data, comments });
  return track(postSocial({
    action: "comment",
    target,
    name: entry.name,
    body: entry.body,
  }))
    .then((snapshot) => {
      applySnapshot(snapshot);
      return (snapshot.comments?.[target] || next).map(normalizeComment);
    })
    .catch(() => next);
}
