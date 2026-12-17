// ============================================================================
// FLUENCY: Shadowing sentences + Mistake Repetition (spaced repetition of
// AI corrections). Pure logic + one cached Flash-Lite generation per lesson.
// No token cost for SRS; shadowing sentences generate once and cache forever.
// ============================================================================
import { PROFILE_QUESTIONS } from "./personalQuestions.js";

// ---------------------------------------------------------------------------
// Spaced repetition schedule (research: simple expanding intervals work as
// well as fancy algorithms): success grows 1→3→7→14→30→60 days, then
// mastered. Failure drops ONE stage and returns tomorrow — never a full
// reset, so progress is never punished. Dates are Fortaleza days.
// ---------------------------------------------------------------------------
export const SRS_INTERVALS = [1, 3, 7, 14, 30, 60];
export const DAILY_REVIEW_CAP = 8; // 5–10 min oral queue; endless queue = abandonment
export const REVIEW_SUCCESS_SCORE = 80;

const TZ = "America/Fortaleza";
export const dayKeyOf = (input = new Date()) => {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit"
  }).format(d);
};
export const addDays = (dayKey, days) => {
  const d = new Date(`${dayKey}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

// Heuristic pattern tag so teacher + student see WHAT keeps recurring.
export const patternTag = (original = "", corrected = "", feedback = "") => {
  const o = ` ${String(original).toLowerCase()} `;
  const c = ` ${String(corrected).toLowerCase()} `;
  const f = String(feedback).toLowerCase();
  if (/\b(i'm|you're|he's|she's|it's|we're|they're|don't|doesn't|didn't|can't|won't|how's|what's|that's|there's)\b/.test(c) &&
      !/\b(i'm|you're|he's|she's|it's|we're|they're|don't|doesn't|didn't|can't|won't|how's|what's|that's|there's)\b/.test(o))
    return "Contractions (sound natural)";
  if (/\b(went|saw|ate|took|gave|spoke|bought|thought|brought|yesterday|last night|last week)\b/.test(c) || /past tense/.test(f))
    return "Past tense";
  if (/\b(will|going to|tomorrow|next week|next year)\b/.test(c) || /future/.test(f))
    return "Future forms";
  if (/\b(more|better|bigger|smaller|faster|happier|most|best|than)\b/.test(c) || /comparative|superlative/.test(f))
    return "Comparatives";
  if (/\b(a|an|the)\s+\w+/.test(c) && !/\b(a|an|the)\s+\w+/.test(o) || /\barticle\b/.test(f))
    return "Articles (a / an / the)";
  if (/\b(in|on|at|to|for|with|from)\b/.test(c) && /preposition/.test(f))
    return "Prepositions";
  if (/\b(he|she|it)\s+\w+s\b/.test(c) || /third person|verb.*-s\b/.test(f))
    return "He/she/it + verb-s";
  if (/pronunciation|stress|sound|linking|intonation|rhythm/.test(f))
    return "Pronunciation & rhythm";
  if (/\b(because|but|so|and|however|although)\b/.test(c) && !/\b(because|but|so|however|although)\b/.test(o))
    return "Connecting ideas";
  return "Natural phrasing";
};

const norm = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
let seedCounter = 0;
const makeItem = ({ original, corrected, tip, lessonId, createdDay, mastered, kind, cue, lessonTitle, dueDay }) => ({
  id: `rev-${createdDay || "seed"}-${(++seedCounter).toString(36)}-${Math.abs([...norm(corrected)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7)).toString(36)}`,
  original: String(original || "").trim(),
  corrected: String(corrected || "").trim(),
  tip: String(tip || "").trim(),
  pattern: kind === "chunk" ? "Expression chunk" : patternTag(original, corrected, tip),
  lessonId: lessonId || null,
  stage: mastered ? SRS_INTERVALS.length : 0,
  intervalDays: SRS_INTERVALS[0],
  reps: 0,
  mastered: Boolean(mastered),
  kind: kind || "correction",
  cue: cue || "",
  lessonTitle: lessonTitle || "",
  dueDay: mastered ? null : dueDay || createdDay || dayKeyOf(),
  createdDay: createdDay || dayKeyOf(),
  lastResult: null,
  lastScore: null
});

// Merge stored reviewItems with seeds from the legacy mistakeBank and from
// existing submissions' AI corrections. Never fabricates: only real
// corrections the student already received. Dedupe by corrected sentence.
export const normalizeReviewItems = (student, now = new Date()) => {
  const today = dayKeyOf(now);
  const items = [];
  const seen = new Set();
  const push = (item) => {
    const key = norm(item.corrected);
    if (!key || seen.has(key)) return;
    seen.add(key);
    items.push(item);
  };
  (student?.reviewItems || []).forEach((it) => {
    if (!it || !it.corrected) return;
    push({
      ...makeItem({ ...it, createdDay: it.createdDay || today, mastered: it.mastered }),
      ...it,
      pattern: it.pattern || (it.kind === "chunk" ? "Expression chunk" : patternTag(it.original, it.corrected, it.tip)),
      stage: Number(it.stage) || 0,
      reps: Number(it.reps) || 0,
      dueDay: it.mastered ? null : it.dueDay || today
    });
  });
  (student?.mistakeBank || []).forEach((m) => {
    if (!m?.corrected) return;
    push(makeItem({ original: m.original, corrected: m.corrected, tip: m.tip, createdDay: today, mastered: m.mastered }));
  });
  (student?.submissions || []).forEach((sub) => {
    const ev = sub?.aiEvaluation;
    if (!ev?.correctedSentence || !String(ev.correctedSentence).trim()) return;
    // Skip review/shadowing submissions themselves — no correction loops.
    if (/^(Review|Shadowing)/.test(String(sub.promptTitle || ""))) return;
    // A correct answer is not a mistake: never seed a correction item when
    // the grader found no real error (high score, no focus corrections, or
    // the "corrected" sentence is just the student's own words).
    const noRealError =
      (Number(ev.score) >= 90 && !(ev.focusCorrections || []).length) ||
      norm(ev.correctedSentence) === norm(ev.transcript || "");
    if (noRealError) return;
    push(makeItem({
      original: ev.transcript, corrected: ev.correctedSentence, tip: ev.feedback,
      lessonId: sub.lessonId || null, createdDay: today
    }));
  });
  // Cap aligned with the save path (300): the old 100 here silently
  // DELETED review items 101+ whenever a graded review was saved.
  return items.slice(0, 300);
};

export const dueReviewItems = (student, now = new Date()) => {
  const today = dayKeyOf(now);
  return normalizeReviewItems(student, now)
    .filter((it) => !it.mastered && it.dueDay && it.dueDay <= today)
    .sort((a, b) => String(a.dueDay).localeCompare(String(b.dueDay)));
};

// Today's oral queue: capped so it always fits in 5–10 minutes. Corrections
// first (they block meaning), then expression chunks, oldest due first.
export const dailyReviewQueue = (student, now = new Date()) =>
  dueReviewItems(student, now)
    .sort((a, b) =>
      (a.kind === "chunk" ? 1 : 0) - (b.kind === "chunk" ? 1 : 0) ||
      String(a.dueDay).localeCompare(String(b.dueDay)))
    .slice(0, DAILY_REVIEW_CAP);

// Seed expression-chunk review items from lessons the student already
// completed (or lessons before their active one). Pure + idempotent: items
// already present (by phrase) are never duplicated, existing data untouched.
// Staggered due dates (4/day) so day one is a short queue, not a flood.
export const seedChunkReviewItems = (student, lessons, now = new Date()) => {
  const today = dayKeyOf(now);
  const existing = normalizeReviewItems(student, now);
  const seen = new Set(existing.map((i) => norm(i.corrected)));
  const completed = new Set(student?.completedLessons || []);
  let source = (lessons || []).filter((l) => completed.has(l.id));
  if (!source.length && student?.activeLessonId) {
    const idx = (lessons || []).findIndex((l) => l.id === student.activeLessonId);
    if (idx > 0) source = lessons.slice(Math.max(0, idx - 2), idx);
  }
  const fresh = [];
  source.slice(-6).forEach((lesson) => {
    (lesson.expressions || []).forEach((e) => {
      const phrase = String(e.phrase || "").trim();
      if (!phrase || seen.has(norm(phrase))) return;
      seen.add(norm(phrase));
      fresh.push(makeItem({
        corrected: phrase, tip: e.example || "", lessonId: lesson.id,
        kind: "chunk", cue: e.meaning || lesson.title, lessonTitle: lesson.title,
        createdDay: today, dueDay: addDays(today, Math.floor(fresh.length / 4))
      }));
    });
  });
  // Same 300 cap as normalizeReviewItems/save: 150 here silently
  // deleted review items 151+ on every graded submission (seed runs
  // inside handleSaveStudentSubmission, not only once).
  return { items: [...fresh, ...existing].slice(0, 300), added: fresh.length };
};

export const reviewStats = (student, now = new Date()) => {
  const items = normalizeReviewItems(student, now);
  const today = dayKeyOf(now);
  const patterns = {};
  items.filter((i) => !i.mastered).forEach((i) => { patterns[i.pattern] = (patterns[i.pattern] || 0) + 1; });
  return {
    total: items.length,
    due: items.filter((i) => !i.mastered && i.dueDay && i.dueDay <= today).length,
    upcoming: items.filter((i) => !i.mastered && i.dueDay && i.dueDay > today).length,
    mastered: items.filter((i) => i.mastered).length,
    topPatterns: Object.entries(patterns).map(([pattern, count]) => ({ pattern, count }))
      .sort((a, b) => b.count - a.count).slice(0, 4)
  };
};

// Apply a review result. Success: stage+1 → next interval, or mastered after
// the 21d stage. Failure: back to stage 0, due tomorrow.
export const applyReviewResult = (item, success, score, now = new Date()) => {
  const today = dayKeyOf(now);
  const reps = (Number(item.reps) || 0) + 1;
  if (!success) {
    const droppedStage = Math.max(0, (Number(item.stage) || 0) - 1);
    return { ...item, reps, stage: droppedStage, intervalDays: SRS_INTERVALS[0],
      dueDay: addDays(today, SRS_INTERVALS[0]), mastered: false,
      lastResult: "again", lastScore: score ?? null, lastReviewedDay: today };
  }
  const nextStage = (Number(item.stage) || 0) + 1;
  if (nextStage >= SRS_INTERVALS.length) {
    return { ...item, reps, stage: nextStage, intervalDays: SRS_INTERVALS[SRS_INTERVALS.length - 1],
      dueDay: null, mastered: true, lastResult: "mastered",
      lastScore: score ?? null, lastReviewedDay: today };
  }
  return { ...item, reps, stage: nextStage, intervalDays: SRS_INTERVALS[nextStage],
    dueDay: addDays(today, SRS_INTERVALS[nextStage]), mastered: false,
    lastResult: "good", lastScore: score ?? null, lastReviewedDay: today };
};

// Review exercise prompt. Even reps: shadow the corrected sentence itself.
// Odd reps: personal prompt forcing the same pattern in the student's life.
// Template-based = zero tokens, deterministic, cached by construction.
const PROFILE_SLOTS = ["job", "liveWith", "food", "hobby", "routine", "music", "sport", "dreamPlace"];
export const buildReviewPrompt = (item, answers = {}, studentName = "") => {
  const reps = Number(item.reps) || 0;
  if (item.kind === "chunk") {
    // Oral retrieval, no script: the cue is shown, the phrase is NOT —
    // the student must pull it from memory and use it in a true sentence.
    return {
      kind: "chunk",
      prompt: `From memory, no script: use the expression "${item.corrected}" in your own true sentence about your life (lesson: ${item.lessonTitle || "past lesson"}). Say 1-2 sentences out loud.`,
      cue: item.cue || item.lessonTitle || "an expression from a past lesson",
      speakText: item.corrected
    };
  }
  if (reps % 2 === 0) {
    return {
      kind: "shadow",
      prompt: `Shadow this sentence exactly, with natural rhythm: "${item.corrected}"`,
      speakText: item.corrected
    };
  }
  const slot = PROFILE_SLOTS[reps % PROFILE_SLOTS.length];
  const detail = String((answers || {})[slot] || "").trim();
  const life = detail ? ` Talk about your real life: ${detail}` : " Talk about your real life.";
  return {
    kind: "personal",
    prompt: `Make your own true sentence using the same pattern as "${item.corrected}" (${item.pattern}).${life} Say 1-2 sentences out loud.`,
    speakText: item.corrected
  };
};

// ---------------------------------------------------------------------------
// Shadowing sentences: lesson language + student's life. 8 per lesson,
// generated once (Flash-Lite), cached on the student doc forever.
// ---------------------------------------------------------------------------
const clean = (v, fb) => {
  const s = String(v || "").trim().replace(/\s+/g, " ");
  return s ? (s.length > 80 ? `${s.slice(0, 80)}…` : s) : fb;
};

// A shadowable sentence: a statement (never a question/instruction),
// 6-16 words, unique in the set. Anything else is rejected — a whole
// listening script or a 3-word fragment is not a shadowing sentence.
export const isValidShadowSentence = (t) => {
  const text = String(t || "").trim();
  if (!text || text.includes("?")) return false;
  if (/^(say|repeat|listen|try|use|create|imagine|tell me|describe|ask|answer)\b/i.test(text)) return false;
  const words = text.split(/\s+/).filter(Boolean).length;
  return words >= 6 && words <= 16;
};
const dedupeShadow = (list) => {
  const seen = new Set();
  return (list || []).filter((t) => {
    const key = norm(t);
    if (!isValidShadowSentence(t) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const buildFallbackShadowSentences = (answers, lesson, studentName = "") => {
  const a = answers || {};
  const name = clean(a.nameCity, studentName || "I");
  const job = clean(a.job, "my work");
  const food = clean(a.food, "my favorite food");
  const hobby = clean(a.hobby, "my hobby");
  const dream = clean(a.dreamPlace, "my dream destination");
  const examples = [
    ...(lesson.expressions || []).map((e) => e.example),
    ...(lesson.vocabulary || []).map((v) => v.example)
  ].filter(Boolean);
  const personal = [
    `Hi, my name is ${name.split(/[.,]/)[0]}, and I'm learning English every day.`,
    `At ${job}, I speak with many people and I always try my best.`,
    `I really love ${food} because it reminds me of my family.`,
    `In my free time, ${hobby} makes me feel relaxed and happy.`,
    `One day, I want to travel to ${dream} and speak English with confidence.`
  ];
  // Split the listening script into single sentences — never shadow the
  // whole passage as one "sentence".
  const scriptSentences = String(lesson.listeningScript || "")
    .split(/(?<=[.!])\s+/).map((x) => x.trim()).filter(Boolean);
  const generic = [
    "I practice English a little bit every single day.",
    "Speaking slowly and clearly is better than speaking fast.",
    "I feel more confident when I practice out loud.",
    "Small steps every day make a very big difference.",
    "I am learning to think in English more naturally.",
    "My teacher helps me speak with rhythm and confidence.",
    "I listen first, and then I repeat with the voice.",
    "Every sentence I say makes the next one easier."
  ];
  const out = dedupeShadow([...examples, ...scriptSentences, ...personal, ...generic]).slice(0, 8);
  return out;
};

