// Preview shim: forwards platform API calls to production gatekeeper,
// which holds the service credentials. Same Firestore, same login.
//
// Fix (16/12/2026): Bruno's correct-PIN login failed via preview while
// production worked. The old shim dropped the client's x-forwarded-for,
// so production saw every preview attempt from one shared Vercel egress
// IP — the gatekeeper's per-IP login throttle then counted all preview
// tries (Bruno's + our tests) against a single bucket. Forward the
// original client IP (and user-agent), ask for an uncompressed body,
// retry once on a transient upstream failure, and log status/bytes so
// any remaining failure is diagnosable from runtime logs.
module.exports = async (req, res) => {
  const started = Date.now();
  const body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
  let action = "?";
  try { action = JSON.parse(body).action || "?"; } catch (e) {}
  const clientIp = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const headers = {
    "Content-Type": "application/json",
    "Accept-Encoding": "identity",
  };
  if (clientIp) headers["x-forwarded-for"] = clientIp;
  if (req.headers["user-agent"]) headers["user-agent"] = req.headers["user-agent"];

  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch("https://teacherbrunocutrim.vercel.app/api/platform", {
        method: "POST",
        headers,
        body,
      });
      const text = await r.text();
      let upstreamError = "";
      if (!r.ok) {
        try { upstreamError = JSON.parse(text).error || ""; } catch (e) {}
      }
      console.log(
        `[preview-proxy] action=${action} attempt=${attempt} upstream=${r.status}` +
        `${upstreamError ? ` error=${upstreamError}` : ""} bytes=${text.length} ms=${Date.now() - started}`
      );
      if ((r.status === 502 || r.status === 503 || r.status === 504) && attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        continue;
      }
      res
        .status(r.status)
        .setHeader("Content-Type", "application/json")
        .setHeader("x-preview-upstream-status", String(r.status))
        .send(text);
      return;
    } catch (e) {
      lastError = e;
      console.log(`[preview-proxy] action=${action} attempt=${attempt} fetch-failed=${String((e && e.message) || e)} ms=${Date.now() - started}`);
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }
  res.status(502).json({ error: "preview-proxy-failed", detail: String((lastError && lastError.message) || lastError || "") });
};
