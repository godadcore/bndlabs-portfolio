import { getSupabase } from "./supabase";

const KEY = "bndlabs.wall.v2";
const SEED = [
  {
    id: "seed-1",
    name: "Emmanuel",
    body: "Hi. Thanks for stopping by. Leave a note if you want.",
    color: "lilac",
    x: 8,
    y: 12,
    w: 220,
    liked: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    seed: true,
  },
  {
    id: "seed-2",
    name: "Visitor",
    body: "This wall never ends. Write yours, stick it anywhere, heart the ones you love.",
    color: "lime",
    x: 42,
    y: 28,
    w: 240,
    liked: false,
    createdAt: "2026-01-02T00:00:00.000Z",
    seed: true,
  },
];

const COLORS = ["lilac", "lime", "cyan", "coral", "amber", "paper"];

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { notes: SEED };
    const parsed = JSON.parse(raw);
    const notes = Array.isArray(parsed?.notes) ? parsed.notes : SEED;
    return { notes: notes.length ? notes : SEED };
  } catch {
    return { notes: SEED };
  }
}

function write(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* ignore quota */
  }
}

function mapRemote(row) {
  return {
    id: row.id,
    name: row.name || "Anonymous",
    body: row.body || "",
    color: COLORS.includes(row.color) ? row.color : "lilac",
    x: Number(row.x) || 12,
    y: Number(row.y) || 12,
    w: Number(row.w) || 220,
    liked: false,
    likedCount: Number(row.liked_count) || 0,
    createdAt: row.created_at || new Date().toISOString(),
    remote: true,
  };
}

export function wallColors() {
  return COLORS;
}

export function loadWallNotes() {
  return read().notes;
}

export function saveWallNotes(notes) {
  write({ notes });
}

/** Prefer approved remote notes when Supabase is configured; else local. */
export async function fetchWallNotes() {
  const supabase = await getSupabase();
  if (!supabase) return loadWallNotes();
  const { data, error } = await supabase
    .from("wall_notes")
    .select("id,name,body,color,x,y,w,liked_count,created_at")
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .limit(120);
  if (error || !Array.isArray(data)) return loadWallNotes();
  const remote = data.map(mapRemote);
  const localOnly = loadWallNotes().filter((note) => note.local && !note.seed);
  const merged = [...localOnly, ...remote];
  saveWallNotes(merged.length ? merged : SEED);
  return merged.length ? merged : SEED;
}

export function addWallNote({ name, body, color }) {
  const notes = loadWallNotes();
  const note = {
    id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: String(name || "Anonymous").trim().slice(0, 40) || "Anonymous",
    body: String(body || "").trim().slice(0, 280),
    color: COLORS.includes(color) ? color : "lilac",
    x: 10 + Math.random() * 55,
    y: 8 + Math.random() * 50,
    w: 200 + Math.random() * 40,
    liked: false,
    createdAt: new Date().toISOString(),
    local: true,
  };
  if (!note.body) return notes;
  const next = [note, ...notes];
  saveWallNotes(next);
  void pushWallNote(note);
  return next;
}

async function pushWallNote(note) {
  const supabase = await getSupabase();
  if (!supabase) return;
  await supabase.from("wall_notes").insert({
    name: note.name,
    body: note.body,
    color: note.color,
    x: note.x,
    y: note.y,
    w: note.w,
    approved: false,
  });
}

export function updateWallNote(id, patch) {
  const next = loadWallNotes().map((note) => (note.id === id ? { ...note, ...patch } : note));
  saveWallNotes(next);
  return next;
}

export function toggleWallLike(id) {
  const next = loadWallNotes().map((note) => (
    note.id === id ? { ...note, liked: !note.liked } : note
  ));
  saveWallNotes(next);
  return next;
}
