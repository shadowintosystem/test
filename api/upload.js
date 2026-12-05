import { put } from "@vercel/blob";
import { who } from "../lib/auth.js";
export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== "POST" || who(req.query.pw) !== "admin") return res.status(403).json({ error: "no" });
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const buf = Buffer.concat(chunks);
  if (buf.length > 4 * 1024 * 1024) return res.status(413).json({ error: "max 4MB" });
  const name = String(req.query.name || "voice").replace(/[^\w.-]/g, "_");
  const blob = await put("voices/" + name, buf, {
    access: "public",
    addRandomSuffix: true,
    contentType: req.headers["content-type"] || "audio/mpeg",
  });
  res.json({ url: blob.url });
}
