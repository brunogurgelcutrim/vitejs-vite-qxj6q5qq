// Preview shim: forwards platform API calls to production gatekeeper,
// which holds the service credentials. Same Firestore, same login.
module.exports = async (req, res) => {
  try {
    const body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    const r = await fetch("https://teacherbrunocutrim.vercel.app/api/platform", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    const text = await r.text();
    res.status(r.status).setHeader("Content-Type", "application/json").send(text);
  } catch (e) {
    res.status(502).json({ error: "preview-proxy-failed" });
  }
};
