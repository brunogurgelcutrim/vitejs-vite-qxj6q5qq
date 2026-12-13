// api/push.js
import { createRequire } from "module";
var webpush = createRequire(import.meta.url)("web-push");
async function handler(req, res) {
  try {
    if (req.method !== "POST") return res.status(405).json({ error: "method" });
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { subscription, title, body: text } = body;
    if (!subscription || !subscription.endpoint) return res.status(400).json({ error: "subscription" });
    if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
      return res.status(500).json({ error: "vapid env missing" });
    }
    webpush.setVapidDetails(
      "mailto:srcutrim@gmail.com",
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
    await webpush.sendNotification(
      subscription,
      JSON.stringify({ title: title || "Teacher Bruno", body: text || "You have a new message!" })
    );
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ error: String(e && e.message || e), status: e.statusCode || null });
  }
}
export {
  handler as default
};
