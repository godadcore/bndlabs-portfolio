/* global process */
import path from "node:path";
import { mutateLedger, publicSnapshot, readLedger } from "./socialStore.js";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 40;
const rateLimitStore = new Map();
const KEY_PATTERN = /^[a-zA-Z0-9:_./-]{1,80}$/;
const VISITOR_PATTERN = /^[a-zA-Z0-9_-]{8,80}$/;
const WALL_COLORS = new Set(["lilac", "lime", "cyan", "coral", "amber", "paper"]);

for (const envFile of [".env.local", ".env"]) {
  try {
    process.loadEnvFile?.(path.join(process.cwd(), envFile));
  } catch {
    /* ignore missing env files */
  }
}

function json(res, status, body) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.status(status).json(body);
}

function clientIp(req) {
  const forwarded = String(req.headers?.["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || req.socket?.remoteAddress || "unknown";
}

function allowWrite(ip) {
  const now = Date.now();
  const current = rateLimitStore.get(ip) || [];
  const recent = current.filter((stamp) => now - stamp < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    rateLimitStore.set(ip, recent);
    return false;
  }
  recent.push(now);
  rateLimitStore.set(ip, recent);
  return true;
}

function parseBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return {};
}

function cleanKey(value) {
  const key = String(value || "").trim();
  return KEY_PATTERN.test(key) ? key : "";
}

function cleanVisitor(value) {
  const visitor = String(value || "").trim();
  return VISITOR_PATTERN.test(visitor) ? visitor : "";
}

function cleanName(value) {
  return String(value || "Anonymous").replace(/\s+/g, " ").trim().slice(0, 40) || "Anonymous";
}

function cleanBody(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function toggleVote(voters, visitor, liked) {
  const next = Array.isArray(voters) ? voters.filter((id) => id !== visitor) : [];
  if (liked) next.push(visitor);
  return next.slice(-400);
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "GET, POST, OPTIONS");
    res.status(204).end();
    return;
  }

  const visitor = cleanVisitor(req.query?.visitor || parseBody(req).visitor);

  if (req.method === "GET") {
    try {
      const { ledger } = await readLedger();
      json(res, 200, { ok: true, ...publicSnapshot(ledger, visitor) });
    } catch (error) {
      console.error("SOCIAL_GET_ERROR", error instanceof Error ? error.message : error);
      json(res, 502, { error: "Unable to load social data." });
    }
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    json(res, 405, { error: "Method Not Allowed" });
    return;
  }

  if (!allowWrite(clientIp(req))) {
    json(res, 429, { error: "Too many requests." });
    return;
  }

  const body = parseBody(req);
  const action = String(body.action || "").trim();
  const actor = cleanVisitor(body.visitor);
  if (!actor) {
    json(res, 400, { error: "Missing visitor." });
    return;
  }

  try {
    let ledger;
    if (action === "like") {
      const key = cleanKey(body.key);
      if (!key) {
        json(res, 400, { error: "Invalid like target." });
        return;
      }
      const liked = Boolean(body.liked);
      ledger = await mutateLedger((current) => {
        const voters = toggleVote(current.voters[key], actor, liked);
        current.voters[key] = voters;
        current.likes[key] = voters.length;
        if (!voters.length) {
          delete current.voters[key];
          delete current.likes[key];
        }
        return current;
      });
    } else if (action === "comment") {
      const target = cleanKey(body.target);
      const text = cleanBody(body.body || body.text, 500);
      if (!target || !text) {
        json(res, 400, { error: "Invalid comment." });
        return;
      }
      const entry = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName(body.name),
        body: text,
        text,
        createdAt: new Date().toISOString(),
      };
      ledger = await mutateLedger((current) => {
        const rows = Array.isArray(current.comments[target]) ? current.comments[target] : [];
        current.comments[target] = [entry, ...rows].slice(0, 120);
        return current;
      });
    } else if (action === "wall-add") {
      const text = cleanBody(body.body, 280);
      if (!text) {
        json(res, 400, { error: "Invalid note." });
        return;
      }
      const note = {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName(body.name),
        body: text,
        color: WALL_COLORS.has(body.color) ? body.color : "lilac",
        x: Math.min(78, Math.max(2, Number(body.x) || 12)),
        y: Math.min(72, Math.max(2, Number(body.y) || 12)),
        w: Math.min(280, Math.max(180, Number(body.w) || 220)),
        likedCount: 0,
        createdAt: new Date().toISOString(),
      };
      ledger = await mutateLedger((current) => {
        current.wall = [note, ...current.wall].slice(0, 160);
        return current;
      });
    } else if (action === "wall-like") {
      const id = cleanKey(body.id);
      if (!id) {
        json(res, 400, { error: "Invalid note." });
        return;
      }
      const liked = Boolean(body.liked);
      ledger = await mutateLedger((current) => {
        const note = current.wall.find((item) => item.id === id);
        if (!note) return current;
        const voters = toggleVote(current.wallVoters[id], actor, liked);
        current.wallVoters[id] = voters;
        note.likedCount = voters.length;
        if (!voters.length) delete current.wallVoters[id];
        return current;
      });
    } else if (action === "wall-move") {
      const id = cleanKey(body.id);
      if (!id) {
        json(res, 400, { error: "Invalid note." });
        return;
      }
      ledger = await mutateLedger((current) => {
        current.wall = current.wall.map((note) => (
          note.id === id
            ? {
                ...note,
                x: Math.min(78, Math.max(2, Number(body.x) || note.x)),
                y: Math.min(72, Math.max(2, Number(body.y) || note.y)),
              }
            : note
        ));
        return current;
      });
    } else {
      json(res, 400, { error: "Unknown action." });
      return;
    }

    json(res, 200, { ok: true, ...publicSnapshot(ledger, actor) });
  } catch (error) {
    console.error("SOCIAL_POST_ERROR", error instanceof Error ? error.message : error);
    json(res, 502, { error: "Unable to save social data." });
  }
}
