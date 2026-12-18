import { getSocialSnapshot, postSocial } from "./social";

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
    likedCount: 0,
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
    likedCount: 0,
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

function withSeeds(notes) {
  const remote = Array.isArray(notes) ? notes.filter((note) => !note.seed) : [];
  return [...remote, ...SEED];
}

function mapNote(note, likedMap = {}) {
  return {
    id: note.id,
    name: note.name || "Anonymous",
    body: note.body || "",
    color: COLORS.includes(note.color) ? note.color : "lilac",
    x: Number(note.x) || 12,
    y: Number(note.y) || 12,
    w: Number(note.w) || 220,
    liked: Boolean(likedMap[note.id] ?? note.liked),
    likedCount: Number(note.likedCount) || 0,
    createdAt: note.createdAt || new Date().toISOString(),
    seed: Boolean(note.seed),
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

export async function fetchWallNotes() {
  try {
    const snapshot = await getSocialSnapshot({ force: true });
    const notes = withSeeds(snapshot.wall).map((note) => mapNote(note, snapshot.wallLiked));
    saveWallNotes(notes);
    return notes;
  } catch {
    return loadWallNotes();
  }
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
    likedCount: 0,
    createdAt: new Date().toISOString(),
  };
  if (!note.body) return Promise.resolve(notes);
  const next = [note, ...notes.filter((item) => item.id !== note.id)];
  saveWallNotes(next);
  return postSocial({
    action: "wall-add",
    name: note.name,
    body: note.body,
    color: note.color,
    x: note.x,
    y: note.y,
    w: note.w,
  })
    .then((snapshot) => {
      const merged = withSeeds(snapshot.wall).map((item) => mapNote(item, snapshot.wallLiked));
      saveWallNotes(merged);
      return merged;
    })
    .catch(() => next);
}

export function updateWallNote(id, patch) {
  const next = loadWallNotes().map((note) => (note.id === id ? { ...note, ...patch } : note));
  saveWallNotes(next);
  if (patch && (patch.x != null || patch.y != null) && !String(id).startsWith("seed-")) {
    void postSocial({ action: "wall-move", id, x: patch.x, y: patch.y }).catch(() => undefined);
  }
  return next;
}

export function toggleWallLike(id) {
  const current = loadWallNotes();
  const target = current.find((note) => note.id === id);
  const liked = !target?.liked;
  const next = current.map((note) => {
    if (note.id !== id) return note;
    const likedCount = Math.max(0, (Number(note.likedCount) || 0) + (liked ? 1 : -1));
    return { ...note, liked, likedCount };
  });
  saveWallNotes(next);
  if (!String(id).startsWith("seed-")) {
    void postSocial({ action: "wall-like", id, liked })
      .then((snapshot) => {
        const merged = withSeeds(snapshot.wall).map((note) => mapNote(note, snapshot.wallLiked));
        saveWallNotes(merged);
      })
      .catch(() => undefined);
  }
  return next;
}
