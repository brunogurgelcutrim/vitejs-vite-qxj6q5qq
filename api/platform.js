// Teacher Bruno platform gatekeeper (security redesign, 15/12/2026).
//
// Firestore rules only allow Bruno (email/password, verified) and this
// service account to touch tb_students / tb_settings. Students never talk
// to Firestore directly: they log in here with name + PIN, get a signed
// session token, and every read/write is scoped to their own document.
// The Gemini API key lives in tb_settings/admin (Bruno/service only) and
// is used server-side here — it never reaches a student's browser.

const crypto = require("crypto");

const FIREBASE_API_KEY = "AIzaSyC7Caiog6aFmK68aqFFuwvvEdw22QAj7Yw";
const PROJECT_ID = "teacher-bruno-academy-583b7";
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const BRUNO_EMAILS = ["brunogurgelcutrim@gmail.com", "srcutrim@gmail.com"];
const GEMINI_MODELS = new Set([
  "gemini-3.8-flash-lite-tts",
  "gemini-2.5-flash-preview-tts",
  "gemini-3.5-flash-lite",
  "gemini-3-flash-preview",
]);
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

// ---------- Firestore value conversion (mirrors the client) ----------
const toFsValue = (val) => {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number")
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) return { arrayValue: { values: val.map(toFsValue) } };
  if (typeof val === "object") {
    const fields = {};
    Object.entries(val).forEach(([k, v]) => {
      if (v !== undefined) fields[k] = toFsValue(v);
    });
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
};
const toFsFields = (obj) => {
  const fields = {};
  Object.entries(obj || {}).forEach(([k, v]) => {
    if (v !== undefined) fields[k] = toFsValue(v);
  });
  return { fields };
};
const fromFsValue = (v) => {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return Boolean(v.booleanValue);
  if ("nullValue" in v) return null;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromFsValue);
  if ("mapValue" in v) {
    const out = {};
    Object.entries(v.mapValue.fields || {}).forEach(([k, x]) => (out[k] = fromFsValue(x)));
    return out;
  }
  return null;
};
const fromFsDoc = (doc) => {
  const out = {};
  Object.entries((doc && doc.fields) || {}).forEach(([k, v]) => (out[k] = fromFsValue(v)));
  return out;
};

// ---------- Service account token (cached per warm instance) ----------
let serviceToken = null;
let serviceTokenExpiry = 0;
async function getServiceToken() {
  if (serviceToken && Date.now() < serviceTokenExpiry) return serviceToken;
  const email = process.env.PLATFORM_SERVICE_EMAIL;
  const password = process.env.PLATFORM_SERVICE_PASSWORD;
  if (!email || !password) throw new Error("service env missing");
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  if (!res.ok) throw new Error("service auth failed");
  const data = await res.json();
  serviceToken = data.idToken;
  serviceTokenExpiry = Date.now() + (Number(data.expiresIn || 3600) - 300) * 1000;
  return serviceToken;
}
async function fsFetch(path, options = {}) {
  const token = await getServiceToken();
  return fetch(`${FS_BASE}${path}`, {
    ...options,
    headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
  });
}

// ---------- Signed student session ----------
const b64url = (buf) =>
  Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function signSession(studentId) {
  const secret = process.env.PLATFORM_SESSION_SECRET;
  if (!secret) throw new Error("session env missing");
  const payload = b64url(JSON.stringify({ sid: studentId, exp: Date.now() + SESSION_TTL_MS }));
  const sig = b64url(crypto.createHmac("sha256", secret).update(payload).digest());
  return `${payload}.${sig}`;
}
function verifySession(token) {
  try {
    const secret = process.env.PLATFORM_SESSION_SECRET;
    if (!secret || !token || typeof token !== "string") return null;
    const [payload, sig] = token.split(".");
    if (!payload || !sig) return null;
    const expected = b64url(crypto.createHmac("sha256", secret).update(payload).digest());
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString());
    if (!data.sid || !data.exp || Date.now() > data.exp) return null;
    return data.sid;
  } catch (e) {
    return null;
  }
}

