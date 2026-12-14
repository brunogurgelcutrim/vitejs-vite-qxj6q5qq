// ============================================================================
// GAMIFICATION — streaks + freezes, weekly league, levels/titles, daily goal,
// badges, lesson stars. Pure logic, no API/token cost. All dates are
// America/Fortaleza (Bruno + students are in Mossoró/RN).
// ============================================================================

export const DAILY_GOAL = 5;
export const MAX_STREAK_FREEZES = 2;

const TZ = "America/Fortaleza";

// "2026-12-14" in Fortaleza for a Date/ISO string.
export const dayKey = (input = new Date()) => {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(d);
};

export const hourInFortaleza = (input) => {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  return Number(
    new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hour12: false }).format(d)
  ) % 24;
};

// Whole days between two dayKeys (b - a).
export const dayDiff = (a, b) => {
  if (!a || !b) return null;
  const ms = Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`);
  return Math.round(ms / 86400000);
};

// Monday (Fortaleza) of the week containing the date, as a dayKey.
export const weekKey = (input = new Date()) => {
  const key = dayKey(input);
  if (!key) return null;
  const noon = new Date(`${key}T12:00:00Z`);
  const dow = noon.getUTCDay(); // 0 Sun .. 6 Sat, for that calendar date
  const sinceMonday = (dow + 6) % 7;
  noon.setUTCDate(noon.getUTCDate() - sinceMonday);
  return noon.toISOString().slice(0, 10);
};

// Parse legacy locale timestamps ("12/13/2026, 9:41:22 PM" or
// "13/12/2026, 21:41:22") as well as ISO strings.
export const parseTimestamp = (value) => {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const str = String(value).trim();
  const iso = Date.parse(str);
  const m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?)?/i);
  if (m) {
    let [, a, b, y, hh = "12", mm = "0", ss = "0", ampm] = m;
    a = Number(a); b = Number(b);
    // pt-BR writes dd/mm (no AM/PM); en-US writes mm/dd with AM/PM.
    // A part > 12 disambiguates; otherwise AM/PM presence decides.
    const day = a > 12 ? a : b > 12 ? b : ampm ? b : a;
    const month = a > 12 ? b : b > 12 ? a : ampm ? a : b;
    if (day !== null) {
      let hour = Number(hh);
      if (ampm) {
        if (/pm/i.test(ampm) && hour < 12) hour += 12;
        if (/am/i.test(ampm) && hour === 12) hour = 0;
      }
      // Fortaleza is UTC-3 year-round (no DST since 2019).
      return new Date(Date.UTC(Number(y), month - 1, day, hour + 3, Number(mm), Number(ss)));
    }
  }
  return Number.isNaN(iso) ? null : new Date(iso);
};

const submissionDate = (s) => parseTimestamp(s?.submittedAtIso || s?.submittedAt);
const activityDate = (a) => parseTimestamp(a?.timestampIso || a?.timestamp);

// ---------------------------------------------------------------------------
// Levels & titles (from total XP)
// ---------------------------------------------------------------------------
export const LEVELS = [
  { min: 0, title: "Beginner" },
  { min: 300, title: "Explorer" },
  { min: 800, title: "Speaker" },
  { min: 1800, title: "Storyteller" },
  { min: 3500, title: "Fluent" },
  { min: 6000, title: "Global Communicator" }
];

export const getLevel = (xp = 0) => {
  const total = Math.max(0, Number(xp) || 0);
  let idx = 0;
  LEVELS.forEach((l, i) => {
    if (total >= l.min) idx = i;
  });
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1] || null;
  const progress = next
    ? Math.min(100, Math.round(((total - current.min) / (next.min - current.min)) * 100))
    : 100;
  return {
    level: idx + 1,
    title: current.title,
    xp: total,
    nextTitle: next?.title || null,
    xpToNext: next ? next.min - total : 0,
    progress
  };
};

// ---------------------------------------------------------------------------
// Streak + freeze. A freeze is earned at every 7-day milestone (max 2 held)
// and auto-consumed to cover missed days so the streak survives.
// ---------------------------------------------------------------------------
export const applyPracticeDay = (student, now = new Date()) => {
  const today = dayKey(now);
  const prevStreak = Math.max(0, Number(student?.streak) || 0);
  let freezes = Math.max(0, Number(student?.streakFreezes) || 0);
  const last = student?.lastPracticeDay || null;
  let streak = prevStreak;
  let freezeUsed = 0;

  if (!last) {
    // Legacy student (streak existed before this system): never punish
    // retroactively — keep the stored streak, start tracking from today.
    streak = Math.max(1, prevStreak);
  } else {
    const gap = dayDiff(last, today);
    if (gap === null || gap <= 0) {
      streak = Math.max(1, prevStreak);
    } else if (gap === 1) {
      streak = prevStreak + 1;
    } else {
      const missed = gap - 1;
      if (freezes >= missed) {
        freezeUsed = missed;
        freezes -= missed;
        streak = prevStreak + 1;
      } else {
        streak = 1;
      }
    }
  }

  // Earn a freeze when crossing a 7-day milestone.
  let freezeEarned = false;
  if (Math.floor(streak / 7) > Math.floor(prevStreak / 7) && streak >= 7) {
    if (freezes < MAX_STREAK_FREEZES) {
      freezes += 1;
      freezeEarned = true;
    }
  }

  return {
    streak,
    streakFreezes: freezes,
    lastPracticeDay: today,
    bestStreak: Math.max(Number(student?.bestStreak) || 0, prevStreak, streak),
    freezeUsed,
    freezeEarned
  };
};

// What to display right now (before today's practice, a streak protected by
// freezes still shows; an unprotected expired streak shows 0).
export const getStreakState = (student, now = new Date()) => {
  const today = dayKey(now);
  const streak = Math.max(0, Number(student?.streak) || 0);
  const freezes = Math.max(0, Number(student?.streakFreezes) || 0);
  const last = student?.lastPracticeDay || null;
  if (!last) {
    return { streak: Math.max(streak, 1), freezes, practicedToday: false, atRisk: false, legacy: true };
  }
  const gap = dayDiff(last, today);
  if (gap === 0) return { streak, freezes, practicedToday: true, atRisk: false };
  if (gap === 1) return { streak, freezes, practicedToday: false, atRisk: true };
  const missedSoFar = gap - 1; // full days already missed (not counting today)
  if (freezes >= missedSoFar) {
    return { streak, freezes, practicedToday: false, atRisk: true, freezeWillProtect: true };
  }
  return { streak: 0, freezes, practicedToday: false, atRisk: false, expired: true };
};

// ---------------------------------------------------------------------------
// XP award: total XP + weekly XP (Mon–Sun Fortaleza) + streak practice day.
// Existing students start the current week from their next award — no
// fabricated history.
// ---------------------------------------------------------------------------
export const applyXpAward = (student, points, now = new Date()) => {
  const wk = weekKey(now);
  const sameWeek = student?.weekKey === wk;
  const practice = applyPracticeDay(student, now);
  return {
    xp: (Number(student?.xp) || 0) + points,
    weeklyXp: (sameWeek ? Number(student?.weeklyXp) || 0 : 0) + points,
    weekKey: wk,
    streak: practice.streak,
    streakFreezes: practice.streakFreezes,
    lastPracticeDay: practice.lastPracticeDay,
    bestStreak: practice.bestStreak,
    lastActivityAt: now.toISOString(),
    _freezeUsed: practice.freezeUsed,
    _freezeEarned: practice.freezeEarned
  };
};

export const currentWeeklyXp = (student, now = new Date()) =>
  student?.weekKey === weekKey(now) ? Math.max(0, Number(student?.weeklyXp) || 0) : 0;

// Weekly league: XP earned this week, first names only. The teacher's own
// "test" account is excluded so students compete with real classmates.
export const getWeeklyLeaderboard = (students = [], now = new Date()) =>
  (students || [])
    .filter((s) => s && !/^test$/i.test(String(s.name || "").trim()))
    .map((s) => ({
      id: s.id,
      firstName: String(s.name || "Student").trim().split(/\s+/)[0],
      weeklyXp: currentWeeklyXp(s, now),
      totalXp: Number(s.xp) || 0,
      level: getLevel(s.xp)
    }))
    .sort((a, b) => b.weeklyXp - a.weeklyXp || b.totalXp - a.totalXp)
    .map((row, i) => ({ ...row, rank: i + 1 }));

// ---------------------------------------------------------------------------
// Daily goal: answer 5 questions today (Fortaleza). Counts today's saved
// submissions, plus a stored counter so re-answers still count as effort.
// ---------------------------------------------------------------------------
export const getDailyGoal = (student, now = new Date()) => {
  const today = dayKey(now);
  const fromSubs = (student?.submissions || []).filter((s) => {
    const d = submissionDate(s);
    return d && dayKey(d) === today;
  }).length;
  const stored =
    student?.dailyGoalDay === today ? Math.max(0, Number(student?.dailyGoalCount) || 0) : 0;
  const count = Math.max(fromSubs, stored);
  return { count, goal: DAILY_GOAL, complete: count >= DAILY_GOAL, day: today };
};

export const applyDailyAnswer = (student, now = new Date()) => {
  const today = dayKey(now);
  const before = getDailyGoal(student, now).count;
  const count = before + 1;
  return {
    dailyGoalDay: today,
    dailyGoalCount: count,
    _justCompleted: before < DAILY_GOAL && count >= DAILY_GOAL
  };
};

// ---------------------------------------------------------------------------
// Lesson stars from the Final Test (20 personal questions) average.
// Only awarded at 20/20: >=90 avg = 3 stars, >=75 = 2, otherwise 1.
// ---------------------------------------------------------------------------
export const getLessonStars = (student, lessonId) => {
  const subs = (student?.submissions || []).filter(
    (s) => s.lessonId === lessonId && String(s.promptTitle || "").startsWith("My 20 Questions")
  );
  const byTitle = new Map();
  subs.forEach((s) => {
    if (!byTitle.has(s.promptTitle)) byTitle.set(s.promptTitle, s);
  });
  const answered = Math.min(20, byTitle.size);
  if (answered < 20) return { stars: 0, answered, average: null };
  const scores = [...byTitle.values()].map((s) => Number(s.aiEvaluation?.score) || 0);
  const average = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const stars = average >= 90 ? 3 : average >= 75 ? 2 : 1;
  return { stars, answered, average };
};

// ---------------------------------------------------------------------------
// Badges — computed from existing data, so current students can already
// have earned some. `icon` keys map to SVG icons in the UI.
// ---------------------------------------------------------------------------
export const getBadges = (student, lessons = []) => {
  const subs = student?.submissions || [];
  const dates = subs.map(submissionDate).filter(Boolean);
  const actDates = (student?.activityLog || []).map(activityDate).filter(Boolean);
  const allDates = [...dates, ...actDates];
  const streakState = getStreakState(student);
  const bestStreak = Math.max(
    Number(student?.bestStreak) || 0,
    Number(student?.streak) || 0,
    streakState.streak
  );
  const finalTests = (lessons || []).map((l) => getLessonStars(student, l.id));
  const finishedFinalTest = finalTests.some((t) => t.answered >= 20);
  const perfectFinalTest = finalTests.some((t) => t.answered >= 20 && t.average >= 95);
  const threeStar = finalTests.some((t) => t.stars === 3);
  const profileCount = Object.values(student?.profileAnswers || {}).filter(
    (v) => String(v || "").trim().length > 0
  ).length;

  const defs = [
    { id: "first-recording", icon: "mic", name: "First Recording", how: "Record your first answer", earned: subs.length >= 1 },
    { id: "profile-ready", icon: "user", name: "All About Me", how: "Answer 10+ profile questions", earned: profileCount >= 10 },
    { id: "answers-25", icon: "zap", name: "25 Answers", how: "Answer 25 questions", earned: subs.length >= 25 },
    { id: "answers-100", icon: "trophy", name: "100 Answers", how: "Answer 100 questions", earned: subs.length >= 100 },
    { id: "streak-7", icon: "flame", name: "7-Day Streak", how: "Practice 7 days in a row", earned: bestStreak >= 7 },
    { id: "streak-30", icon: "flame", name: "30-Day Streak", how: "Practice 30 days in a row", earned: bestStreak >= 30 },
    { id: "final-test", icon: "cap", name: "Final Test Finisher", how: "Finish a 20-question Final Test", earned: finishedFinalTest },
    { id: "perfect-final", icon: "star", name: "Perfect Final Test", how: "Final Test average of 95+", earned: perfectFinalTest },
    { id: "three-star", icon: "star", name: "3-Star Lesson", how: "Earn 3 stars on a lesson", earned: threeStar },
    { id: "early-bird", icon: "sun", name: "Early Bird", how: "Practice before 7 AM", earned: allDates.some((d) => hourInFortaleza(d) < 7) },
    { id: "night-owl", icon: "moon", name: "Night Owl", how: "Practice after 10 PM", earned: allDates.some((d) => hourInFortaleza(d) >= 22) },
    { id: "xp-1000", icon: "zap", name: "1,000 XP Club", how: "Reach 1,000 total XP", earned: (Number(student?.xp) || 0) >= 1000 }
  ];
  return defs;
};