export const generateShadowSentences = async ({ generate, answers, lesson, studentName }) => {
  const fallback = buildFallbackShadowSentences(answers, lesson, studentName);
  if (!generate) return { sentences: fallback, source: "fallback" };
  const profileText = PROFILE_QUESTIONS.map(
    (q) => `- ${q.en} Answer: ${String((answers || {})[q.id] || "(not answered)").trim() || "(not answered)"}`
  ).join("\n");
  const prompt = `You are Teacher Bruno creating SHADOWING sentences for ONE student at level ${lesson.level}. The student will listen and repeat each sentence out loud, copying the rhythm and intonation.
Student name: ${studentName || "the student"}.
STUDENT PROFILE:
${profileText}
LESSON: "${lesson.title}" — objective: ${lesson.objective}
Vocabulary: ${(lesson.vocabulary || []).map((x) => x.word).join("; ")}
Expressions: ${(lesson.expressions || []).map((x) => x.phrase).join("; ")}
Create EXACTLY 8 natural spoken sentences to shadow. Rules:
1. Each sentence 6-16 words, easy to say in one breath, natural rhythm with contractions.
2. Use this lesson's vocabulary/expressions across the set.
3. At least 5 sentences must be about THIS student's life (job, family, pets, food, hobby, routine, dreams) using their real details.
4. Statements only — no questions, no instructions, no numbering.
Return ONLY valid JSON: {"sentences": ["...", ...]} with exactly 8 strings.`;
  for (const modelId of ["gemini-3.5-flash-lite", "gemini-3-flash-preview"]) {
    try {
      const res = await generate(modelId, { contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 700, responseMimeType: "application/json" } });
      if (!res.ok) continue;
      const data = await res.json();
      const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
      const ss = dedupeShadow((parsed.sentences || []).map((x) => String(x || "").trim()));
      if (ss.length >= 8) return { sentences: ss.slice(0, 8), source: "gemini" };
      if (ss.length >= 4) {
        const fill = fallback.filter((f) => !ss.some((x) => norm(x) === norm(f)));
        return { sentences: [...ss, ...fill].slice(0, 8), source: "gemini+fallback" };
      }
    } catch (e) { /* next model, then fallback */ }
  }
  return { sentences: fallback, source: "fallback" };
};