// ---------- Helpers ----------
const normalizeName = (n) =>
  String(n || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
function nameMatches(storedName, typedName) {
  const stored = normalizeName(storedName);
  const typed = normalizeName(typedName);
  if (!stored || !typed) return false;
  return (
    stored === typed ||
    stored.split(" ")[0] === typed ||
    typed.split(" ")[0] === stored ||
    stored.split(" ")[0] === typed.split(" ")[0]
  );
}
async function listStudents() {
  const res = await fsFetch(`/tb_students?pageSize=100`);
  if (!res.ok) throw new Error(`students read ${res.status}`);
  const data = await res.json();
  return (data.documents || []).map((doc) => {
    const parsed = fromFsDoc(doc);
    return { ...parsed, id: parsed.id || doc.name.split("/").pop() };
  });
}
const publicStudent = (s) => {
  if (!s) return s;
  const { pin, pushSubscription, teacherNotes, ...rest } = s;
  return rest;
};
const leagueOf = (students) =>
  students.map((s) => ({
    id: s.id,
    name: s.name,
    xp: Number(s.xp) || 0,
    weekKey: s.weekKey || null,
    weeklyXp: Number(s.weeklyXp) || 0,
  }));

// Best-effort login throttling per warm instance (PINs are short).
const loginAttempts = new Map();
// Only FAILED logins count toward the throttle, and a successful login
// clears the record — a legitimate student can never lock himself out
// by logging in correctly many times (Handson incident, 15/12/2026).
function loginThrottled(key) {
  const rec = loginAttempts.get(key);
  if (!rec) return false;
  if (Date.now() - rec.first > 10 * 60 * 1000) {
    loginAttempts.delete(key);
    return false;
  }
  return rec.count > 20;
}
function recordLoginFailure(key) {
  const now = Date.now();
  const rec = loginAttempts.get(key);
  if (!rec || now - rec.first > 10 * 60 * 1000) {
    loginAttempts.set(key, { count: 1, first: now });
    return;
  }
  rec.count += 1;
  loginAttempts.set(key, rec);
}

async function verifyTeacherToken(idToken) {
  if (!idToken) return false;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return false;
    const data = await res.json();
    const user = (data.users || [])[0];
    return Boolean(
      user && user.emailVerified && BRUNO_EMAILS.includes(String(user.email || "").toLowerCase())
    );
  } catch (e) {
    return false;
  }
}
async function authorize(req, body) {
  const sid = verifySession(body.sessionToken);
  if (sid) return { sid };
  if (body.teacherIdToken && (await verifyTeacherToken(body.teacherIdToken)))
    return { teacher: true };
  return null;
}

async function geminiKey() {
  const res = await fsFetch(`/tb_settings/admin`);
  if (!res.ok) return "";
  const doc = fromFsDoc(await res.json());
  return String(doc.geminiApiKey || "").trim();
}

