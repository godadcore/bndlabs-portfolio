import { getSupabase } from "./supabase";

const KEY = "bndlabs.reactions.v1";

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

/** Toggle a like key and keep a simple count map for UI. */
export function toggleLike(key) {
  const data = read();
  const likes = { ...(data.likes || {}) };
  const counts = { ...(data.counts || {}) };
  const on = !likes[key];
  likes[key] = on;
  counts[key] = Math.max(0, (counts[key] || 0) + (on ? 1 : -1));
  if (!on && counts[key] === 0) delete counts[key];
  write({ ...data, likes, counts });
  void syncLikeCount(key, counts[key] || 0);
  return { liked: on, count: counts[key] || 0 };
}

export function getLikeState(key) {
  const data = read();
  return {
    liked: Boolean(data.likes?.[key]),
    count: Number(data.counts?.[key] || (data.likes?.[key] ? 1 : 0)),
  };
}

export async function fetchLikeCount(key) {
  const local = getLikeState(key);
  const supabase = await getSupabase();
  if (!supabase) return local;
  const { data, error } = await supabase
    .from("reaction_likes")
    .select("count")
    .eq("target", key)
    .maybeSingle();
  if (error || data == null) return local;
  const count = Math.max(local.count, Number(data.count) || 0);
  const stored = read();
  stored.counts = { ...(stored.counts || {}), [key]: count };
  write(stored);
  return { liked: local.liked, count };
}

async function syncLikeCount(key, count) {
  const supabase = await getSupabase();
  if (!supabase) return;
  await supabase.from("reaction_likes").upsert({
    target: key,
    count,
    updated_at: new Date().toISOString(),
  });
}

export function listComments(target) {
  const all = read().comments || {};
  const rows = all[target];
  return Array.isArray(rows) ? rows : [];
}

export async function fetchComments(target) {
  const local = listComments(target);
  const supabase = await getSupabase();
  if (!supabase) return local;
  const { data, error } = await supabase
    .from("reaction_comments")
    .select("id,name,body,created_at")
    .eq("target", target)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error || !Array.isArray(data)) return local;
  const remote = data.map((row) => ({
    id: row.id,
    name: row.name || "Anonymous",
    body: row.body || "",
    createdAt: row.created_at,
    remote: true,
  }));
  const localOnly = local.filter((row) => row.local);
  const merged = [...localOnly, ...remote];
  const stored = read();
  stored.comments = { ...(stored.comments || {}), [target]: merged };
  write(stored);
  return merged;
}

export function addComment(target, { name, body }) {
  const data = read();
  const comments = { ...(data.comments || {}) };
  const rows = Array.isArray(comments[target]) ? comments[target] : [];
  const entry = {
    id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: String(name || "Anonymous").trim().slice(0, 40) || "Anonymous",
    body: String(body || "").trim().slice(0, 500),
    createdAt: new Date().toISOString(),
    local: true,
  };
  if (!entry.body) return rows;
  const next = [entry, ...rows].slice(0, 100);
  comments[target] = next;
  write({ ...data, comments });
  void pushComment(target, entry);
  return next;
}

async function pushComment(target, entry) {
  const supabase = await getSupabase();
  if (!supabase) return;
  await supabase.from("reaction_comments").insert({
    target,
    name: entry.name,
    body: entry.body,
  });
}
