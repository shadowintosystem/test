import { Redis } from "@upstash/redis";
import { who } from "../lib/auth.js";
const redis = Redis.fromEnv();

export default async function handler(req, res) {
  const me = who(req.query.pw);
  if (!me) return res.status(401).json({ error: "bad" });

  if (req.method === "GET") {
    const h = (await redis.hgetall("msgs")) || {};
    let list = Object.values(h);
    if (me !== "admin") list = list.filter((m) => m.to === me);
    list.sort((a, b) => b.ts - a.ts);
    return res.json({ user: me, msgs: list });
  }

  if (me !== "admin") return res.status(403).json({ error: "no" });

  if (req.method === "POST") {
    const b = req.body || {};
    if (!["hogan", "pure", "bahr"].includes(b.to)) return res.status(400).json({ error: "to" });
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const msg = {
      id,
      to: b.to,
      text: String(b.text || "").slice(0, 2000),
      audio: /^https:\/\//.test(b.audio || "") ? b.audio : null,
      kind: ["msg", "threat", "location"].includes(b.kind) ? b.kind : "msg",
      lat: b.lat ? String(b.lat).slice(0, 20) : null,
      lng: b.lng ? String(b.lng).slice(0, 20) : null,
      ts: Date.now(),
    };
    await redis.hset("msgs", { [id]: msg });
    return res.json({ ok: 1 });
  }

  if (req.method === "DELETE") {
    await redis.hdel("msgs", String(req.query.id || ""));
    return res.json({ ok: 1 });
  }
  res.status(405).end();
}
