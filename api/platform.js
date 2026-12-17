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
// Firestore doc ids coming from clients must never contain path
// separators or dot-segments: audioId ".." used to normalize the
// /tb_students/{sid}/audios/.. URL onto the student doc itself and a
// chunked PATCH without updateMask would replace the whole profile.
const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;
// Real Web Push endpoints only — a student could otherwise store an
// arbitrary URL as pushSubscription and Bruno's reply would POST to it
// (SSRF/spam from our server).
const PUSH_HOST_SUFFIXES = [
  "fcm.googleapis.com", "android.googleapis.com", "push.apple.com",
  "push.services.mozilla.com", "notify.windows.com",
];
const validPushSubscription = (sub) => {
  try {
    if (!sub || typeof sub !== "object") return false;
    const u = new URL(String(sub.endpoint || ""));
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    if (!PUSH_HOST_SUFFIXES.some((h) => host === h || host.endsWith(`.${h}`))) return false;
    const keys = sub.keys || {};
    // Max lengths too: an unbounded endpoint/key (or extra fields, dropped
    // by the save normalizer) could bloat the student doc past 1MiB.
    return String(sub.endpoint).length <= 1000 &&
      typeof keys.p256dh === "string" && keys.p256dh.length > 20 && keys.p256dh.length <= 200 &&
      typeof keys.auth === "string" && keys.auth.length > 5 && keys.auth.length <= 100;
  } catch (e) { return false; }
};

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
  // Paginate: pageSize=100 alone would make student #101 unable to log in.
  const out = [];
  let pageToken = "";
  for (let page = 0; page < 20; page++) {
    const res = await fsFetch(`/tb_students?pageSize=100${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ""}`);
    if (!res.ok) throw new Error(`students read ${res.status}`);
    const data = await res.json();
    (data.documents || []).forEach((doc) => {
      const parsed = fromFsDoc(doc);
      out.push({ ...parsed, id: parsed.id || doc.name.split("/").pop(), _updateTime: doc.updateTime || null });
    });
    pageToken = data.nextPageToken || "";
    if (!pageToken) break;
  }
  return out;
}
const publicStudent = (s) => {
  if (!s) return s;
  const { pin, pushSubscription, teacherNotes, ...rest } = s;
  return rest;
};
const leagueOf = (students) =>
  students
    // Demo/test accounts are for showcasing, never league competitors:
    // real students were seeing "Aluno" (Aluno Demo) in the weekly league.
    .filter((s) => !s.isDemo && !/^(aluno demo|demo|test)$/i.test(String(s.name || "").trim()))
    .map((s) => ({
    id: s.id,
    // First name only: the league never needs classmates' full names.
    name: String(s.name || "Student").trim().split(/\s+/)[0],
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

// bodyParser off (config below): malformed JSON must reach OUR handler
// and return 400, not die in the platform parser as a 500.
async function readJsonBody(req) {
  // Legacy Node handler: read the raw stream BEFORE touching req.body —
  // its getter parses JSON and throws on malformed input (500/502).
  if (req && typeof req[Symbol.asyncIterator] === "function") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    if (raw) return raw;
  }
  if (req.body !== undefined && req.body !== null && req.body !== "") return req.body;
  return {};
}

const platformHandler = async (req, res) => {
  try {
    if (req.method !== "POST") return res.status(405).json({ error: "method" });
    let body = await readJsonBody(req);
    if (typeof body === "string") {
      try { body = JSON.parse(body); }
      catch (e) { return res.status(400).json({ error: "invalid-json" }); }
    }
    if (!body || typeof body !== "object" || Array.isArray(body))
      return res.status(400).json({ error: "invalid-json" });
    const action = body.action;

    if (action === "login") {
      const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0] || "unknown";
      // Throttle by FIRST name token: varying the surname ("Handson X",
      // "Handson Y"...) used to mint a fresh throttle bucket per try
      // against the same account.
      const throttleKey = `${ip}:${normalizeName(body.name).split(" ")[0] || ""}`;
      if (loginThrottled(throttleKey))
        return res.status(429).json({ error: "too-many-attempts" });
      // Fresh server-side lookup on every login — never a cached list,
      // so a registered student is never told he does not exist.
      const students = await listStudents();
      const typedPin = String(body.pin ?? "").trim();
      // Empty PIN is always denied — including a student whose stored PIN
      // is empty/missing (that used to accept ANY pin, even blank).
      if (!typedPin) {
        recordLoginFailure(throttleKey);
        return res.status(401).json({ error: "wrong-pin" });
      }
      const candidates = students.filter((s) => nameMatches(s.name, body.name));
      if (candidates.length === 0) {
        recordLoginFailure(throttleKey);
        return res.status(404).json({ error: "name-not-found" });
      }
      // First-name collision: an exact full-name match wins the pool;
      // otherwise the PIN disambiguates among same-first-name students.
      // A unique first name (e.g. Handson) keeps logging in as before.
      const typedNorm = normalizeName(body.name);
      const exact = candidates.filter((s) => normalizeName(s.name) === typedNorm);
      const pool = exact.length > 0 ? exact : candidates;
      const matches = pool.filter((s) =>
        String(s.pin ?? "").trim() !== "" && String(s.pin).trim() === typedPin);
      if (matches.length > 1) {
        recordLoginFailure(throttleKey);
        return res.status(409).json({ error: "ambiguous-name" });
      }
      if (matches.length === 0) {
        recordLoginFailure(throttleKey);
        return res.status(401).json({ error: "wrong-pin" });
      }
      const stu = matches[0];
      loginAttempts.delete(throttleKey);
      return res.status(200).json({
        sessionToken: signSession(stu.id),
        student: publicStudent(stu),
        league: leagueOf(students),
      });
    }

    const auth = await authorize(req, body);
    if (!auth) return res.status(401).json({ error: "unauthorized" });
    // A deleted student's 30-day session must not keep burning Gemini
    // quota or writing audio/cache: cost/storage actions re-check that
    // the student still exists (save/me already 404 on their own).
    if (auth.sid && ["gemini", "tts-cache-put", "tts-cache-put-chunk", "tts-cache-put-commit", "audio-put", "audio-put-chunk", "audio-put-commit", "audio-get"].includes(action)) {
      const chk = await fsFetch(`/tb_students/${encodeURIComponent(auth.sid)}`);
      if (!chk.ok) return res.status(401).json({ error: "unauthorized" });
    }

    if (action === "me") {
      if (!auth.sid) return res.status(403).json({ error: "student-only" });
      const students = await listStudents();
      const stu = students.find((s) => s.id === auth.sid);
      if (!stu) return res.status(404).json({ error: "not-found" });
      return res.status(200).json({ student: publicStudent(stu), league: leagueOf(students) });
    }

    if (action === "save") {
      if (!auth.sid) return res.status(403).json({ error: "student-only" });
      // WHITELIST: a student save may only write their own learning
      // progress. Identity, credentials, level, lesson locks/homework and
      // teacher notes are teacher-only (direct Firestore) and are dropped
      // here — a student can never auto-unlock a lesson or edit identity.
      const STUDENT_WRITABLE = new Set([
        "submissions", "activityLog", "mistakeBank", "reviewItems", "chunkSeedV1",
        "xp", "weeklyXp", "weekKey", "streak", "streakFreezes", "lastPracticeDay",
        "bestStreak", "lastActivityAt", "dailyGoalDay", "dailyGoalCount",
        "completedLessons", "lessonGrades", "activeLessonId", "livePresence",
        "profileAnswers", "profileUpdatedAt", "personalQuestions",
        "shadowSentences", "pushSubscription",
      ]);
      const raw = body.fields || {};
      const fields = {};
      Object.keys(raw).forEach((k) => { if (STUDENT_WRITABLE.has(k)) fields[k] = raw[k]; });

      // Current doc: needed for value guards + the updateTime precondition.
      const curRes = await fsFetch(`/tb_students/${encodeURIComponent(auth.sid)}`);
      if (!curRes.ok) return res.status(404).json({ error: "not-found" });
      const curDoc = await curRes.json();
      const cur = fromFsDoc(curDoc);
      if (body.expectedUpdateTime && curDoc.updateTime &&
          body.expectedUpdateTime !== curDoc.updateTime)
        return res.status(409).json({ error: "conflict" });

      const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);
      // XP: client awards are small (<= ~50/save). Cap growth per save and
      // never let a student save lower XP (teacher edits go direct).
      if ("xp" in fields) {
        const curXp = num(cur.xp) || 0;
        const want = num(fields.xp);
        fields.xp = want === null ? curXp : Math.max(curXp, Math.min(want, curXp + 200));
      }
      const wkNow = (() => {
        const key = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Fortaleza",
          year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
        const noon = new Date(`${key}T12:00:00Z`);
        noon.setUTCDate(noon.getUTCDate() - ((noon.getUTCDay() + 6) % 7));
        return noon.toISOString().slice(0, 10);
      })();
      // weekKey alone (no weeklyXp in the save) must not plant a fake week
      // that the next save then treats as a real week change.
      if ("weekKey" in fields && fields.weekKey !== wkNow && fields.weekKey !== cur.weekKey)
        fields.weekKey = cur.weekKey;
      if ("weeklyXp" in fields) {
        // Only the CURRENT Fortaleza week may reset weeklyXp. Accepting any
        // different weekKey let a student alternate two fake weeks and
        // farm +200 league XP per save.
        const isNewRealWeek = fields.weekKey === wkNow && cur.weekKey !== wkNow;
        const curW = num(cur.weeklyXp) || 0;
        const want = num(fields.weeklyXp);
        fields.weeklyXp = want === null ? curW
          : isNewRealWeek ? Math.max(0, Math.min(want, 200))
          : Math.max(curW, Math.min(want, curW + 200));
        if (fields.weekKey !== undefined && fields.weekKey !== wkNow && fields.weekKey !== cur.weekKey)
          fields.weekKey = cur.weekKey;
      }
      // Streak may only grow on the REAL current Fortaleza day, once.
      // "Different from stored" was farmable by alternating two fake
      // past dates (+1 streak per save); any non-today value is reverted.
      const todayFortaleza = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Fortaleza", year: "numeric", month: "2-digit", day: "2-digit",
      }).format(new Date());
      const practiceAdvanced = fields.lastPracticeDay === todayFortaleza &&
        cur.lastPracticeDay !== todayFortaleza;
      if (fields.lastPracticeDay !== undefined && fields.lastPracticeDay !== todayFortaleza)
        fields.lastPracticeDay = cur.lastPracticeDay;
      if ("streak" in fields) {
        const curS = num(cur.streak) || 0;
        const want = num(fields.streak);
        fields.streak = want === null ? curS
          : Math.max(0, Math.min(want, practiceAdvanced ? curS + 1 : curS));
      }
      if ("bestStreak" in fields) {
        const curB = num(cur.bestStreak) || 0;
        const want = num(fields.bestStreak);
        fields.bestStreak = want === null ? curB
          : Math.max(curB, Math.min(want, practiceAdvanced ? curB + 1 : curB));
      }
      if ("streakFreezes" in fields) {
        // Freezes are EARNED (+1 crossing a 7-day milestone, same save)
        // or consumed (decrease). A student save must not simply grant
        // itself 2 freezes on demand.
        const curF = num(cur.streakFreezes) || 0;
        const curS = num(cur.streak) || 0;
        const newS = num(fields.streak) ?? curS;
        const earned = practiceAdvanced && Math.floor(newS / 7) > Math.floor(curS / 7) ? 1 : 0;
        const want = num(fields.streakFreezes);
        fields.streakFreezes = want === null ? curF
          : Math.max(0, Math.min(want, 2, curF + earned));
      }
      if ("dailyGoalCount" in fields) {
        const want = num(fields.dailyGoalCount);
        fields.dailyGoalCount = want === null ? 0 : Math.max(0, Math.min(want, 50));
      }
      if ("lessonGrades" in fields && fields.lessonGrades && typeof fields.lessonGrades === "object") {
        const grades = {};
        Object.entries(fields.lessonGrades).forEach(([k, v]) => {
          const g = num(v);
          if (g !== null) grades[k] = Math.max(0, Math.min(100, g));
        });
        fields.lessonGrades = grades;
      }
      // Completed lessons only ever grow from a student save.
      if ("completedLessons" in fields && Array.isArray(fields.completedLessons)) {
        fields.completedLessons = Array.from(new Set([
          ...(Array.isArray(cur.completedLessons) ? cur.completedLessons : []),
          ...fields.completedLessons.filter((x) => typeof x === "string"),
        ]));
      }
      // Teacher feedback is Bruno's: a student save may only flip
      // seenByStudent on feedback that already exists; it can never
      // create, edit or delete teacherFeedback, and AI scores are clamped.
      const guardItems = (incoming, current) => {
        if (!Array.isArray(incoming)) return undefined;
        const curById = Object.fromEntries(
          (Array.isArray(current) ? current : []).filter((x) => x && x.id).map((x) => [x.id, x]));
        return incoming.filter((x) => x && typeof x === "object").map((item) => {
          const out = { ...item };
          // Re-record replaces the same exercise under a NEW id: carry
          // Bruno's feedback from the replaced attempt (server copy only,
          // never client-supplied) so re-recording never erases it.
          const replaced = !curById[item.id] && Array.isArray(current)
            ? current.find((x) => x && x.teacherFeedback &&
                x.lessonId === item.lessonId &&
                x.promptTitle === item.promptTitle &&
                x.promptQuestion === item.promptQuestion)
            : null;
          const before = curById[item.id] || replaced;
          if (before && before.teacherFeedback) {
            out.teacherFeedback = {
              ...before.teacherFeedback,
              seenByStudent: out.teacherFeedback && out.teacherFeedback.seenByStudent === true
                ? true : before.teacherFeedback.seenByStudent,
            };
          } else {
            delete out.teacherFeedback;
          }
          if (out.aiEvaluation && typeof out.aiEvaluation === "object") {
            const sc = num(out.aiEvaluation.score);
            out.aiEvaluation = { ...out.aiEvaluation, score: sc === null ? 0 : Math.max(0, Math.min(100, Math.round(sc))) };
          }
          return out;
        });
      };
      if ("submissions" in fields) fields.submissions = guardItems(fields.submissions, cur.submissions);
      if ("activityLog" in fields) fields.activityLog = guardItems(fields.activityLog, cur.activityLog);
      ["submissions", "activityLog", "mistakeBank", "reviewItems"].forEach((k) => {
        if (k in fields && !Array.isArray(fields[k])) delete fields[k];
      });
      // Bounded collections: an unbounded save could bloat the student
      // doc past Firestore's 1MiB limit and break every future save.
      // All four collections are NEWEST-FIRST in the client ([new, ...old]),
      // so the cap keeps slice(0, N) — slice(-N) kept the OLDEST items and
      // silently dropped the student's newest answers (round-7 audit).
      // Caps aligned with the client (800/600) and never drop an item
      // carrying teacher feedback just for being old.
      const capKeepingFeedback = (list, cap) =>
        list.length <= cap ? list
          : [...list.slice(0, cap), ...list.slice(cap).filter((x) => x && x.teacherFeedback)];
      if (Array.isArray(fields.submissions)) fields.submissions = capKeepingFeedback(fields.submissions, 800);
      if (Array.isArray(fields.activityLog)) fields.activityLog = capKeepingFeedback(fields.activityLog, 600);
      if (Array.isArray(fields.mistakeBank)) fields.mistakeBank = fields.mistakeBank.slice(0, 300);
      if (Array.isArray(fields.reviewItems)) fields.reviewItems = fields.reviewItems.slice(0, 600);
      // Cap string sizes inside items too: count caps alone still let one
      // item carry a multi-MB string and break every future save. Teacher
      // feedback audio (server-restored above) is exempt.
      // Only item.teacherFeedback.audioDataUrl (server-restored) may
      // exceed the string cap, and only up to a bounded size. Any other
      // nested "audioDataUrl" key used to smuggle a multi-MB string
      // into the student doc and break every future save.
      const capDeep = (v, depth = 0, path = "") => {
        if (typeof v === "string")
          return path === "teacherFeedback.audioDataUrl"
            ? v.slice(0, 200000) : v.slice(0, 6000);
        if (Array.isArray(v))
          return depth >= 4 ? [] : v.slice(0, 60).map((x) => capDeep(x, depth + 1, path));
        if (v && typeof v === "object") {
          if (depth >= 4) return {};
          const out = {};
          Object.entries(v).slice(0, 60).forEach(([k, val]) => {
            const key = String(k).slice(0, 80);
            out[key] = capDeep(val, depth + 1, depth === 0 ? key : `${path}.${key}`);
          });
          return out;
        }
        return v;
      };
      ["submissions", "activityLog", "mistakeBank", "reviewItems"].forEach((k) => {
        if (Array.isArray(fields[k]))
          fields[k] = fields[k].map((item) => {
            const capped = capDeep(item);
            // Inline student audio belongs in chunk docs, not the student
            // doc; a huge inline copy would bloat it past 1MiB.
            if (capped && typeof capped.audioDataUrl === "string" &&
                capped.audioDataUrl.length > 200000) delete capped.audioDataUrl;
            return capped;
          });
      });
      // Other writable fields get shape/size caps for the same reason.
      if ("lessonGrades" in fields) {
        if (!fields.lessonGrades || typeof fields.lessonGrades !== "object" || Array.isArray(fields.lessonGrades))
          delete fields.lessonGrades;
        else {
          const grades = {};
          Object.entries(fields.lessonGrades).slice(0, 150).forEach(([k, v]) => {
            const g = num(v);
            if (g !== null && String(k).length <= 40)
              grades[k] = Math.max(0, Math.min(100, g));
          });
          fields.lessonGrades = grades;
        }
      }
      // Non-array completedLessons (huge string/object) bypassed every cap.
      if ("completedLessons" in fields && !Array.isArray(fields.completedLessons))
        delete fields.completedLessons;
      if ("completedLessons" in fields && Array.isArray(fields.completedLessons))
        fields.completedLessons = fields.completedLessons
          .filter((x) => typeof x === "string" && x.length <= 40).slice(0, 200);
      ["personalQuestions", "shadowSentences"].forEach((k) => {
        if (!(k in fields)) return;
        if (!fields[k] || typeof fields[k] !== "object" || Array.isArray(fields[k])) {
          delete fields[k]; return;
        }
        const out = {};
        Object.entries(fields[k]).slice(0, 120).forEach(([lessonId, val]) => {
          if (String(lessonId).length > 40) return;
          const capped = capDeep(val);
          if (JSON.stringify(capped).length <= 20000) out[lessonId] = capped;
        });
        fields[k] = out;
      });
      if ("livePresence" in fields) {
        const lp = fields.livePresence;
        fields.livePresence = lp && typeof lp === "object" && !Array.isArray(lp)
          ? { lessonId: String(lp.lessonId || "").slice(0, 40),
              part: String(lp.part || "").slice(0, 40),
              studioMode: lp.studioMode == null ? null : String(lp.studioMode).slice(0, 40),
              at: String(lp.at || "").slice(0, 40) }
          : null;
      }
      ["activeLessonId", "dailyGoalDay", "profileUpdatedAt", "lastPracticeDay",
       "lastActivityAt", "weekKey"].forEach((k) => {
        if (k in fields && fields[k] != null)
          fields[k] = String(fields[k]).slice(0, 60);
      });
      if ("chunkSeedV1" in fields) fields.chunkSeedV1 = fields.chunkSeedV1 === true;
      if ("pushSubscription" in fields && fields.pushSubscription !== null) {
        if (!validPushSubscription(fields.pushSubscription))
          delete fields.pushSubscription;
        else {
          // Store ONLY the real subscription shape: extra client fields
          // were saved verbatim and could bloat the doc without limit.
          const sub = fields.pushSubscription;
          fields.pushSubscription = {
            endpoint: String(sub.endpoint),
            expirationTime: Number.isFinite(Number(sub.expirationTime)) && sub.expirationTime != null
              ? Number(sub.expirationTime) : null,
            keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
          };
        }
      }
      // Profile answers feed Gemini prompts: cap each answer. A non-object
      // (huge string) bypassed the cap entirely.
      if ("profileAnswers" in fields &&
          (!fields.profileAnswers || typeof fields.profileAnswers !== "object" ||
           Array.isArray(fields.profileAnswers)))
        delete fields.profileAnswers;
      if (fields.profileAnswers && typeof fields.profileAnswers === "object") {
        const capped = {};
        Object.entries(fields.profileAnswers).slice(0, 40).forEach(([k, v]) => {
          if (String(k).length <= 80) capped[k] = String(v ?? "").slice(0, 600);
        });
        fields.profileAnswers = capped;
      }

      const keys = Object.keys(fields).filter((k) => fields[k] !== undefined);
      if (keys.length === 0) return res.status(200).json({ ok: true });
      const mask = keys.map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join("&");
      const pre = body.expectedUpdateTime
        ? `&currentDocument.updateTime=${encodeURIComponent(body.expectedUpdateTime)}` : "";
      const r = await fsFetch(`/tb_students/${encodeURIComponent(auth.sid)}?${mask}${pre}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toFsFields(fields)),
      });
      if (r.status === 412 || r.status === 409) return res.status(409).json({ error: "conflict" });
      if (!r.ok) return res.status(502).json({ error: `save ${r.status}` });
      return res.status(200).json({ ok: true });
    }

    if (["audio-get", "audio-put", "audio-put-chunk", "audio-put-commit", "audio-delete"].includes(action)) {
      const ownerId = auth.sid || body.studentId;
      if (!ownerId || !body.audioId) return res.status(400).json({ error: "audio params" });
      if (!SAFE_ID.test(String(ownerId)) || !SAFE_ID.test(String(body.audioId)))
        return res.status(400).json({ error: "audio params" });
      if (action === "audio-delete") {
        if (!auth.teacher) return res.status(403).json({ error: "teacher-only" });
        const base = `/tb_students/${encodeURIComponent(ownerId)}/audios/${encodeURIComponent(body.audioId)}`;
        const head = await fsFetch(base);
        const n = head.ok ? Number(fromFsDoc(await head.json()).chunks) || 1 : 1;
        for (let i = 0; i < Math.min(n, 16); i++)
          await fsFetch(i === 0 ? base : `${base}-${i}`, { method: "DELETE" });
        return res.status(200).json({ ok: true });
      }
      if (action !== "audio-get" && auth.sid && /-teacher$/.test(String(body.audioId)))
        return res.status(403).json({ error: "teacher-audio-only" });
      // Chunked upload, one chunk per request (staging + commit): all
      // chunks in one JSON body exceeded Vercel's ~4.5MB function limit
      // for 90-120s recordings. Staging docs never touch the live audio
      // until commit, so a failed upload cannot corrupt the old copy.
      if (action === "audio-put-chunk" || action === "audio-put-commit") {
        const uploadId = String(body.uploadId || "");
        const total = Number(body.totalChunks);
        if (!SAFE_ID.test(uploadId) || !Number.isInteger(total) || total < 2 || total > 16)
          return res.status(400).json({ error: "audio-chunk-params" });
        const stagePath = (i) =>
          `/tb_students/${encodeURIComponent(ownerId)}/audios/${encodeURIComponent(`${body.audioId}-up-${uploadId}-${i}`)}`;
        if (action === "audio-put-chunk") {
          const idx = Number(body.chunkIndex);
          if (!Number.isInteger(idx) || idx < 0 || idx >= total ||
              typeof body.chunk !== "string" || body.chunk.length > 650000)
            return res.status(413).json({ error: "audio-too-large" });
          if (idx === 0 && !/^data:audio\/[a-z0-9.+-]+;base64,/i.test(body.chunk))
            return res.status(400).json({ error: "audio-format" });
          const r = await fsFetch(stagePath(idx), {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(toFsFields({ audioDataUrl: body.chunk })),
          });
          if (!r.ok) return res.status(502).json({ error: `audio save ${r.status}` });
          return res.status(200).json({ ok: true });
        }
        const chunks = [];
        for (let i = 0; i < total; i++) {
          const rr = await fsFetch(stagePath(i));
          if (!rr.ok) return res.status(409).json({ error: "audio-chunk-missing" });
          chunks.push(fromFsDoc(await rr.json()).audioDataUrl || "");
        }
        if (!/^data:audio\/[a-z0-9.+-]+;base64,/i.test(chunks[0]) ||
            chunks.some((c) => typeof c !== "string" || c.length > 650000))
          return res.status(400).json({ error: "audio-format" });
        const finalPath = `/tb_students/${encodeURIComponent(ownerId)}/audios/${encodeURIComponent(body.audioId)}`;
        const oldHead = await fsFetch(finalPath);
        const oldN = oldHead.ok ? Number(fromFsDoc(await oldHead.json()).chunks) || 1 : 1;
        for (let i = total - 1; i >= 1; i--) {
          const r = await fsFetch(`${finalPath}-${i}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(toFsFields({ audioDataUrl: chunks[i] })),
          });
          if (!r.ok) return res.status(502).json({ error: `audio save ${r.status}` });
        }
        const r = await fsFetch(finalPath, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toFsFields({ audioDataUrl: chunks[0], chunks: total })),
        });
        if (!r.ok) return res.status(502).json({ error: `audio save ${r.status}` });
        for (let i = total; i < Math.min(oldN, 16); i++)
          await fsFetch(`${finalPath}-${i}`, { method: "DELETE" }).catch(() => {});
        for (let i = 0; i < total; i++)
          await fsFetch(stagePath(i), { method: "DELETE" }).catch(() => {});
        return res.status(200).json({ ok: true });
      }
      const path = `/tb_students/${encodeURIComponent(ownerId)}/audios/${encodeURIComponent(body.audioId)}`;
      if (action === "audio-get") {
        const r = await fsFetch(path);
        if (!r.ok) return res.status(404).json({ error: "audio-not-found" });
        const doc = fromFsDoc(await r.json());
        let audioDataUrl = doc.audioDataUrl || null;
        // Chunked audio (recordings over ~21s of 16kHz WAV exceed one
        // 1MiB Firestore doc): main doc is chunk 0 + count, the rest
        // live in {audioId}-1..n-1. Reassemble transparently.
        const nChunks = Number(doc.chunks) || 1;
        if (audioDataUrl && nChunks > 1) {
          for (let i = 1; i < nChunks; i++) {
            const rr = await fsFetch(`${path}-${i}`);
            if (!rr.ok) return res.status(404).json({ error: "audio-not-found" });
            audioDataUrl += fromFsDoc(await rr.json()).audioDataUrl || "";
          }
        }
        return res.status(200).json({ audioDataUrl });
      }
      // Chunked write: the UI asks for 30-60s answers, but 30s of WAV is
      // ~1.28M base64 chars — a single doc (900k cap) silently rejected
      // every long recording and teacher voice reply. Chunks of <=650k
      // chars, extra chunks first, main doc (commit marker) last.
      if (Array.isArray(body.chunks)) {
        const chunks = body.chunks;
        if (chunks.length === 0 || chunks.length > 16 ||
            chunks.some((c) => typeof c !== "string" || c.length > 650000))
          return res.status(413).json({ error: "audio-too-large" });
        if (!/^data:audio\/[a-z0-9.+-]+;base64,/i.test(chunks[0]))
          return res.status(400).json({ error: "audio-format" });
        for (let i = chunks.length - 1; i >= 1; i--) {
          const r = await fsFetch(`${path}-${i}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(toFsFields({ audioDataUrl: chunks[i] })),
          });
          if (!r.ok) return res.status(502).json({ error: `audio save ${r.status}` });
        }
        const r = await fsFetch(path, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toFsFields({ audioDataUrl: chunks[0], chunks: chunks.length })),
        });
        if (!r.ok) return res.status(502).json({ error: `audio save ${r.status}` });
        return res.status(200).json({ ok: true });
      }
      if (typeof body.audioDataUrl !== "string" || body.audioDataUrl.length > 900000)
        return res.status(413).json({ error: "audio-too-large" });
      if (!/^data:audio\/[a-z0-9.+-]+;base64,/i.test(body.audioDataUrl))
        return res.status(400).json({ error: "audio-format" });
      const r = await fsFetch(path, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toFsFields({ audioDataUrl: body.audioDataUrl, chunks: 1 })),
      });
      if (!r.ok) return res.status(502).json({ error: `audio save ${r.status}` });
      return res.status(200).json({ ok: true });
    }

    if (["tts-cache-get", "tts-cache-put", "tts-cache-put-chunk", "tts-cache-put-commit"].includes(action)) {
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
      // Chunked upload (staging + commit), one chunk per request —
      // same Vercel body-limit fix as audio-put-chunk. Create-only
      // semantics are preserved at commit time.
      if (action === "tts-cache-put-chunk" || action === "tts-cache-put-commit") {
        const uploadId = String(body.uploadId || "");
        const total = Number(body.totalChunks);
        if (!SAFE_ID.test(uploadId) || !Number.isInteger(total) || total < 1 || total > 12)
          return res.status(400).json({ error: "chunks" });
        const stageId = (i) => `${id}-up-${uploadId}-${i}`;
        if (action === "tts-cache-put-chunk") {
          const idx = Number(body.chunkIndex);
          if (!Number.isInteger(idx) || idx < 0 || idx >= total ||
              typeof body.chunk !== "string" || body.chunk.length > 650000)
            return res.status(400).json({ error: "chunks" });
          const r = await fsFetch(`/tb_settings/${encodeURIComponent(stageId(idx))}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(toFsFields({ data: body.chunk })),
          });
          if (!r.ok) return res.status(502).json({ error: `cache save ${r.status}` });
          return res.status(200).json({ ok: true });
        }
        const staged = [];
        for (let i = 0; i < total; i++) {
          const rr = await fsFetch(`/tb_settings/${encodeURIComponent(stageId(i))}`);
          if (!rr.ok) return res.status(409).json({ error: "cache-chunk-missing" });
          staged.push(fromFsDoc(await rr.json()).data || "");
        }
        // Real WAV only: decode the header instead of trusting a prefix.
        let header = Buffer.alloc(0);
        try { header = Buffer.from(staged[0].slice(0, 64), "base64"); } catch (e) {}
        if (header.length < 12 || header.toString("ascii", 0, 4) !== "RIFF" ||
            header.toString("ascii", 8, 12) !== "WAVE" ||
            staged.some((c) => typeof c !== "string" || c.length > 650000))
          return res.status(400).json({ error: "cache-format" });
        const order = [...staged.keys()].slice(1).concat(0);
        let existed = false;
        for (const i of order) {
          const docId = i === 0 ? id : `${id}-${i}`;
          const fields = { data: staged[i] };
          if (i === 0) { fields.chunks = total; fields.createdAt = new Date().toISOString(); }
          const r = await fsFetch(
            `/tb_settings/${encodeURIComponent(docId)}?currentDocument.exists=false`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(toFsFields(fields)),
          });
          if (r.status === 412 || r.status === 409) {
            if (i === 0) existed = true;
            continue;
          }
          if (!r.ok) return res.status(502).json({ error: `cache save ${r.status}` });
        }
        for (let i = 0; i < total; i++)
          await fsFetch(`/tb_settings/${encodeURIComponent(stageId(i))}`, { method: "DELETE" }).catch(() => {});
        return res.status(200).json({ ok: true, existed });
      }
      const chunks = Array.isArray(body.chunks) ? body.chunks : [];
      if (chunks.length === 0 || chunks.length > 12 ||
          chunks.some((c) => typeof c !== "string" || c.length > 650000))
        return res.status(400).json({ error: "chunks" });
      // First-write poisoning guard: only real audio data URLs / WAV
      // base64 may enter the shared cache (create-only does the rest).
      {
        let header = Buffer.alloc(0);
        try { header = Buffer.from(String(chunks[0]).slice(0, 64), "base64"); } catch (e) {}
        if (header.length < 12 || header.toString("ascii", 0, 4) !== "RIFF" ||
            header.toString("ascii", 8, 12) !== "WAVE")
          return res.status(400).json({ error: "cache-format" });
      }
      // Create-only: never overwrite an existing cache entry (a student
      // could otherwise poison the shared TTS audio for everyone).
      // Chunk 0 is the commit marker and is written LAST; every write
      // carries currentDocument.exists=false.
      const order = [...chunks.keys()].slice(1).concat(0);
      for (const i of order) {
        const docId = i === 0 ? id : `${id}-${i}`;
        const fields = { data: String(chunks[i] || "") };
        if (i === 0) {
          fields.chunks = chunks.length;
          fields.createdAt = new Date().toISOString();
        }
        const r = await fsFetch(
          `/tb_settings/${encodeURIComponent(docId)}?currentDocument.exists=false`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toFsFields(fields)),
        });
        if (r.status === 412 || r.status === 409) {
          if (i === 0) return res.status(200).json({ ok: true, existed: true });
          continue; // chunk already there from the original entry: keep it
        }
        if (!r.ok) return res.status(502).json({ error: `cache save ${r.status}` });
      }
      return res.status(200).json({ ok: true });
    }

    if (action === "gemini") {
      const model = String(body.model || "");
      if (!GEMINI_MODELS.has(model)) return res.status(400).json({ error: "model" });
      // Cost guard: text models get a hard output cap server-side (the
      // client asks <=1500); TTS audio payloads are left untouched.
      // WHITELIST the payload: passthrough let an authenticated student
      // add candidateCount/tools/systemInstruction/safetySettings/
      // cachedContent and multiply cost or change behaviour. Only what
      // the real client sends survives.
      const rawPayload = body.payload && typeof body.payload === "object" ? body.payload : {};
      const payload = {};
      if (Array.isArray(rawPayload.contents)) {
        payload.contents = rawPayload.contents.slice(0, 8).map((c) => {
          const out = {};
          if (c && (c.role === "user" || c.role === "model")) out.role = c.role;
          out.parts = (Array.isArray(c?.parts) ? c.parts : []).slice(0, 8).map((part) => {
            if (part && typeof part.text === "string") return { text: part.text };
            if (part && part.inlineData && typeof part.inlineData.data === "string")
              return { inlineData: {
                mimeType: String(part.inlineData.mimeType || "audio/wav").slice(0, 60),
                data: part.inlineData.data } };
            return null;
          }).filter(Boolean);
          return out;
        });
      }
      const rawGc = rawPayload.generationConfig && typeof rawPayload.generationConfig === "object"
        ? rawPayload.generationConfig : {};
      const gc = {};
      if (rawGc.responseMimeType === "application/json") gc.responseMimeType = "application/json";
      if (rawGc.responseSchema && typeof rawGc.responseSchema === "object" &&
          JSON.stringify(rawGc.responseSchema).length <= 8000)
        gc.responseSchema = rawGc.responseSchema;
      if (Array.isArray(rawGc.responseModalities))
        gc.responseModalities = rawGc.responseModalities.filter((m) => m === "AUDIO" || m === "TEXT").slice(0, 2);
      const voiceName = rawGc.speechConfig?.voiceConfig?.prebuiltVoiceConfig?.voiceName;
      if (["Aoede", "Zephyr", "Fenrir", "Orus"].includes(voiceName))
        gc.speechConfig = { voiceConfig: { prebuiltVoiceConfig: { voiceName } } };
      if (!/-tts$/.test(model)) {
        const want = Number(rawGc.maxOutputTokens);
        gc.maxOutputTokens = Number.isFinite(want) && want > 0 ? Math.min(want, 2000) : 2000;
      }
      payload.generationConfig = gc;
      // Input caps: model/output were capped, but prompt/audio size was
      // not — one authenticated student could burn quota with a giant
      // prompt, inline audio or TTS text. Legit max: 120s WAV ~5.2M
      // base64 chars; listening scripts are a few thousand chars.
      const payloadJson = JSON.stringify(payload);
      if (payloadJson.length > 8000000)
        return res.status(413).json({ error: "payload-too-large" });
      let textChars = 0; let partCount = 0;
      const scanParts = (node) => {
        if (!node || typeof node !== "object") return true;
        if (Array.isArray(node)) return node.every(scanParts);
        if (typeof node.text === "string") { textChars += node.text.length; partCount += 1; }
        if (node.inlineData && typeof node.inlineData.data === "string") {
          partCount += 1;
          if (node.inlineData.data.length > 6000000) return false;
        }
        return Object.values(node).every(scanParts);
      };
      if (!scanParts(payload) || partCount > 80 || textChars > 60000)
        return res.status(413).json({ error: "payload-too-large" });
      if (/-tts$/.test(model) && textChars > 6000)
        return res.status(413).json({ error: "payload-too-large" });
      body.payload = payload;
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
module.exports = platformHandler;
// Web-standard handler: Vercel routes POST here with the RAW body, so
// malformed JSON reaches our parser and returns 400 (the legacy Node
// handler's pre-parser returned 500 before our code ran).
module.exports.POST = async (request) => {
  const raw = await request.text();
  let status = 200; let data = {};
  const req = { method: request.method,
    headers: Object.fromEntries(request.headers.entries()), body: raw };
  const res = { status: (code) => { status = code; return { json: (d) => { data = d; } }; } };
  await platformHandler(req, res);
  return new Response(JSON.stringify(data),
    { status, headers: { "Content-Type": "application/json" } });
};
