/* global process */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";

const LEDGER_PATH = "social/ledger.json";
const LOCAL_FILE = path.join(process.cwd(), "data", "social-ledger.json");

const EMPTY = {
  likes: {},
  voters: {},
  comments: {},
  wall: [],
  wallVoters: {},
};

let memory = null;
let queue = Promise.resolve();

function hasBlobStore() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

function cloneEmpty() {
  return {
    likes: {},
    voters: {},
    comments: {},
    wall: [],
    wallVoters: {},
  };
}

function normalizeLedger(raw) {
  const next = cloneEmpty();
  if (!raw || typeof raw !== "object") return next;
  next.likes = raw.likes && typeof raw.likes === "object" ? raw.likes : {};
  next.voters = raw.voters && typeof raw.voters === "object" ? raw.voters : {};
  next.comments = raw.comments && typeof raw.comments === "object" ? raw.comments : {};
  next.wall = Array.isArray(raw.wall) ? raw.wall : [];
  next.wallVoters = raw.wallVoters && typeof raw.wallVoters === "object" ? raw.wallVoters : {};
  return next;
}

async function streamToText(stream) {
  if (!stream) return "";
  return new Response(stream).text();
}

async function readBlobLedger() {
  const result = await get(LEDGER_PATH, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) {
    return { ledger: cloneEmpty(), etag: null };
  }
  const text = await streamToText(result.stream);
  let parsed = EMPTY;
  try {
    parsed = text ? JSON.parse(text) : EMPTY;
  } catch {
    parsed = EMPTY;
  }
  return {
    ledger: normalizeLedger(parsed),
    etag: result.blob?.etag || result.headers?.get?.("etag") || null,
  };
}

async function writeBlobLedger(ledger, etag) {
  const body = JSON.stringify(ledger);
  const options = {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  };
  if (etag) options.ifMatch = etag;
  try {
    await put(LEDGER_PATH, body, options);
  } catch (error) {
    if (etag) {
      await put(LEDGER_PATH, body, { ...options, ifMatch: undefined });
      return;
    }
    throw error;
  }
}

async function readFileLedger() {
  if (memory) return { ledger: normalizeLedger(memory), etag: "memory" };
  try {
    const raw = await readFile(LOCAL_FILE, "utf8");
    memory = normalizeLedger(JSON.parse(raw));
  } catch {
    memory = cloneEmpty();
  }
  return { ledger: normalizeLedger(memory), etag: "memory" };
}

async function writeFileLedger(ledger) {
  memory = normalizeLedger(ledger);
  try {
    await mkdir(path.dirname(LOCAL_FILE), { recursive: true });
    await writeFile(LOCAL_FILE, JSON.stringify(memory, null, 2), "utf8");
  } catch {
    /* memory still holds the latest ledger during this process */
  }
}

export async function readLedger() {
  if (hasBlobStore()) return readBlobLedger();
  return readFileLedger();
}

export async function writeLedger(ledger, etag) {
  if (hasBlobStore()) {
    await writeBlobLedger(ledger, etag);
    return;
  }
  await writeFileLedger(ledger);
}

export function enqueueLedger(task) {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function mutateLedger(mutator) {
  return enqueueLedger(async () => {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const { ledger, etag } = await readLedger();
      const next = normalizeLedger(mutator(normalizeLedger(ledger)) || ledger);
      try {
        await writeLedger(next, etag);
        return next;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (attempt < 3 && /precondition|etag|412/i.test(message)) continue;
        throw error;
      }
    }
    throw new Error("Unable to save social ledger.");
  });
}

export function publicSnapshot(ledger, visitor = "") {
  const likes = {};
  for (const [key, count] of Object.entries(ledger.likes || {})) {
    likes[key] = Math.max(0, Number(count) || 0);
  }

  const comments = {};
  for (const [target, rows] of Object.entries(ledger.comments || {})) {
    comments[target] = Array.isArray(rows) ? rows : [];
  }

  const commentCounts = {};
  for (const [target, rows] of Object.entries(comments)) {
    commentCounts[target] = rows.length;
  }

  const liked = {};
  if (visitor) {
    for (const [key, voters] of Object.entries(ledger.voters || {})) {
      liked[key] = Array.isArray(voters) && voters.includes(visitor);
    }
  }

  const wallLiked = {};
  const wall = (ledger.wall || []).map((note) => {
    const voters = ledger.wallVoters?.[note.id];
    const likedCount = Math.max(Number(note.likedCount) || 0, Array.isArray(voters) ? voters.length : 0);
    if (visitor) wallLiked[note.id] = Array.isArray(voters) && voters.includes(visitor);
    return { ...note, likedCount };
  });

  return { likes, liked, comments, commentCounts, wall, wallLiked };
}