module.exports = async (req, res) => {
  try {
    if (req.method !== "POST") return res.status(405).json({ error: "method" });
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const action = body.action;

    if (action === "login") {
      const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0] || "unknown";
      const throttleKey = `${ip}:${normalizeName(body.name)}`;
      if (loginThrottled(throttleKey))
        return res.status(429).json({ error: "too-many-attempts" });
      // Fresh server-side lookup on every login — never a cached list,
      // so a registered student is never told he does not exist.
      const students = await listStudents();
      const stu = students.find((s) => nameMatches(s.name, body.name));
      if (!stu) {
        recordLoginFailure(throttleKey);
        return res.status(404).json({ error: "name-not-found" });
      }
      if (stu.pin && String(body.pin || "").trim() !== String(stu.pin).trim()) {
        recordLoginFailure(throttleKey);
        return res.status(401).json({ error: "wrong-pin" });
      }
      loginAttempts.delete(throttleKey);
      return res.status(200).json({
        sessionToken: signSession(stu.id),
        student: publicStudent(stu),
        league: leagueOf(students),
      });
    }

    const auth = await authorize(req, body);
    if (!auth) return res.status(401).json({ error: "unauthorized" });

    if (action === "me") {
      if (!auth.sid) return res.status(403).json({ error: "student-only" });
      const students = await listStudents();
      const stu = students.find((s) => s.id === auth.sid);
      if (!stu) return res.status(404).json({ error: "not-found" });
      return res.status(200).json({ student: publicStudent(stu), league: leagueOf(students) });
    }

    if (action === "save") {
      if (!auth.sid) return res.status(403).json({ error: "student-only" });
      const fields = body.fields || {};
      // A student can never change identity/credential fields.
      delete fields.pin;
      delete fields.teacherNotes;
      delete fields.id;
      delete fields.name;
      const keys = Object.keys(fields);
      if (keys.length === 0) return res.status(200).json({ ok: true });
      const mask = keys.map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join("&");
      const r = await fsFetch(`/tb_students/${encodeURIComponent(auth.sid)}?${mask}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toFsFields(fields)),
      });
      if (!r.ok) return res.status(502).json({ error: `save ${r.status}` });
      return res.status(200).json({ ok: true });
    }

    if (action === "audio-get" || action === "audio-put") {
      const ownerId = auth.sid || body.studentId;
      if (!ownerId || !body.audioId) return res.status(400).json({ error: "audio params" });
      const path = `/tb_students/${encodeURIComponent(ownerId)}/audios/${encodeURIComponent(body.audioId)}`;
      if (action === "audio-get") {
        const r = await fsFetch(path);
        if (!r.ok) return res.status(404).json({ error: "audio-not-found" });
        const doc = fromFsDoc(await r.json());
        return res.status(200).json({ audioDataUrl: doc.audioDataUrl || null });
      }
      const r = await fsFetch(path, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toFsFields({ audioDataUrl: body.audioDataUrl })),
      });
      if (!r.ok) return res.status(502).json({ error: `audio save ${r.status}` });
      return res.status(200).json({ ok: true });
    }

    if (action === "tts-cache-get" || action === "tts-cache-put") {
      const id = String(body.cacheId || "");
      if (!/^tts-[a-z0-9-]+$/i.test(id)) return res.status(400).json({ error: "cache id" });
      if (action === "tts-cache-get") {
        const r = await fsFetch(`/tb_settings/${encodeURIComponent(id)}`);
        if (!r.ok) return res.status(404).json({ error: "cache-miss" });
        const doc = fromFsDoc(await r.json());
        if (!doc.chunks) return res.status(404).json({ error: "cache-miss" });
        let data = doc.data || "";
        for (let i = 1; i < Number(doc.chunks); i++) {
          const rr = await fsFetch(`/tb_settings/${encodeURIComponent(`${id}-${i}`)}`);
          if (!rr.ok) return res.status(404).json({ error: "cache-miss" });
          data += fromFsDoc(await rr.json()).data || "";
        }
        return res.status(200).json({ data });
      }
      const chunks = Array.isArray(body.chunks) ? body.chunks : [];
      if (chunks.length === 0 || chunks.length > 8)
        return res.status(400).json({ error: "chunks" });
      for (let i = 0; i < chunks.length; i++) {
        const docId = i === 0 ? id : `${id}-${i}`;
        const fields = { data: String(chunks[i] || "") };
        if (i === 0) {
          fields.chunks = chunks.length;
          fields.createdAt = new Date().toISOString();
        }
        const r = await fsFetch(`/tb_settings/${encodeURIComponent(docId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toFsFields(fields)),
        });
        if (!r.ok) return res.status(502).json({ error: `cache save ${r.status}` });
      }
      return res.status(200).json({ ok: true });
    }

    if (action === "gemini") {
      const model = String(body.model || "");
      if (!GEMINI_MODELS.has(model)) return res.status(400).json({ error: "model" });
      const key = await geminiKey();
      if (!key) return res.status(503).json({ error: "missing-key" });
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body.payload || {}),
        }
      );
      const data = await r.json().catch(() => ({}));
      return res.status(r.status).json(data);
    }

    return res.status(400).json({ error: "unknown-action" });
  } catch (e) {
    return res.status(500).json({ error: String((e && e.message) || e) });
  }
};
