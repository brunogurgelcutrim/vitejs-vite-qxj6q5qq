import webpush from "web-push";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const { subscription, title, body } = req.body || {};
  if (!subscription || !subscription.endpoint) return res.status(400).json({ error: "subscription" });
  webpush.setVapidDetails(
    "mailto:srcutrim@gmail.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  try {
    await webpush.sendNotification(
      subscription,
      JSON.stringify({ title: title || "Teacher Bruno", body: body || "You have a new message!" })
    );
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ error: "push failed", status: e.statusCode || null });
  }
}
