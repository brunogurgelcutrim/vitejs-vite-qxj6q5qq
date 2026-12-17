import React, { useState, useEffect, useMemo, useRef } from "react";
import ListeningPlayer from "./ListeningPlayer.jsx";
import TeacherClassroom from "./TeacherClassroom.jsx";
import {
  PROFILE_QUESTIONS,
  profileAnsweredCount,
  isProfileComplete,
  generatePersonalQuestions,
  PERSONAL_QUESTIONS_VERSION
} from "./personalQuestions.js";
import {
  getLevel,
  getStreakState,
  applyXpAward,
  applyDailyAnswer,
  getDailyGoal,
  getWeeklyLeaderboard,
  currentWeeklyXp,
  getLessonStars,
  getBadges
} from "./gamification.js";
import {
  normalizeReviewItems,
  dueReviewItems,
  dailyReviewQueue,
  seedChunkReviewItems,
  DAILY_REVIEW_CAP,
  reviewStats,
  applyReviewResult,
  buildReviewPrompt,
  generateShadowSentences,
  patternTag,
  dayKeyOf,
  addDays,
  SRS_INTERVALS,
  REVIEW_SUCCESS_SCORE
} from "./fluency.js";

// ============================================================================
// SAFE CHILD & ICON HELPERS (ZERO EXTERNAL DEPENDENCIES)
// ============================================================================
const toSafeString = (val, fallback = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string" || typeof val === "number") return String(val);
  return fallback;
};

const EmojiGlyph = ({ glyph, className = "" }) => (
  <span className={`inline-flex items-center justify-center leading-none select-none ${className}`} aria-hidden="true">
    {toSafeString(glyph, "•")}
  </span>
);

const SvgIcon = ({ className = "", children, viewBox = "0 0 24 24" }) => (
  <svg viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    {children}
  </svg>
);
const Mic = ({ className = "" }) => (<SvgIcon className={className}><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></SvgIcon>);
const BookOpen = ({ className = "" }) => (<SvgIcon className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></SvgIcon>);
const Trophy = ({ className = "" }) => (<SvgIcon className={className}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.193 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.193 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></SvgIcon>);
const UserCheck = ({ className = "" }) => (<SvgIcon className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></SvgIcon>);
const KeyRound = ({ className = "" }) => (<SvgIcon className={className}><path d="M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4Z"/><circle cx="16.5" cy="7.5" r=".5"/></SvgIcon>);
const Eye = ({ className = "" }) => (<SvgIcon className={className}><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></SvgIcon>);
const EyeOff = ({ className = "" }) => (<SvgIcon className={className}><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></SvgIcon>);
const ArrowRight = ({ className = "" }) => (<SvgIcon className={className}><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></SvgIcon>);
const Zap = ({ className = "" }) => (<SvgIcon className={className}><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></SvgIcon>);
const Flame = ({ className = "" }) => (<SvgIcon className={className}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></SvgIcon>);
const ChevronDown = ({ className = "" }) => (<SvgIcon className={className}><path d="m6 9 6 6 6-6"/></SvgIcon>);
const Volume2 = ({ className = "" }) => (<SvgIcon className={className}><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></SvgIcon>);
const LogOut = ({ className = "" }) => (<SvgIcon className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></SvgIcon>);
const Square = ({ className = "" }) => (<SvgIcon className={className}><rect width="18" height="18" x="3" y="3" rx="2"/></SvgIcon>);
const CheckCircle2 = ({ className = "" }) => (<SvgIcon className={className}><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></SvgIcon>);
const RotateCcw = ({ className = "" }) => (<SvgIcon className={className}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></SvgIcon>);
const Send = ({ className = "" }) => (<SvgIcon className={className}><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></SvgIcon>);
const Loader2 = ({ className = "" }) => (<SvgIcon className={className}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></SvgIcon>);
const Lock = ({ className = "" }) => (<SvgIcon className={className}><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></SvgIcon>);
const Unlock = ({ className = "" }) => (<SvgIcon className={className}><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></SvgIcon>);
const Plus = ({ className = "" }) => (<SvgIcon className={className}><path d="M5 12h14"/><path d="M12 5v14"/></SvgIcon>);
const Trash2 = ({ className = "" }) => (<SvgIcon className={className}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></SvgIcon>);
const Play = ({ className = "" }) => (<SvgIcon className={className}><polygon points="6 3 20 12 6 21 6 3"/></SvgIcon>);
const Award = ({ className = "" }) => (<SvgIcon className={className}><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></SvgIcon>);
const MessageSquare = ({ className = "" }) => (<SvgIcon className={className}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></SvgIcon>);
const Clock = ({ className = "" }) => (<SvgIcon className={className}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></SvgIcon>);
const ShieldCheck = ({ className = "" }) => (<SvgIcon className={className}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></SvgIcon>);
const Star = ({ className = "" }) => (<SvgIcon className={className}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></SvgIcon>);
const Pin = ({ className = "" }) => (<SvgIcon className={className}><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1z"/></SvgIcon>);
const Radio = ({ className = "" }) => (<SvgIcon className={className}><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/></SvgIcon>);
const FileBadge = ({ className = "" }) => (<SvgIcon className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><circle cx="12" cy="14" r="3"/><path d="m10.5 16.5-1 4 2.5-1.5 2.5 1.5-1-4"/></SvgIcon>);
const Bell = ({ className = "" }) => (<SvgIcon className={className}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></SvgIcon>);
const Snowflake = ({ className = "" }) => (<SvgIcon className={className}><path d="M12 2v20"/><path d="m4 6 16 12"/><path d="m20 6-16 12"/><path d="m8 4 4 3 4-3"/><path d="m8 20 4-3 4 3"/></SvgIcon>);
const SunIcon = ({ className = "" }) => (<SvgIcon className={className}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></SvgIcon>);
const MoonIcon = ({ className = "" }) => (<SvgIcon className={className}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></SvgIcon>);
const Medal = ({ className = "" }) => (<SvgIcon className={className}><circle cx="12" cy="15" r="6"/><path d="m8.5 9.5-3-7h4l2.5 5 2.5-5h4l-3 7"/></SvgIcon>);
const Sparkles = ({ className = "" }) => (<SvgIcon className={className}><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></SvgIcon>);

const LESSON_ICON_MAP = {
  Coffee: "☕",
  Plane: "✈️",
  Utensils: "🍽️",
  Briefcase: "💼",
  Heart: "❤️",
  Globe: "🌍",
  ShoppingBag: "🛍️",
  Music: "🎵",
  Home: "🏠",
  Sun: "☀️"
};


const MessageCircle = ({ className = "w-5 h-5" }) => (
  <SvgIcon className={className}><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></SvgIcon>
);
const Users = ({ className = "w-5 h-5" }) => (
  <SvgIcon className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></SvgIcon>
);
const GraduationCap = ({ className = "w-5 h-5" }) => (
  <SvgIcon className={className}><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.5" /><path d="M22 10v6" /></SvgIcon>
);
const InstagramIcon = ({ className = "w-5 h-5" }) => (
  <SvgIcon className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></SvgIcon>
);
const ClipboardCheck = ({ className = "w-5 h-5" }) => (
  <SvgIcon className={className}><rect width="8" height="4" x="8" y="2" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></SvgIcon>
);

const LessonIcon = ({ name, className = "" }) => (
  <EmojiGlyph glyph={LESSON_ICON_MAP[name] || "📘"} className={className} />
);

// ============================================================================
// TEACHER BRUNO BRAND IDENTITY (NAVY #0E234B + GOLD #FFC72C + WINKING LOGO)
// ============================================================================
const TeacherBrunoLogo = ({ className = "h-12", showText = false, variant = "white" }) => (
  <span className={`inline-flex flex-col items-center justify-center select-none shrink-0 ${className}`} aria-label="Teacher Bruno Logo">
    <img
      src={variant === "blue" ? "/teacher-bruno-logo-blue.png" : "/teacher-bruno-logo-full.png"}
      alt="Teacher Bruno"
      className="h-full w-auto object-contain"
      draggable="false"
    />
    {showText && (
      <span className="mt-1 text-[10px] font-black tracking-wider uppercase leading-tight text-center">
        TEACHER
        <br />
        BRUNO
      </span>
    )}
  </span>
);

const TeacherBrunoBrandWaves = ({ subtle = false }) => (
  <svg
    className="absolute inset-0 w-full h-full pointer-events-none select-none"
    viewBox="0 0 1440 320"
    preserveAspectRatio="none"
  >
    {/* Subtle Mid-Navy Organic Wave on Left */}
    <path
      d="M0 195 C140 160, 210 110, 320 125 C430 140, 480 65, 580 0 L0 0 Z"
      fill="#15326C"
      fillOpacity="0.7"
    />
    {/* Iconic Golden-Yellow Flowing Wave on Right */}
    <path
      d="M225 320 C340 225, 520 275, 670 185 C785 115, 860 135, 955 95 C1015 70, 965 25, 1015 0 L1440 0 L1440 320 Z"
      fill="#FFC72C"
      fillOpacity={subtle ? 0.14 : 1}
    />
    {/* Bottom Gold Accent Strip */}
    <rect x="0" y="311" width="1440" height="9" fill="#FFC72C" />
  </svg>
);

// ============================================================================
// FIREBASE CLOUD SYNC CONSTANTS & HELPERS
// ============================================================================
const EMBEDDED_FIREBASE_CONFIG = {
  apiKey: "AIzaSyC7Caiog6aFmK68aqFFuwvvEdw22QAj7Yw",
  authDomain: "teacher-bruno-academy-583b7.firebaseapp.com",
  projectId: "teacher-bruno-academy-583b7",
  storageBucket: "teacher-bruno-academy-583b7.firebasestorage.app",
  messagingSenderId: "876222560017",
  appId: "1:876222560017:web:cf5ca09de9dc51d7663eb0"
};

const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/projects/${EMBEDDED_FIREBASE_CONFIG.projectId}/databases/(default)/documents`;
const FIRESTORE_STUDENTS_URL = `${FIRESTORE_BASE_URL}/tb_students`;
const FIRESTORE_ADMIN_URL = `${FIRESTORE_BASE_URL}/tb_settings/admin`;


// Security (15/12/2026): students never talk to Firestore directly.
// They log in through /api/platform (name + PIN verified server-side,
// signed session, own document only). The teacher signs in with Firebase
// email/password (same account as the gestão) and only then reads/writes
// Firestore directly — rules allow Bruno + the platform service account.
const platformAuth = { sessionToken: null, studentId: null, teacherIdToken: null, teacherRefreshToken: null, teacherEmail: null };
const platformApi = async (action, payload = {}) => {
  const res = await fetch("/api/platform", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action,
      sessionToken: platformAuth.sessionToken || undefined,
      teacherIdToken: platformAuth.teacherIdToken || undefined,
      ...payload
    })
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
};
// Gemini through the server proxy: the API key never reaches the browser.
const geminiGenerate = async (model, payload) => {
  const { ok, status, data } = await platformApi("gemini", { model, payload });
  return { ok, status, json: async () => data };
};
const geminiGenerateWithRetry = async (model, payload, retries = 3) => {
  let delay = 800;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await geminiGenerate(model, payload);
    if (res.ok) return res;
    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      await new Promise((r) => setTimeout(r, delay));
      delay *= 2;
      continue;
    }
    return res;
  }
};
const teacherSignIn = async (email, password) => {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${EMBEDDED_FIREBASE_CONFIG.apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), password, returnSecureToken: true })
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.idToken) return null;
  return data;
};
const refreshTeacherToken = async () => {
  if (!platformAuth.teacherRefreshToken) return null;
  try {
    const res = await fetch(
      `https://securetoken.googleapis.com/v1/token?key=${EMBEDDED_FIREBASE_CONFIG.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: platformAuth.teacherRefreshToken })
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    platformAuth.teacherIdToken = data.id_token;
    platformAuth.teacherRefreshToken = data.refresh_token || platformAuth.teacherRefreshToken;
    return platformAuth.teacherIdToken;
  } catch (e) {
    return null;
  }
};
// Direct Firestore access is teacher-only now.
const firestoreFetch = async (url, options = {}) => {
  if (!platformAuth.teacherIdToken) await refreshTeacherToken();
  const headers = { ...(options.headers || {}) };
  if (platformAuth.teacherIdToken) headers.Authorization = `Bearer ${platformAuth.teacherIdToken}`;
  let res = await fetch(url, { ...options, headers });
  if ((res.status === 401 || res.status === 403) && platformAuth.teacherRefreshToken) {
    const fresh = await refreshTeacherToken();
    if (fresh) {
      res = await fetch(url, { ...options, headers: { ...headers, Authorization: `Bearer ${fresh}` } });
    }
  }
  return res;
};

const toFirestoreValue = (val) => {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((item) => toFirestoreValue(item)) } };
  }
  if (typeof val === "object") {
    const fields = {};
    Object.entries(val).forEach(([k, v]) => {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    });
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
};

const toFirestoreFields = (obj) => {
  const fields = {};
  Object.entries(obj || {}).forEach(([k, v]) => {
    if (v !== undefined) fields[k] = toFirestoreValue(v);
  });
  return { fields };
};

const fromFirestoreValue = (vObj) => {
  if (!vObj || typeof vObj !== "object") return null;
  if ("stringValue" in vObj) return vObj.stringValue;
  if ("integerValue" in vObj) return Number(vObj.integerValue);
  if ("doubleValue" in vObj) return Number(vObj.doubleValue);
  if ("booleanValue" in vObj) return Boolean(vObj.booleanValue);
  if ("nullValue" in vObj) return null;
  if ("arrayValue" in vObj) {
    return (vObj.arrayValue.values || []).map((item) => fromFirestoreValue(item));
  }
  if ("mapValue" in vObj) {
    const res = {};
    Object.entries(vObj.mapValue.fields || {}).forEach(([k, v]) => {
      res[k] = fromFirestoreValue(v);
    });
    return res;
  }
  return null;
};

const fromFirestoreDocument = (doc) => {
  if (!doc || !doc.fields) return {};
  const result = {};
  Object.entries(doc.fields).forEach(([k, v]) => {
    result[k] = fromFirestoreValue(v);
  });
  return result;
};

// ============================================================================
// GEMINI API HELPERS: NATURAL HUMAN TTS, ROLEPLAY & SPEAKING EVALUATION
// ============================================================================
// The Gemini key lives server-side (tb_settings/admin, Bruno/service only)
// and is used by /api/platform. The browser only knows the proxy exists.
const resolveGeminiApiKey = () => "proxy";

const fetchWithRetry = async (url, options, retries = 3) => {
  let delay = 800;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, options);
    if (res.ok) return res;
    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      await new Promise((r) => setTimeout(r, delay));
      delay *= 2;
      continue;
    }
    return res;
  }
};

const pcm16ToWavBlobUrl = (base64Pcm, sampleRate = 24000) => {
  const binary = atob(base64Pcm);
  const len = binary.length;
  const buffer = new ArrayBuffer(44 + len);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) bytes[offset + i] = str.charCodeAt(i);
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + len, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, len, true);
  for (let i = 0; i < len; i++) {
    bytes[44 + i] = binary.charCodeAt(i);
  }
  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
};

const GEMINI_TTS_CACHE = new Map();
const GEMINI_TTS_INFLIGHT = new Map();
const TTS_PERSISTENT_CACHE_NAME = "teacher-bruno-tts-v5";

const readPersistentTtsCache = async (cacheKey) => {
  try {
    if (typeof caches === "undefined") return null;
    const cache = await caches.open(TTS_PERSISTENT_CACHE_NAME);
    const match = await cache.match(`https://tts.teacherbruno.local/${encodeURIComponent(cacheKey)}`);
    if (!match) return null;
    const blob = await match.blob();
    const url = URL.createObjectURL(blob);
    GEMINI_TTS_CACHE.set(cacheKey, url);
    return url;
  } catch (e) {
    return null;
  }
};

const writePersistentTtsCache = async (cacheKey, wavBlob) => {
  try {
    if (typeof caches === "undefined" || !wavBlob) return;
    const cache = await caches.open(TTS_PERSISTENT_CACHE_NAME);
    await cache.put(
      `https://tts.teacherbruno.local/${encodeURIComponent(cacheKey)}`,
      new Response(wavBlob, { headers: { "Content-Type": "audio/wav" } })
    );
  } catch (e) {
    // Ignore storage quota issues safely
  }
};

const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = String(reader.result || "");
      resolve(res.includes(",") ? res.split(",")[1] : res);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const base64ToUint8Array = (b64) => {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

// Shared TTS cache in Firestore (tb_settings/tts-<hash>[-n]): the exact same
// generated WAV is stored once and served to every student/device, so repeat
// plays are instant and cost zero Gemini tokens. Chunked to respect the
// 1MiB Firestore document limit. Any failure falls back to live generation.
const TTS_CHUNK_CHARS = 600000;
const ttsCacheDocId = async (cacheKey) => {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(cacheKey));
    return "tts-" + [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
  } catch (e) {
    let h = 0;
    for (let i = 0; i < cacheKey.length; i++) h = (h * 31 + cacheKey.charCodeAt(i)) >>> 0;
    return `tts-h${h.toString(16)}-${cacheKey.length}`;
  }
};
const readSharedTtsCache = async (cacheKey) => {
  try {
    const id = await ttsCacheDocId(cacheKey);
    const { ok, data } = await platformApi("tts-cache-get", { cacheId: id });
    if (!ok || !data.data) return null;
    const blob = new Blob([base64ToUint8Array(data.data)], { type: "audio/wav" });
    const url = URL.createObjectURL(blob);
    GEMINI_TTS_CACHE.set(cacheKey, url);
    writePersistentTtsCache(cacheKey, blob);
    return url;
  } catch (e) {
    return null;
  }
};
const writeSharedTtsCache = async (cacheKey, wavBlob) => {
  try {
    if (!wavBlob || wavBlob.size > 4000000) return;
    const id = await ttsCacheDocId(cacheKey);
    const b64 = await blobToBase64(wavBlob);
    const chunks = [];
    for (let i = 0; i < b64.length; i += TTS_CHUNK_CHARS) chunks.push(b64.slice(i, i + TTS_CHUNK_CHARS));
    await platformApi("tts-cache-put", { cacheId: id, chunks });
  } catch (e) {
    // Cache write is best-effort; playback already succeeded.
  }
};

const extractCleanPcmFromGeminiBytes = (rawBytes, fallbackSampleRate = 24000) => {
  // Check if Gemini returned a complete RIFF/WAV file (e.g. gemini-3.8-flash-lite-tts)
  if (
    rawBytes.byteLength > 44 &&
    rawBytes[0] === 0x52 && // 'R'
    rawBytes[1] === 0x49 && // 'I'
    rawBytes[2] === 0x46 && // 'F'
    rawBytes[3] === 0x46 && // 'F'
    rawBytes[8] === 0x57 && // 'W'
    rawBytes[9] === 0x41 && // 'A'
    rawBytes[10] === 0x56 && // 'V'
    rawBytes[11] === 0x45 // 'E'
  ) {
    const view = new DataView(rawBytes.buffer, rawBytes.byteOffset, rawBytes.byteLength);
    let detectedRate = fallbackSampleRate;
    let offset = 12;
    while (offset + 8 <= rawBytes.byteLength) {
      const chunkId = String.fromCharCode(
        rawBytes[offset],
        rawBytes[offset + 1],
        rawBytes[offset + 2],
        rawBytes[offset + 3]
      );
      const chunkSize = view.getUint32(offset + 4, true);
      if (chunkId === "fmt " && offset + 16 <= rawBytes.byteLength) {
        detectedRate = view.getUint32(offset + 12, true) || fallbackSampleRate;
      } else if (chunkId === "data") {
        // Extract ONLY the exact audio data chunk, stripping any trailing WAV metadata/LIST chunks
        const dataStart = offset + 8;
        const dataEnd = Math.min(rawBytes.byteLength, dataStart + chunkSize);
        return {
          pcmBytes: rawBytes.subarray(dataStart, dataEnd),
          sampleRate: detectedRate
        };
      }
      offset += 8 + chunkSize + (chunkSize % 2);
    }
  }
  return { pcmBytes: rawBytes, sampleRate: fallbackSampleRate };
};

const pcm16BytesToWavBlob = (rawResponseBytes, fallbackSampleRate = 24000) => {
  const { pcmBytes, sampleRate } = extractCleanPcmFromGeminiBytes(
    rawResponseBytes,
    fallbackSampleRate
  );

  // Ensure even byte length for 16-bit signed little-endian PCM samples
  const evenByteLen = pcmBytes.byteLength - (pcmBytes.byteLength % 2);
  const alignedBuffer = pcmBytes.buffer.slice(
    pcmBytes.byteOffset,
    pcmBytes.byteOffset + evenByteLen
  );
  const rawView = new DataView(alignedBuffer);
  const sampleCount = evenByteLen / 2;
  const samples = new Int16Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    samples[i] = rawView.getInt16(i * 2, true);
  }
  if (samples.length === 0) {
    return new Blob([new ArrayBuffer(44)], { type: "audio/wav" });
  }

  // Trim trailing silence and apply a smooth 40ms cosine fade-out + 10ms pure zero tail
  const frameSize = Math.max(1, Math.floor(sampleRate * 0.01));
  const totalFrames = Math.ceil(samples.length / frameSize);
  const frameRms = new Float32Array(totalFrames);
  let peakRms = 0;

  for (let f = 0; f < totalFrames; f++) {
    const start = f * frameSize;
    const end = Math.min(samples.length, start + frameSize);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const s = samples[i];
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    frameRms[f] = rms;
    if (rms > peakRms) peakRms = rms;
  }

  const speechThreshold = Math.max(380, peakRms * 0.035);
  let lastSpeechFrame = totalFrames - 1;
  for (let f = totalFrames - 1; f >= 1; f--) {
    if (frameRms[f] > speechThreshold) {
      lastSpeechFrame = f;
      break;
    }
  }

  const cutoffSample = Math.min(
    samples.length,
    (lastSpeechFrame + 1) * frameSize + Math.floor(sampleRate * 0.04)
  );
  const cleanSamples = samples.slice(0, Math.max(1, cutoffSample));

  const zeroSamples = Math.min(cleanSamples.length, Math.floor(sampleRate * 0.01));
  const fadeSamples = Math.min(cleanSamples.length - zeroSamples, Math.floor(sampleRate * 0.04));
  for (let i = 0; i < fadeSamples; i++) {
    const idx = cleanSamples.length - zeroSamples - fadeSamples + i;
    const gain = 0.5 * (1 + Math.cos((Math.PI * i) / fadeSamples));
    cleanSamples[idx] = Math.round(cleanSamples[idx] * gain);
  }
  for (let i = cleanSamples.length - zeroSamples; i < cleanSamples.length; i++) {
    cleanSamples[i] = 0;
  }

  const len = cleanSamples.length * 2;
  const buffer = new ArrayBuffer(44 + len);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) bytes[offset + i] = str.charCodeAt(i);
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + len, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, len, true);
  for (let i = 0; i < cleanSamples.length; i++) {
    view.setInt16(44 + i * 2, cleanSamples[i], true);
  }
  return new Blob([buffer], { type: "audio/wav" });
};


// Convert any recorded audio Blob (webm/ogg/mp4) into a compact, universal 16kHz mono WAV Blob
// so playback works reliably across Chrome, Safari, iOS, and Firestore sync!
const convertAudioBlobToUniversalWav = async (audioBlob) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return audioBlob;
    const arrBuf = await audioBlob.arrayBuffer();
    const ctx = new AudioCtx();
    const decoded = await ctx.decodeAudioData(arrBuf);
    const targetRate = 16000;
    const offlineLen = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offlineCtx = new OfflineAudioContext(1, offlineLen, targetRate);
    const src = offlineCtx.createBufferSource();
    src.buffer = decoded;
    src.connect(offlineCtx.destination);
    src.start(0);
    const rendered = await offlineCtx.startRendering();
    try {
      await ctx.close();
    } catch (e) {}

    const channelData = rendered.getChannelData(0);
    const numSamples = channelData.length;
    const dataBytes = numSamples * 2;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) bytes[offset + i] = str.charCodeAt(i);
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, dataBytes, true);
    for (let i = 0; i < numSamples; i++) {
      const clamped = Math.max(-1, Math.min(1, channelData[i]));
      view.setInt16(44 + i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    }
    return new Blob([buffer], { type: "audio/wav" });
  } catch (e) {
    return audioBlob;
  }
};

// Cross-browser Student Audio Player that turns base64 data URLs into clean Blob URLs
const StudentAudioPlayer = ({ audioDataUrl, audioUrl, className = "h-9 w-full max-w-md" }) => {
  const [resolvedSrc, setResolvedSrc] = useState("");
  const [playError, setPlayError] = useState(false);

  useEffect(() => {
    setPlayError(false);
    let createdBlobUrl = null;

    if (audioDataUrl && typeof audioDataUrl === "string" && audioDataUrl.startsWith("data:audio/mp4")) {
      setResolvedSrc(audioDataUrl);
    } else if (audioDataUrl && typeof audioDataUrl === "string" && audioDataUrl.startsWith("data:")) {
      try {
        const commaIdx = audioDataUrl.indexOf(",");
        const header = audioDataUrl.slice(0, commaIdx);
        const b64 = audioDataUrl.slice(commaIdx + 1);
        const mimeMatch = header.match(/data:([^;]+)/);
        const mime = mimeMatch ? mimeMatch[1] : "audio/wav";
        const byteChars = atob(b64);
        const byteArray = new Uint8Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) {
          byteArray[i] = byteChars.charCodeAt(i);
        }
        const blob = new Blob([byteArray], { type: mime });
        createdBlobUrl = URL.createObjectURL(blob);
        setResolvedSrc(createdBlobUrl);
      } catch (e) {
        setResolvedSrc(audioDataUrl);
      }
    } else if (audioUrl) {
      setResolvedSrc(audioUrl);
    } else {
      setResolvedSrc("");
    }

    return () => {
      if (createdBlobUrl) {
        try {
          URL.revokeObjectURL(createdBlobUrl);
        } catch (e) {}
      }
    };
  }, [audioDataUrl, audioUrl]);

  if (!resolvedSrc) {
    return (
      <p className="text-[11px] text-amber-700 font-bold">
        Audio recording unavailable for this older entry—ask the student to submit a new recording.
      </p>
    );
  }

  return (
    <div className="space-y-1">
      <audio
        controls
        preload="metadata"
        src={resolvedSrc}
        onError={() => setPlayError(true)}
        className={className}
      />
      {playError && (
        <p className="text-[11px] text-rose-600 font-bold">
          This audio could not be played on this device. Try reloading the page.
        </p>
      )}
    </div>
  );
};

// Low-latency Gemini TTS fetcher: tries fast gemini-3.8-flash-lite-tts first with fallback to gemini-2.5-flash-preview-tts
const fetchGeminiTtsUrl = async (text, voiceName = "Aoede", onProgress = null) => {
  const cleanText = String(text || "").trim();
  if (!cleanText) return { url: null, error: "Empty text." };
  const cacheKey = `${voiceName}::${cleanText}`;

  if (GEMINI_TTS_CACHE.has(cacheKey)) {
    return { url: GEMINI_TTS_CACHE.get(cacheKey), error: null };
  }

  const diskUrl = await readPersistentTtsCache(cacheKey);
  if (diskUrl) {
    return { url: diskUrl, error: null };
  }

  const sharedUrl = await readSharedTtsCache(cacheKey);
  if (sharedUrl) {
    return { url: sharedUrl, error: null };
  }

  if (GEMINI_TTS_INFLIGHT.has(cacheKey)) {
    return GEMINI_TTS_INFLIGHT.get(cacheKey);
  }

  const key = resolveGeminiApiKey();
  if (!key) {
    return { url: null, error: "MISSING_KEY" };
  }

  const requestPromise = (async () => {
    const modelsToTry = ["gemini-3.8-flash-lite-tts", "gemini-2.5-flash-preview-tts"];
    let lastError = "Failed to generate Gemini audio.";

    for (const modelId of modelsToTry) {
      try {
        if (onProgress) onProgress(18);
        const res = await geminiGenerate(modelId, {
          contents: [{ parts: [{ text: cleanText }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } }
          }
        });

        if (onProgress) onProgress(72);

        if (!res || !res.ok) {
          const errData = await res?.json().catch(() => ({}));
          const msg = errData?.error?.message || `HTTP ${res?.status || 500}`;
          const isQuota = res?.status === 429 || /quota|rate limit/i.test(msg);
          if (isQuota) {
            return { url: null, error: "QUOTA_EXCEEDED" };
          }
          // If 3.8 model is unavailable for this API key/region, seamlessly try 2.5
          lastError = msg;
          continue;
        }

        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts || [];
        const audioPart = parts.find((p) => p?.inlineData?.data);
        if (!audioPart?.inlineData?.data) {
          lastError = "No audio returned by Gemini TTS.";
          continue;
        }

        const mime = audioPart.inlineData.mimeType || "";
        const rateMatch = mime.match(/rate=(\d+)/i);
        const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
        const pcmBytes = base64ToUint8Array(audioPart.inlineData.data);
        const wavBlob = pcm16BytesToWavBlob(pcmBytes, sampleRate);
        const blobUrl = URL.createObjectURL(wavBlob);

        GEMINI_TTS_CACHE.set(cacheKey, blobUrl);
        writePersistentTtsCache(cacheKey, wavBlob);
        writeSharedTtsCache(cacheKey, wavBlob);
        if (onProgress) onProgress(100);
        return { url: blobUrl, error: null };
      } catch (e) {
        lastError = e?.message || "Network error calling Gemini TTS.";
      }
    }

    return { url: null, error: lastError };
  })().finally(() => {
    GEMINI_TTS_INFLIGHT.delete(cacheKey);
  });

  GEMINI_TTS_INFLIGHT.set(cacheKey, requestPromise);
  return requestPromise;
};


const evaluateStudentAudioWithGemini = async (audioBlob, promptQuestion, level = "A1", mode = "answer", lessonContext = null) => {
  const key = resolveGeminiApiKey();
  if (!key) {
    return {
      score: 85,
      transcript: "Spoken response recorded.",
      whatWentWell: "You spoke clearly and completed the speaking prompt with confidence!",
      feedback:
        "To make your answer even stronger, try adding one extra detail using 'because' or 'for example', and connect your ideas smoothly. Add your Gemini API key in Teacher Admin Settings for personalized word-by-word AI coaching.",
      correctedSentence: "I really enjoy practicing English every day because it helps me communicate with confidence."
    };
  }
  try {
    const wavBlob = await convertAudioBlobToUniversalWav(audioBlob);
    const base64Audio = await blobToBase64(wavBlob);
    const mimeType = wavBlob.type || "audio/wav";
    const lessonLine = lessonContext
      ? `\nLESSON BACKGROUND (context ONLY — never a grading requirement): "${lessonContext.title}" (${lessonContext.level}). The lesson also covers: ${(lessonContext.vocabulary || []).join(", ")}. This background must NEVER lower the score: the student is NOT required to use this vocabulary, these expressions, the lesson objective, or the speaking mission unless the exact question above asks for them.`
      : "";
    const systemPrompt = mode === "shadow"
      ? `The ${level} student is SHADOWING this exact sentence: "${promptQuestion}". Grade how accurately and naturally they repeated it: exact words, rhythm, linking, intonation, fluency.
Return ONLY JSON:
- "score": 0-100 (word accuracy + rhythm/intonation match)
- "transcript": exact words spoken
- "whatWentWell": 1 short encouraging sentence about their rhythm/pronunciation
- "feedback": 1-2 short sentences: the main rhythm/pronunciation fix and how to copy the native melody
- "correctedSentence": the target sentence again, exactly`
      : mode === "review"
      ? `The ${level} student is REVIEWING a past correction. Exercise: "${promptQuestion}". Grade whether they used the corrected pattern correctly and naturally in their own speech.
Return ONLY JSON:
- "score": 0-100 (pattern used correctly + clarity/grammar)
- "transcript": exact words spoken
- "whatWentWell": 1 short encouraging sentence, specific
- "feedback": 1-2 short sentences: whether the pattern landed, and the main fix if not
- "correctedSentence": natural improved version of their sentence`
      : `Grade this ${level} student's spoken English answer to this EXACT question/prompt: "${promptQuestion}".${lessonLine}
QUESTION LOCK — the single most important rule:
- Judge ONLY whether the student answered THIS exact question, and how correct, clear and natural their English was in THAT answer.
- NEVER require content from another part of the lesson (mission, objective, target vocabulary/expressions, ordering, prices, role-play) unless this exact question asks for it. Missing lesson content is NOT an error and must never lower the score or appear as a correction.
- A correct, natural answer to the question scores 90-100, even if it is short ("Yes, I do.") and even if it uses none of the lesson vocabulary.
- Calibration example: question "Do you like coffee shops?" + answer "I love coffee shops. I think they're great." = CORRECT, score 95-100, NO correction. It is WRONG to correct it into "I'd like a coffee, please. How much is it?" — that answers a different question the student was never asked.
- Correct ONLY real English errors or intelligibility problems inside the answer the student actually gave. Never invent a correction for a correct answer.
- Only if the answer truly does not address the question at all may relevance lower the score — and then feedback must point back to THIS question, not to the lesson mission.
Return ONLY JSON:
- "score": 0-100 (answered THIS question + clarity, grammar, naturalness of the answer given)
- "transcript": exact words spoken
- "whatWentWell": 1 short encouraging sentence, specific
- "feedback": 1-2 short sentences. If the answer was correct and natural, say so warmly and optionally suggest one small way to expand it. If there is a real error, give ONLY the single most important fix. Never list many errors, never mention missing lesson/mission content.
- "focusCorrections": array of AT MOST 2 short corrections for REAL errors in their answer, each like "Say 'I went' (not 'I go yesterday')". Empty array if the answer was already correct and natural.
- "correctedSentence": a natural version of THE STUDENT'S OWN answer to THIS question (same meaning, same content) — never a different sentence about another topic. If their answer was already natural, return it as-is or with only a tiny polish.`;

    const modelsToTry = ["gemini-3.5-flash-lite", "gemini-3-flash-preview"];
    for (const modelId of modelsToTry) {
      const res = await geminiGenerateWithRetry(modelId, {
            contents: [
              {
                parts: [
                  { text: systemPrompt },
                  { inlineData: { mimeType, data: base64Audio } }
                ]
              }
            ],
            generationConfig: {
              maxOutputTokens: 400,
              responseMimeType: "application/json",
              responseSchema: {
                type: "OBJECT",
                properties: {
                  score: { type: "NUMBER" },
                  transcript: { type: "STRING" },
                  whatWentWell: { type: "STRING" },
                  feedback: { type: "STRING" },
                  focusCorrections: { type: "ARRAY", items: { type: "STRING" } },
                  correctedSentence: { type: "STRING" }
                },
                required: ["score", "transcript", "whatWentWell", "feedback", "correctedSentence"]
              }
            }
          });
      if (!res || !res.ok) continue;
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      const parsed = JSON.parse(rawText);
      return {
        score: Number(parsed.score) || 86,
        transcript: parsed.transcript || "Spoken response captured.",
        whatWentWell:
          parsed.whatWentWell || "Great effort speaking clearly and expressing your idea!",
        feedback:
          parsed.feedback ||
          "To sound even more natural, try linking your clauses with 'because' or 'and' and stressing the key words in your sentence.",
        focusCorrections: (Array.isArray(parsed.focusCorrections) ? parsed.focusCorrections : []).slice(0, 2),
        correctedSentence:
          parsed.correctedSentence || parsed.transcript || ""
      };
    }
    throw new Error("All Gemini evaluation models unavailable");
  } catch (e) {
    return {
      score: 86,
      transcript: "Spoken response captured.",
      whatWentWell: "Nice job speaking out loud and completing the challenge!",
      feedback:
        "To make your sentence even stronger, expand your answer with one specific example and practice speaking at a steady, relaxed rhythm.",
      correctedSentence: ""
    };
  }
};

const evaluateWrittenDraftWithGemini = async (draftText, promptQuestion, level = "A1", lessonContext = null) => {
  const key = resolveGeminiApiKey();
  if (!key) {
    return {
      score: 88,
      feedback: "Nice draft! Read it out loud once, then head to the Speaking Studio to record it.",
      upgradedVersion: draftText
    };
  }
  try {
    const prompt = `You are Teacher Bruno, a supportive English coach for a ${level} student. The student wrote a draft response to this EXACT question/prompt: "${promptQuestion}".${lessonContext ? `\nLESSON BACKGROUND (context only, never a requirement): "${lessonContext.title}". The student is NOT required to use the lesson objective, mission, vocabulary or expressions unless the exact question asks for them; missing lesson content must never lower the score.` : ""}
QUESTION LOCK: judge ONLY whether the draft answers THIS exact question and how correct, clear and natural the English is. A correct, natural answer scores 90-100 even if short. Correct only real errors in what they wrote; never invent a correction or demand content from another part of the lesson.
Student's draft: "${draftText}"
Return ONLY valid JSON with keys:
- "score": number 0-100 (answered THIS question + clarity, grammar, naturalness)
- "feedback": 2 short, encouraging sentences; fix only real grammar/vocabulary errors, or praise and suggest one small expansion if already correct
- "upgradedVersion": a natural, native-sounding version of THEIR OWN draft (same meaning and content) at ${level}–B1 level; if already natural, return it as-is or with a tiny polish.`;

    const res = await geminiGenerateWithRetry("gemini-3.5-flash-lite", {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 300, responseMimeType: "application/json" }
        });
    if (!res || !res.ok) throw new Error("Draft API error");
    const data = await res.json();
    const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
    return {
      score: Number(parsed.score) || 90,
      feedback: parsed.feedback || "Great structure and vocabulary! Now practice speaking it aloud.",
      upgradedVersion: parsed.upgradedVersion || draftText
    };
  } catch (e) {
    return {
      score: 88,
      feedback: "Well written! Try reading your sentences aloud smoothly before recording.",
      upgradedVersion: draftText
    };
  }
};

const generateRoleplayReplyWithGemini = async (audioBlob, scenario, history, level = "A1") => {
  const key = resolveGeminiApiKey();
  if (!key) {
    return {
      studentTranscript: "Spoken reply captured.",
      partnerReply: scenario.openingLine || "That sounds great! Tell me a little more.",
      coachTip: "How to be even better: Try using polite full sentences like 'I'd love to...' or 'Could you please...'. Add your Gemini API Key for custom feedback!"
    };
  }
  try {
    const wavBlob = await convertAudioBlobToUniversalWav(audioBlob);
    const base64Audio = await blobToBase64(wavBlob);
    const mimeType = wavBlob.type || "audio/wav";
    const historySummary = history
      .map((h) => `${h.speaker}: ${h.text}`)
      .join("\n");
    const prompt = `You are playing the role of ${scenario.partnerRole} in a realistic English role-play ("${scenario.title}") with a ${level} student.
LESSON LOCK: This conversation is ONLY about the student's current lesson "${scenario.title}". Objective: ${scenario.objective || ""} Student mission: ${scenario.mission || ""} Target vocabulary: ${(scenario.vocabulary || []).join(", ")}. Target expressions: ${(scenario.expressions || []).join(" | ")}. Never switch to another topic or lesson; if the student drifts, gently bring them back to this lesson's mission.
NEGOTIATE MEANING (this is how speaking actually grows):
- Hold a real information gap: you know one detail the student needs (a price, a time, an option, a problem) and only reveal it when they ask or clarify. The mission cannot finish without questions.
- At least once every few turns, ask a genuine clarification question ("Do you mean Tuesday or Thursday?", "Sorry, can you say that again?") so the student must repair and reformulate.
- If the student is stuck or makes a meaning-blocking mistake, give a HINT first (first word, or "Try starting with 'I'd like...'") and let them self-correct — do not just give the full answer. Escalate hint → model only if they stay stuck.
- Correct only what blocks meaning or is this lesson's target; let small errors pass to keep fluency.
CHUNK MISSION: the student must use at least 3 of the target expressions above during this conversation. If they have not yet, naturally create an opening for one and name it in coachTip.
Conversation so far:
${historySummary}

Listen carefully to the student's latest spoken audio reply. Return ONLY valid JSON with:
- "studentTranscript": exact words the student spoke
- "partnerReply": your natural, friendly 1-2 sentence in-character response continuing the conversation (include your clarification question or information-gap detail when appropriate)
- "coachTip": 1–2 concrete sentences judging the student's reply ONLY against what your character just asked/said to them in this conversation. If their reply correctly and naturally answers you, praise it — never correct a correct reply or demand mission/vocabulary content they were not asked for in that turn. Only if there is a real error or they did not answer your question: a hint for self-correction first, then how to say THEIR OWN idea better.`;

    const res = await geminiGenerateWithRetry("gemini-3-flash-preview", {
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { mimeType, data: base64Audio } }
              ]
            }
          ],
          generationConfig: { responseMimeType: "application/json" }
        });
    if (!res || !res.ok) throw new Error("Roleplay API error");
    const data = await res.json();
    const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
    return {
      studentTranscript: parsed.studentTranscript || "Spoken reply captured.",
      partnerReply: parsed.partnerReply || "Wonderful! What else can I help you with?",
      coachTip:
        parsed.coachTip ||
        "How to be better: Keep your sentences complete and add polite details!"
    };
  } catch (e) {
    return {
      studentTranscript: "Spoken reply captured.",
      partnerReply: "Got it! Let's keep going—what would you say next?",
      coachTip: "How to be better: Try expanding your reply with 'because' or 'for example'."
    };
  }
};

// ============================================================================
// CURRICULUM DATA: 60 LESSONS ACROSS A1, A2, B1, B2 & C1
// ============================================================================
const TTS_VOICES = [
  { id: "Aoede", label: "Clara (Warm Natural Female)" },
  { id: "Zephyr", label: "Maya (Bright Expressive Female)" },
  { id: "Fenrir", label: "Liam (Natural Friendly Male)" },
  { id: "Orus", label: "Daniel (Clear Studio Male)" }
];


// Speaking Studio is ALWAYS based on the lesson the student is doing.
// Scenario, opening line, mission and speed prompts are derived from that
// lesson's own title/objective/vocabulary/expressions/speakingPrompt —
// never from a fixed list (the old fixed list showed Coffee Shop in L3).
const inferPartnerRole = (lesson) => {
  const t = `${lesson?.title || ""} ${lesson?.objective || ""}`.toLowerCase();
  if (/coffee shop|caf/.test(t)) return "Friendly Barista";
  if (/clothes|store|supermarket|shopping|buying/.test(t)) return "Shop Assistant";
  if (/doctor|health|fitness/.test(t)) return "Doctor";
  if (/hotel/.test(t)) return "Hotel Receptionist";
  if (/airport|flight/.test(t)) return "Airline Check-In Agent";
  if (/restaurant|food|chef|cooking|recipe/.test(t)) return "Restaurant Server";
  if (/interview|job|work|office|career/.test(t)) return "Hiring Manager";
  if (/direction|city|town|neighborhood/.test(t)) return "Friendly Local";
  if (/school|magic/.test(t)) return "Classmate";
  if (/family|friends|feel/.test(t)) return "Good Friend";
  if (/movie|superhero|series|book/.test(t)) return "Movie Buddy";
  if (/kingdom|dragon|galaxy|trip|travel|tourism/.test(t)) return "Travel Companion";
  if (/game|numbers/.test(t)) return "Game Host";
  return "Conversation Partner";
};

const buildLessonRoleplayScenario = (lesson) => {
  const safe = lesson || {};
  const warmup = (safe.warmupQuestions || []).filter(Boolean);
  return {
    id: `rp-${safe.id || "lesson"}`,
    lessonId: safe.id || null,
    title: safe.title || "English Conversation",
    partnerRole: inferPartnerRole(safe),
    objective: safe.objective || "",
    mission: safe.speakingPrompt || `Talk about ${safe.title || "this lesson"}.`,
    vocabulary: (safe.vocabulary || []).map((v) => v.word).filter(Boolean),
    expressions: (safe.expressions || []).map((e) => e.phrase).filter(Boolean),
    openingLine: warmup[0]
      ? `Hi! Let's practice "${safe.title}". ${warmup[0]}`
      : `Hi! Let's practice "${safe.title || "English"}". ${safe.speakingPrompt || "Tell me about it."}`
  };
};

const buildLessonSpeedPrompts = (lesson) => {
  const safe = lesson || {};
  const prompts = (safe.warmupQuestions || []).filter(Boolean).map((q) => `Quick! ${q}`);
  if (safe.speakingPrompt) prompts.push(`Quick! ${safe.speakingPrompt}`);
  return prompts.length ? prompts : [`Quick! Talk about ${safe.title || "this lesson"} in two sentences.`];
};

const lessonContextForGrader = (lesson) =>
  lesson
    ? {
        title: lesson.title,
        level: lesson.level,
        objective: lesson.objective,
        speakingPrompt: lesson.speakingPrompt,
        vocabulary: (lesson.vocabulary || []).map((v) => v.word).filter(Boolean),
        expressions: (lesson.expressions || []).map((e) => e.phrase).filter(Boolean)
      }
    : null;

const LESSON_BLUEPRINTS = [
  // A1 (20 Lessons: 1-10 book lessons, then 11-20 everyday-life mission lessons CLT+TBLT)
  { id: "a1-l1", level: "A1", number: 1, title: "Ordering at a Coffee Shop", iconName: "Coffee", objective: "Talk about ordering food and drinks in a coffee shop, use polite expressions, ask about prices, and describe a coffee shop experience.",
    warmupQuestions: ["Do you like coffee shops?", "What do you usually drink in a café?", "Do you like eating sandwiches or cake?", "Is it easy or difficult to order food in English?"],
    vocabulary: [
      { word: "Coffee", phonetics: "/ˈkɔː.fi/", meaning: "A hot drink made with coffee beans", example: "I'd like a coffee, please." },
      { word: "Tea", phonetics: "/tiː/", meaning: "A hot drink made with leaves", example: "Can I have a tea, please?" },
      { word: "Juice", phonetics: "/dʒuːs/", meaning: "A drink made from fruit", example: "I like orange juice." },
      { word: "Sandwich", phonetics: "/ˈsæn.wɪtʃ/", meaning: "Bread with food inside", example: "The sandwich is fresh." },
      { word: "Cake", phonetics: "/keɪk/", meaning: "A sweet food", example: "I like chocolate cake." },
      { word: "Menu", phonetics: "/ˈmen.juː/", meaning: "A list of food and drinks", example: "Can I see the menu, please?" },
      { word: "Price", phonetics: "/praɪs/", meaning: "How much something costs", example: "The price is six dollars." },
      { word: "Friendly", phonetics: "/ˈfrend.li/", meaning: "Kind and nice to other people", example: "The worker is friendly." }
    ],
    expressions: [
      { phrase: "I'd like a coffee, please.", meaning: "Polite way to order a coffee", example: "Hello! I'd like a coffee, please." },
      { phrase: "Can I have a sandwich, please?", meaning: "Polite way to ask for food", example: "Can I have a sandwich, please?" },
      { phrase: "Can I see the menu, please?", meaning: "Ask to look at the list of food and drinks", example: "Excuse me, can I see the menu, please?" },
      { phrase: "How much is it?", meaning: "Ask about the price", example: "How much is it? — It's six dollars." },
      { phrase: "Thank you.", meaning: "Polite words after you order", example: "Here you are. — Thank you!" }
    ],
    listeningScript: "Today, I go to a small coffee shop. It is near my house. The coffee shop is nice and quiet. I look at the menu. I want a drink and something to eat. I order a coffee. I also order a sandwich. The coffee is hot. The sandwich is fresh. I sit at a small table. I drink my coffee slowly. I eat my sandwich. I like this place because it is calm. The worker is friendly. The coffee is good. The price is six dollars. I pay and say thank you. Then I leave the coffee shop. It is a simple morning, but I feel happy.",
    listeningQuestions: [
      { q: "Where is the coffee shop?", options: ["Near the person's house", "Near the person's school", "Near the person's office"], answer: "Near the person's house" },
      { q: "What does the person order?", options: ["Tea and cake", "Coffee and a sandwich", "Juice and pizza"], answer: "Coffee and a sandwich" },
      { q: "How much is the order?", options: ["Four dollars", "Five dollars", "Six dollars"], answer: "Six dollars" }
    ],
    speakingPrompt: "Imagine you are in a coffee shop. Create your order: say your drink, your food, and ask the price politely. Example: I'd like a coffee and a sandwich, please. How much is it?"
  },
  { id: "a1-l2", level: "A1", number: 2, title: "Talking About a Daily Routine", iconName: "Sun", objective: "Talk about daily routines, say simple actions in order, use basic time expressions, and describe a simple day.",
    warmupQuestions: ["What time do you wake up?", "What do you do in the morning?", "Do you have breakfast every day?", "Is your routine busy or simple?"],
    vocabulary: [
      { word: "Wake up", phonetics: "/weɪk ʌp/", meaning: "To stop sleeping", example: "I wake up at seven o'clock." },
      { word: "Get out of bed", phonetics: "/ɡet aʊt əv bed/", meaning: "To leave your bed in the morning", example: "I get out of bed at seven ten." },
      { word: "Brush my teeth", phonetics: "/brʌʃ maɪ tiːθ/", meaning: "To clean my teeth", example: "I brush my teeth in the morning." },
      { word: "Have breakfast", phonetics: "/hæv ˈbrek.fəst/", meaning: "To eat in the morning", example: "I have breakfast at home." },
      { word: "Go to work", phonetics: "/ɡoʊ tə wɜːrk/", meaning: "To travel to your job", example: "I go to work at nine o'clock." },
      { word: "Have lunch", phonetics: "/hæv lʌntʃ/", meaning: "To eat in the middle of the day", example: "I have lunch at twelve o'clock." },
      { word: "Take a shower", phonetics: "/teɪk ə ˈʃaʊ.ər/", meaning: "To wash your body", example: "After work, I take a shower." },
      { word: "Go to bed", phonetics: "/ɡoʊ tə bed/", meaning: "To lie down and sleep", example: "I go to bed at ten thirty." }
    ],
    expressions: [
      { phrase: "I wake up at seven o'clock.", meaning: "Say the time you stop sleeping", example: "Every day, I wake up at seven o'clock." },
      { phrase: "I go to work at nine o'clock.", meaning: "Say the time you travel to your job", example: "In the morning, I go to work at nine o'clock." },
      { phrase: "I have lunch at twelve o'clock.", meaning: "Say the time you eat in the middle of the day", example: "At twelve o'clock, I have lunch." },
      { phrase: "I go home after work.", meaning: "Say you return to your house after your job", example: "After work, I go home and take a shower." },
      { phrase: "I go to bed at ten thirty.", meaning: "Say the time you sleep at night", example: "At night, I go to bed at ten thirty." }
    ],
    listeningScript: "Every day, I wake up at seven o'clock. I get out of bed. I wash my face. Then I brush my teeth. After that, I have breakfast. I usually eat bread and fruit. I also drink coffee or water. In the morning, I go to work. I start work at nine o'clock. At twelve o'clock, I have lunch. In the afternoon, I work again. After work, I go home. Then I take a shower. At night, I have dinner. After dinner, I watch a video or read a book. I go to bed at ten thirty. My day is simple. But I like my routine. It helps me feel organized.",
    listeningQuestions: [
      { q: "What time does the person wake up?", options: ["Six o'clock", "Seven o'clock", "Eight o'clock"], answer: "Seven o'clock" },
      { q: "What does the person usually eat for breakfast?", options: ["Bread and fruit", "Rice and beans", "Cake and juice"], answer: "Bread and fruit" },
      { q: "What time does the person go to bed?", options: ["Nine thirty", "Ten o'clock", "Ten thirty"], answer: "Ten thirty" }
    ],
    speakingPrompt: "Create your own daily routine and talk about your day: your wake-up time, breakfast, work or school time, afternoon and night activities, and bedtime. Example: I wake up at seven o'clock. I have breakfast. I go to work at nine o'clock."
  },
  { id: "a1-l3", level: "A1", number: 3, title: "Buying Clothes at a Store", iconName: "ShoppingBag", objective: "Talk about buying clothes at a store, describe color, size, price, and comfort, and describe your own shopping choice.",
    warmupQuestions: ["Do you like buying clothes?", "What clothes do you usually buy?", "What is your favorite color?", "Do you prefer cheap or expensive clothes?"],
    vocabulary: [
      { word: "Clothes store", phonetics: "/kloʊðz stɔːr/", meaning: "A place where people buy clothes", example: "Today, I go to a clothes store." },
      { word: "T-shirt", phonetics: "/ˈtiː.ʃɜːrt/", meaning: "A simple shirt, usually with short sleeves", example: "I need a new T-shirt." },
      { word: "Jacket", phonetics: "/ˈdʒæk.ɪt/", meaning: "A piece of clothing you wear over a shirt", example: "The jacket is nice, but it is expensive." },
      { word: "Color", phonetics: "/ˈkʌl.ər/", meaning: "Red, blue, black, white, green, and others", example: "Blue is my favorite color." },
      { word: "Size", phonetics: "/saɪz/", meaning: "How big or small clothes are", example: "The size is medium." },
      { word: "Medium", phonetics: "/ˈmiː.di.əm/", meaning: "A middle size, not small and not large", example: "Medium is good for me." },
      { word: "Expensive", phonetics: "/ɪkˈspen.sɪv/", meaning: "Something that costs a lot of money", example: "The jacket is expensive." },
      { word: "Comfortable", phonetics: "/ˈkʌm.fɚ.t̬ə.bəl/", meaning: "Easy and nice to wear", example: "It is simple, comfortable, and beautiful." }
    ],
    expressions: [
      { phrase: "I need a new T-shirt.", meaning: "Say the clothing item you want to buy", example: "Today, I need a new T-shirt." },
      { phrase: "I like blue.", meaning: "Say your favorite color", example: "I see a blue T-shirt. I like blue." },
      { phrase: "What size is it?", meaning: "Ask how big or small the clothes are", example: "What size is it? — It is medium." },
      { phrase: "The price is fifteen dollars.", meaning: "Say how much the clothes cost", example: "The price is fifteen dollars. It is not expensive." },
      { phrase: "It is comfortable.", meaning: "Say the clothes are easy and nice to wear", example: "I am happy with my new T-shirt. It is comfortable." }
    ],
    listeningScript: "Today, I go to a clothes store. I need a new T-shirt. The store has many colors. I see a blue T-shirt. I like blue. Blue is my favorite color. I look at the size. It is medium. Medium is good for me. I also see a black jacket. The jacket is nice, but it is expensive. I choose only the blue T-shirt. The price is fifteen dollars. I pay for the T-shirt. Then I put it in my bag. I am happy with my new T-shirt. It is simple, comfortable, and beautiful. I want to wear it tomorrow.",
    listeningQuestions: [
      { q: "What does the person need?", options: ["A new T-shirt", "A new pair of shoes", "A new bag"], answer: "A new T-shirt" },
      { q: "What color is the T-shirt?", options: ["Black", "Blue", "White"], answer: "Blue" },
      { q: "How much is the T-shirt?", options: ["Ten dollars", "Twelve dollars", "Fifteen dollars"], answer: "Fifteen dollars" }
    ],
    speakingPrompt: "Imagine you are buying clothes. Create your shopping choice and talk about it: the clothing item, the color, the size, the price, and why you like it. Example: I need a new T-shirt. It is blue. The size is medium. The price is fifteen dollars. It is comfortable."
  },
  { id: "a1-l4", level: "A1", number: 4, title: "Asking for Directions in the City", iconName: "Globe", objective: "Talk about places in the city, give and understand simple directions, and describe locations and routes.",
    warmupQuestions: ["Do you often walk in the city?", "Do you use a map on your phone?", "What places can you see in your city?", "Is it easy or difficult to find places in a new city?"],
    vocabulary: [
      { word: "City", phonetics: "/ˈsɪt̬.i/", meaning: "A large place with streets, buildings, cars, and people", example: "Today, I am in the city." },
      { word: "Train station", phonetics: "/treɪn ˈsteɪ.ʃən/", meaning: "A place where people take trains", example: "I want to go to the train station." },
      { word: "Street", phonetics: "/striːt/", meaning: "A road in a city or town", example: "I do not know the street." },
      { word: "Map", phonetics: "/mæp/", meaning: "A picture that shows places and streets", example: "The map is not clear." },
      { word: "Supermarket", phonetics: "/ˈsuː.pɚˌmɑːr.kɪt/", meaning: "A place where people buy food and other things", example: "I see a big supermarket." },
      { word: "Bank", phonetics: "/bæŋk/", meaning: "A place where people keep or get money", example: "It is near the bank." },
      { word: "Straight", phonetics: "/streɪt/", meaning: "Forward, without turning left or right", example: "I walk straight." },
      { word: "Lost", phonetics: "/lɔːst/", meaning: "Not knowing where you are", example: "I feel happy because I am not lost now." }
    ],
    expressions: [
      { phrase: "I want to go to the train station.", meaning: "Say the place you want to find", example: "Excuse me, I want to go to the train station." },
      { phrase: "I do not know the street.", meaning: "Say you don't know the road", example: "I look at my phone. I do not know the street." },
      { phrase: "I walk straight.", meaning: "Go forward, without turning", example: "First, I walk straight." },
      { phrase: "Then I turn left.", meaning: "Go to the left side after that", example: "I walk straight. Then I turn left." },
      { phrase: "It is near the bank.", meaning: "Say a place is close to another place", example: "The train station is near the bank." }
    ],
    listeningScript: "Today, I am in the city. I want to go to the train station. But I do not know the street. I look at my phone. The map is not clear. I see a big supermarket. I see a park. I see a bank. But I do not see the train station. I walk straight. Then I turn left. After that, I turn right. Now I see the train station. It is next to a small café. It is also near the bank. I feel happy because I am not lost now. The city is busy. There are many people and cars. But I find the train station. Now I can take my train.",
    listeningQuestions: [
      { q: "Where does the person want to go?", options: ["To the park", "To the train station", "To the supermarket"], answer: "To the train station" },
      { q: "What does the person use?", options: ["A phone", "A book", "A notebook"], answer: "A phone" },
      { q: "Where is the train station?", options: ["Next to a small café", "Next to a hotel", "Next to a school"], answer: "Next to a small café" }
    ],
    speakingPrompt: "Imagine you are in the city. Choose a place and explain where it is: the place you want to find, a place you see first, two directions, and what the place is near. Example: I want to go to the train station. I see a supermarket. I walk straight. Then I turn left. The train station is near the bank."
  },
  { id: "a1-l5", level: "A1", number: 5, title: "Talking About Food You Like", iconName: "Utensils", objective: "Talk about food preferences and simple meals, use I like, I do not like, and I prefer, and describe your favorite meal.",
    warmupQuestions: ["What food do you like?", "What do you usually eat for breakfast?", "What do you usually eat for lunch?", "Do you like pizza?"],
    vocabulary: [
      { word: "Bread", phonetics: "/bred/", meaning: "A common food made with flour", example: "For breakfast, I like bread and eggs." },
      { word: "Eggs", phonetics: "/eɡz/", meaning: "A food that often comes from chickens", example: "I like bread, eggs, and fruit." },
      { word: "Fruit", phonetics: "/fruːt/", meaning: "Sweet food from plants, like apples and bananas", example: "I eat fruit in the morning." },
      { word: "Rice", phonetics: "/raɪs/", meaning: "Small white grains often eaten with meals", example: "For lunch, I eat rice and beans." },
      { word: "Beans", phonetics: "/biːnz/", meaning: "Small seeds often eaten with rice", example: "Rice and beans are simple and good." },
      { word: "Chicken", phonetics: "/ˈtʃɪk.ɪn/", meaning: "A common type of meat", example: "I like cheese pizza and chicken pizza." },
      { word: "Salad", phonetics: "/ˈsæl.əd/", meaning: "A mix of vegetables", example: "For lunch, I eat chicken and salad." },
      { word: "Pizza", phonetics: "/ˈpiːt.sə/", meaning: "A popular food with bread, sauce, cheese, and toppings", example: "Pizza is my favorite food on the weekend." }
    ],
    expressions: [
      { phrase: "I like many kinds of food.", meaning: "Say you enjoy different foods", example: "I like many kinds of food. Good food makes me happy." },
      { phrase: "For breakfast, I like bread and eggs.", meaning: "Say what you eat in the morning", example: "For breakfast, I like bread and eggs. I also like coffee." },
      { phrase: "For lunch, I eat rice and beans.", meaning: "Say what you eat in the middle of the day", example: "For lunch, I usually eat rice, beans, chicken, and salad." },
      { phrase: "I do not like very spicy food.", meaning: "Say a food you don't enjoy", example: "I do not like very spicy food. I prefer simple food." },
      { phrase: "I prefer simple food.", meaning: "Say the food you like more", example: "I prefer simple food. I drink a lot of water." }
    ],
    listeningScript: "I like many kinds of food. For breakfast, I like bread, eggs, and fruit. I also like coffee in the morning. For lunch, I usually eat rice, beans, chicken, and salad. This is a common meal in my country. I like pizza too. Pizza is my favorite food on the weekend. I like cheese pizza and chicken pizza. I do not like very spicy food. I prefer simple food. I also like chocolate cake. But I do not eat cake every day. I drink a lot of water. Simple food is good for me. Food is important to me. Good food makes me feel happy. My favorite meal is lunch with my family.",
    listeningQuestions: [
      { q: "What does the person like for breakfast?", options: ["Bread, eggs, and fruit", "Rice, beans, and chicken", "Pizza and cake"], answer: "Bread, eggs, and fruit" },
      { q: "What is the person's favorite food on the weekend?", options: ["Salad", "Pizza", "Eggs"], answer: "Pizza" },
      { q: "What does the person not like?", options: ["Very spicy food", "Chocolate cake", "Juice"], answer: "Very spicy food" }
    ],
    speakingPrompt: "Create your favorite meal and talk about your food: breakfast food, lunch food, favorite weekend food, a drink, a food you do not like, and a person you like eating with. Example: For breakfast, I like bread and fruit. For lunch, I eat rice, beans, and chicken. On the weekend, I like pizza."
  },
  { id: "a1-l6", level: "A1", number: 6, title: "Making Weekend Plans", iconName: "Music", objective: "Talk about simple weekend plans, use I want to + verb, and describe your own weekend plan.",
    warmupQuestions: ["Do you like weekends?", "What do you usually do on Saturday?", "What do you usually do on Sunday?", "Do you prefer busy weekends or quiet weekends?"],
    vocabulary: [
      { word: "Weekend", phonetics: "/ˈwiːk.end/", meaning: "Saturday and Sunday", example: "This weekend, I want to relax." },
      { word: "Relax", phonetics: "/rɪˈlæks/", meaning: "To rest and feel calm", example: "I want to relax and eat good food." },
      { word: "Saturday", phonetics: "/ˈsæt̬.ɚ.deɪ/", meaning: "The day after Friday", example: "On Saturday morning, I want to sleep more." },
      { word: "Sunday", phonetics: "/ˈsʌn.deɪ/", meaning: "The day after Saturday", example: "On Sunday, I want to visit my family." },
      { word: "Sleep more", phonetics: "/sliːp mɔːr/", meaning: "To sleep longer than usual", example: "On Saturday, I want to sleep a little more." },
      { word: "Park", phonetics: "/pɑːrk/", meaning: "A green place with trees, grass, and space to walk", example: "After breakfast, I want to go to the park." },
      { word: "Meet a friend", phonetics: "/miːt ə frend/", meaning: "To see and spend time with a friend", example: "In the afternoon, I want to meet my friend." },
      { word: "Visit family", phonetics: "/ˈvɪz.ɪt ˈfæm.əl.i/", meaning: "To go and see people in your family", example: "On Sunday, I want to visit my family." }
    ],
    expressions: [
      { phrase: "This weekend, I want to relax.", meaning: "Say your plan for Saturday and Sunday", example: "This weekend, I want to relax. I do not want to be very busy." },
      { phrase: "On Saturday morning, I want to sleep more.", meaning: "Say your Saturday morning plan", example: "On Saturday morning, I want to sleep more and have a good breakfast." },
      { phrase: "I want to go to the park.", meaning: "Say a place you want to visit", example: "After breakfast, I want to go to the park. I like walking in the park." },
      { phrase: "I want to meet my friend.", meaning: "Say you want to see a friend", example: "In the afternoon, I want to meet my friend. We want to go to a café." },
      { phrase: "On Sunday, I want to visit my family.", meaning: "Say your Sunday plan", example: "On Sunday, I want to visit my family. We usually have lunch together." }
    ],
    listeningScript: "This weekend, I want to relax. On Saturday morning, I want to sleep a little more. Then I want to have a good breakfast. After breakfast, I want to go to the park. I like walking in the park. The air is fresh. The trees are beautiful. In the afternoon, I want to meet my friend. We want to go to a café. We want to drink coffee and talk. On Saturday night, I want to watch a movie at home. On Sunday, I want to visit my family. We usually have lunch together. I like simple weekends. I do not want to be very busy. I want to rest, eat good food, and talk to people I like.",
    listeningQuestions: [
      { q: "What does the person want to do this weekend?", options: ["Work a lot", "Relax", "Travel to another country"], answer: "Relax" },
      { q: "Where does the person want to go after breakfast?", options: ["To the park", "To the supermarket", "To the train station"], answer: "To the park" },
      { q: "Who does the person want to visit on Sunday?", options: ["A teacher", "A friend", "Family"], answer: "Family" }
    ],
    speakingPrompt: "Create your weekend plan and talk about your weekend: Saturday morning, after breakfast, afternoon, Saturday night, Sunday, and a person you want to see. Example: This weekend, I want to relax. On Saturday morning, I want to sleep more. After breakfast, I want to go to the park."
  },
  { id: "a1-l7", level: "A1", number: 7, title: "At the Supermarket", iconName: "ShoppingBag", objective: "Talk about shopping at the supermarket, use food vocabulary, simple quantities, prices, and needs, and create your own shopping list.",
    warmupQuestions: ["Do you like going to the supermarket?", "What do you usually buy at the supermarket?", "Do you use a shopping list?", "What food do you always have at home?"],
    vocabulary: [
      { word: "Supermarket", phonetics: "/ˈsuː.pɚˌmɑːr.kɪt/", meaning: "A place where people buy food and other things", example: "Today, I go to the supermarket." },
      { word: "Shopping list", phonetics: "/ˈʃɑː.pɪŋ lɪst/", meaning: "A list of things you need to buy", example: "I have a shopping list." },
      { word: "Milk", phonetics: "/mɪlk/", meaning: "A white drink that often comes from cows", example: "I need milk, bread, eggs, rice, and apples." },
      { word: "Basket", phonetics: "/ˈbæs.kɪt/", meaning: "A small container used to carry things in a store", example: "First, I get a basket." },
      { word: "Price", phonetics: "/praɪs/", meaning: "How much something costs", example: "I look at the prices." },
      { word: "Cheap", phonetics: "/tʃiːp/", meaning: "Not a lot of money", example: "Some things are cheap." },
      { word: "Expensive", phonetics: "/ɪkˈspen.sɪv/", meaning: "Costs a lot of money", example: "Some things are expensive." },
      { word: "Apples", phonetics: "/ˈæp.əlz/", meaning: "A round fruit. It can be red, green, or yellow", example: "I buy four apples and two bananas." }
    ],
    expressions: [
      { phrase: "I go to the supermarket.", meaning: "Say where you buy food", example: "Today, I go to the supermarket. I have a shopping list." },
      { phrase: "I have a shopping list.", meaning: "Say you have a list of things to buy", example: "I have a shopping list. It helps me save time and money." },
      { phrase: "I need milk, bread, and eggs.", meaning: "Say the things you need to buy", example: "I need milk, bread, eggs, rice, and apples." },
      { phrase: "First, I get a basket.", meaning: "Say the first thing you do in the store", example: "First, I get a basket. Then I go to the fruit section." },
      { phrase: "Some things are cheap.", meaning: "Talk about prices in the supermarket", example: "I look at the prices. Some things are cheap, and some things are expensive." }
    ],
    listeningScript: "Today, I go to the supermarket. I have a shopping list. I need milk, bread, eggs, rice, and apples. First, I get a basket. Then I go to the fruit section. I buy four apples and two bananas. After that, I get bread. The bread smells good. Then I buy eggs and milk. I also need rice. I look at the prices. Some things are cheap. Some things are expensive. I want chocolate, but I do not need it today. I pay for my food. Then I go home. Now my kitchen has food for the week. I like going to the supermarket with a list. It helps me save time and money.",
    listeningQuestions: [
      { q: "What does the person have?", options: ["A shopping list", "A map", "A menu"], answer: "A shopping list" },
      { q: "What fruit does the person buy?", options: ["Four apples and two bananas", "Two apples and four bananas", "Four oranges and two bananas"], answer: "Four apples and two bananas" },
      { q: "What does the person not buy?", options: ["Rice", "Chocolate", "Milk"], answer: "Chocolate" }
    ],
    speakingPrompt: "Create your supermarket trip and talk about it: the store, the things you need, fruit you want to buy, something cheap, something expensive, and something you do not need. Example: Today, I go to the supermarket. I have a shopping list. I need milk, bread, eggs, rice, and apples. I buy four apples."
  },
  { id: "a1-l8", level: "A1", number: 8, title: "Talking About Family and Friends", iconName: "Heart", objective: "Talk about family and friends, describe people with simple adjectives, say what people like doing, and explain why relationships are important.",
    warmupQuestions: ["Do you have a big family or a small family?", "Who do you live with?", "Do you have a best friend?", "What do you like doing with your family or friends?"],
    vocabulary: [
      { word: "Family", phonetics: "/ˈfæm.əl.i/", meaning: "People related to you, like mother, father, brother, or sister", example: "I have a small family." },
      { word: "Mother", phonetics: "/ˈmʌð.ɚ/", meaning: "Your female parent", example: "My mother is kind." },
      { word: "Father", phonetics: "/ˈfɑː.ðɚ/", meaning: "Your male parent", example: "My father is funny." },
      { word: "Brother", phonetics: "/ˈbrʌð.ɚ/", meaning: "A boy or man with the same parents as you", example: "I have one brother. He is very active." },
      { word: "Best friend", phonetics: "/best frend/", meaning: "A very close friend", example: "My best friend is Ana." },
      { word: "Kind", phonetics: "/kaɪnd/", meaning: "Nice and helpful to other people", example: "My mother is kind. She likes cooking and talking." },
      { word: "Friendly", phonetics: "/ˈfrend.li/", meaning: "Nice and easy to talk to", example: "She is friendly and smart." },
      { word: "Thankful", phonetics: "/ˈθæŋk.fəl/", meaning: "Happy because you have something good", example: "I am thankful for my family and friends." }
    ],
    expressions: [
      { phrase: "I have a small family.", meaning: "Say your family is not big", example: "I have a small family. I live with my family in a nice house." },
      { phrase: "My mother is kind.", meaning: "Describe your mother with a simple adjective", example: "My mother is kind. She likes cooking and talking." },
      { phrase: "My father is funny.", meaning: "Describe your father with a simple adjective", example: "My father is funny. He likes watching movies." },
      { phrase: "My best friend is Ana.", meaning: "Say the name of your very close friend", example: "My best friend is Ana. She is friendly and smart." },
      { phrase: "Family is important to me.", meaning: "Say why your family matters to you", example: "Family is important to me. When I am sad, they help me." }
    ],
    listeningScript: "I have a small family. I live with my family in a nice house. My mother is kind. She likes cooking and talking. My father is funny. He likes watching movies. I have one brother. He is very active. He likes sports and music. I also have good friends. My best friend is Ana. She is friendly and smart. We like going to cafés together. We talk about work, family, and life. Family is important to me. When I am happy, they celebrate with me. When I am sad, they help me. I am thankful for my family and friends.",
    listeningQuestions: [
      { q: "What kind of family does the person have?", options: ["A small family", "A big family", "No family"], answer: "A small family" },
      { q: "What does the person's father like?", options: ["Cooking and talking", "Watching movies", "Going to cafés"], answer: "Watching movies" },
      { q: "What is the person's best friend's name?", options: ["Ana", "Maria", "Julia"], answer: "Ana" }
    ],
    speakingPrompt: "Talk about people you love: choose one person in your family and one friend. Say who they are, what they are like, what they like, and what you like doing together. Example: My mother is kind. She likes cooking. My best friend is Ana. She is friendly and smart. We like going to cafés together."
  },
  { id: "a1-l9", level: "A1", number: 9, title: "My Hotel Room", iconName: "Home", objective: "Describe a hotel, its location, and a hotel room, use There is to talk about things in a room, and talk about your own hotel room.",
    warmupQuestions: ["Do you like staying at hotels?", "When do people stay at a hotel?", "What things can you find in a hotel room?", "Do you prefer a big room or a small room?"],
    vocabulary: [
      { word: "Hotel", phonetics: "/hoʊˈtel/", meaning: "A place where people sleep when they travel", example: "Today, I arrive at a hotel." },
      { word: "Room", phonetics: "/ruːm/", meaning: "A space inside a building", example: "I have a room for one night." },
      { word: "City center", phonetics: "/ˈsɪt̬.i ˈsen.t̬ɚ/", meaning: "The central part of a city", example: "The hotel is in the city center." },
      { word: "Second floor", phonetics: "/ˈsek.ənd flɔːr/", meaning: "The floor above the first floor", example: "My room is on the second floor." },
      { word: "Comfortable", phonetics: "/ˈkʌm.fɚ.t̬ə.bəl/", meaning: "Nice and easy to use or stay in", example: "The room is small, but comfortable." },
      { word: "Bed", phonetics: "/bed/", meaning: "A place where people sleep", example: "There is a bed." },
      { word: "Desk", phonetics: "/desk/", meaning: "A table used for writing or working", example: "There is a desk and a chair." },
      { word: "Bathroom", phonetics: "/ˈbæθ.ruːm/", meaning: "A room with a toilet, sink, and shower", example: "There is a bathroom. There is also a window." }
    ],
    expressions: [
      { phrase: "Today, I arrive at a hotel.", meaning: "Say you get to a hotel today", example: "Today, I arrive at a hotel. The hotel is in the city center." },
      { phrase: "The hotel is in the city center.", meaning: "Say where the hotel is", example: "The hotel is in the city center. It is near restaurants and stores." },
      { phrase: "I have a room for one night.", meaning: "Say how long you stay", example: "I have a room for one night. My room is on the second floor." },
      { phrase: "The room is small, but comfortable.", meaning: "Describe your room", example: "The room is small, but comfortable. There is a bed and a desk." },
      { phrase: "There is a bathroom.", meaning: "Use There is to talk about one thing in a room", example: "There is a bathroom. There is also a window." }
    ],
    listeningScript: "Today, I arrive at a hotel. The hotel is in the city center. It is near restaurants, stores, and a park. I have a room for one night. My room is on the second floor. The room is small, but comfortable. There is a bed. There is a desk. There is a chair. There is a bathroom. There is also a window. From the window, I can see the street. I put my bag on the bed. Then I take a shower. After that, I rest for a short time. I like the hotel because it is clean and quiet. Tomorrow morning, I want to have breakfast at the hotel. Then I will visit the city.",
    listeningQuestions: [
      { q: "Where is the hotel?", options: ["In the city center", "Near the beach", "In a small village"], answer: "In the city center" },
      { q: "What floor is the room on?", options: ["The first floor", "The second floor", "The third floor"], answer: "The second floor" },
      { q: "Why does the person like the hotel?", options: ["Because it is big and expensive", "Because it is clean and quiet", "Because it is noisy and busy"], answer: "Because it is clean and quiet" }
    ],
    speakingPrompt: "Imagine you are staying at a hotel. Describe your room: the hotel location, the floor, what the room is like, things in the room, and what you can see from the window. Example: The hotel is in the city center. My room is on the second floor. The room is small, but comfortable. There is a bed. There is a bathroom."
  },
  { id: "a1-l10", level: "A1", number: 10, title: "Going to the Doctor: Simple Problems", iconName: "Heart", objective: "Talk about simple health problems, say how you feel, describe basic symptoms, and understand simple advice from a doctor.",
    warmupQuestions: ["Do you often feel tired?", "What do you do when you have a headache?", "Do you drink water when you feel sick?", "Is going to the doctor easy or difficult for you?"],
    vocabulary: [
      { word: "Doctor", phonetics: "/ˈdɑːk.tɚ/", meaning: "A person who helps sick people", example: "So I go to the doctor." },
      { word: "Sick", phonetics: "/sɪk/", meaning: "Not feeling well", example: "Being sick is not nice." },
      { word: "Headache", phonetics: "/ˈhed.eɪk/", meaning: "Pain in your head", example: "I have a headache." },
      { word: "Tired", phonetics: "/taɪrd/", meaning: "Needing rest or sleep", example: "I feel tired." },
      { word: "Sore throat", phonetics: "/sɔːr θroʊt/", meaning: "Pain in your throat", example: "I have a sore throat." },
      { word: "Rest", phonetics: "/rest/", meaning: "To stop working and relax", example: "The doctor says I need rest." },
      { word: "Medicine", phonetics: "/ˈmed.ɪ.sɪn/", meaning: "Something you take to feel better", example: "I can take medicine if I need it." },
      { word: "Better", phonetics: "/ˈbet̬.ɚ/", meaning: "Feeling good again", example: "After some hours, I feel a little better." }
    ],
    expressions: [
      { phrase: "I do not feel very well.", meaning: "Say you feel sick", example: "Today, I do not feel very well. I have a headache." },
      { phrase: "I have a headache.", meaning: "Use I have for health problems", example: "I have a headache. My throat hurts a little." },
      { phrase: "I feel tired.", meaning: "Say you need rest or sleep", example: "I feel tired. I sit down and rest." },
      { phrase: "I need rest.", meaning: "Say what you need to feel better", example: "The doctor says I need rest. I also need to drink water." },
      { phrase: "I feel a little better.", meaning: "Say you feel good again, a little", example: "After some hours, I feel a little better." }
    ],
    listeningScript: "Today, I do not feel very well. I have a headache. I feel tired. My throat hurts a little. I have a sore throat. I drink water. I sit down and rest. But I still do not feel good. So I go to the doctor. The doctor asks me about my problem. I say I have a headache and a sore throat. The doctor is calm and kind. The doctor says I need rest. I also need to drink water. I can take medicine if I need it. I go home and sleep. After some hours, I feel a little better. Being sick is not nice. But rest, water, and help are important. I want to feel good again soon.",
    listeningQuestions: [
      { q: "What problem does the person have?", options: ["A headache and a sore throat", "A broken arm", "A stomachache"], answer: "A headache and a sore throat" },
      { q: "What does the doctor say the person needs?", options: ["More work", "Rest and water", "A new phone"], answer: "Rest and water" },
      { q: "How does the person feel after some hours?", options: ["A little better", "Very angry", "Very hungry"], answer: "A little better" }
    ],
    speakingPrompt: "Imagine you feel sick. Describe your problem and what you need: how you feel, two problems, what you drink, what you need, and who helps you. Example: I do not feel very well. I have a headache. My throat hurts. I drink water. I need rest. The doctor helps me."
  },
  { id: "a1-friends", level: "A1", number: 11, title: "It's So Hot Today!", iconName: "Sun", objective: "MISSION: It is a very hot day in Brazil and your friend wants to walk in the street at noon. Your task: explain how hot it is, suggest a place with air conditioning, and convince your friend to change the plan. Listen first, then convince — no script.",
    warmupQuestions: ["From memory: say three drinks you like on a hot day.", "Try now: complain about the weather in English. Which word is missing? That is your goal today.", "Is it hot or cold in your city today?", "What do you do when it is very hot?"],
    vocabulary: [
      { word: "Hot", phonetics: "/hɑːt/", meaning: "With high temperature", example: "Today is very hot." },
      { word: "Sunny", phonetics: "/ˈsʌn.i/", meaning: "With a lot of sun", example: "It is sunny and hot." },
      { word: "Shade", phonetics: "/ʃeɪd/", meaning: "A place with no direct sun", example: "Let's sit in the shade." },
      { word: "Fan", phonetics: "/fæn/", meaning: "A machine that moves air", example: "The fan is on." },
      { word: "Air conditioning", phonetics: "/ˈer kənˌdɪʃ.ən.ɪŋ/", meaning: "A machine that makes air cold", example: "The air conditioning is great." },
      { word: "Cold water", phonetics: "/koʊld ˈwɑː.t̬ɚ/", meaning: "Water that is not warm", example: "I need cold water." },
      { word: "Sweat", phonetics: "/swet/", meaning: "Water from your body when hot", example: "I sweat a lot in summer." },
      { word: "Inside", phonetics: "/ɪnˈsaɪd/", meaning: "In a house or building", example: "Let's stay inside." }
    ],
    expressions: [
      { phrase: "I'm melting!", meaning: "Funny way to say you are very, very hot", example: "It's 38 degrees. I'm melting!" },
      { phrase: "Let's stay inside.", meaning: "Suggest not going out", example: "It's too hot. Let's stay inside." },
      { phrase: "Can we turn on the air conditioning?", meaning: "Ask for cold air politely", example: "Can we turn on the air conditioning, please?" },
      { phrase: "Sorry, can you say that again?", meaning: "Ask someone to repeat — keep talking", example: "Sorry, can you say that again? — Sure!" },
      { phrase: "How about a cold juice?", meaning: "Suggest a drink or a new plan", example: "How about a cold juice at the mall?" }
    ],
    listeningScript: "It is Saturday at noon and the sun is very strong. Rafael calls his friend Julia. 'Julia, let's walk in the park today!' Julia laughs. 'Walk? At noon? Rafael, I'm melting! It is 38 degrees!' Rafael says, 'But the park is beautiful.' Julia answers, 'Yes, but there is no shade, and I sweat a lot. How about the mall? It has air conditioning and cold juice.' Rafael thinks. 'Sorry, can you say that again?' Julia repeats slowly: 'The mall. Air conditioning. Cold juice.' Rafael smiles. 'OK, you win. Let's stay inside the mall. But first, I need cold water!' Julia says, 'Perfect. See you there at two. And Rafael — bring a hat!' Now they have a cool plan for a hot day.",
    listeningQuestions: [
      { q: "What does Rafael want to do?", options: ["Walk in the park", "Go to the mall", "Stay home alone"], answer: "Walk in the park" },
      { q: "Why does Julia say no?", options: ["She is tired", "It is too hot", "She is working"], answer: "It is too hot" },
      { q: "What is the new plan?", options: ["The beach", "The park at noon", "The mall with air conditioning"], answer: "The mall with air conditioning" }
    ],
    speakingPrompt: "YOUR MISSION — no script: It is a very hot day and your friend wants to go out at noon. Complain about the heat, suggest a cool place, offer a cold drink, and agree on a new time. Use weather words from today and drink words from Lesson 1. If a word is missing, ask 'How do you say...?' and keep going. Record, listen, record again fixing ONE thing."
  },
  { id: "a1-office", level: "A1", number: 12, title: "My Phone Is Dying!", iconName: "Mic", objective: "MISSION: Your phone battery is at 3% and you need to call a ride home. Your task: ask a stranger for a charger and the Wi-Fi password before your phone dies. Listen first, then solve it — no script.",
    warmupQuestions: ["From memory: say your phone number in English, slowly.", "Try now: ask for help in English. Where do you get stuck?", "How many hours a day do you use your phone?", "What do you do when your battery is low?"],
    vocabulary: [
      { word: "Battery", phonetics: "/ˈbæt̬.ɚ.i/", meaning: "The energy inside your phone", example: "My battery is at 3%." },
      { word: "Charger", phonetics: "/ˈtʃɑːr.dʒɚ/", meaning: "The cable that gives energy to a phone", example: "Do you have a charger?" },
      { word: "Plug", phonetics: "/plʌɡ/", meaning: "The place in the wall for electricity", example: "There is a plug near the table." },
      { word: "Password", phonetics: "/ˈpæs.wɝːd/", meaning: "Secret word to use Wi-Fi", example: "What is the Wi-Fi password?" },
      { word: "Screen", phonetics: "/skriːn/", meaning: "The front of your phone", example: "My screen is black now." },
      { word: "Message", phonetics: "/ˈmes.ɪdʒ/", meaning: "Words you send on the phone", example: "I sent a message to my mom." },
      { word: "Call", phonetics: "/kɑːl/", meaning: "Talk to a person on the phone", example: "I need to call a ride." },
      { word: "Borrow", phonetics: "/ˈbɑːr.oʊ/", meaning: "Use something and give it back", example: "Can I borrow your charger?" }
    ],
    expressions: [
      { phrase: "My phone is dying!", meaning: "Your battery is almost finished", example: "Help! My phone is dying!" },
      { phrase: "Can I charge my phone here?", meaning: "Ask permission to use electricity", example: "Excuse me, can I charge my phone here?" },
      { phrase: "What is the Wi-Fi password?", meaning: "Ask for internet access", example: "What is the Wi-Fi password, please?" },
      { phrase: "How do you say 'tomada' in English?", meaning: "Ask for a missing word instead of stopping", example: "How do you say 'tomada' in English? — Plug." },
      { phrase: "Thank you so much!", meaning: "Thank a person who helped you", example: "Thank you so much! You saved me." }
    ],
    listeningScript: "Camila is at a coffee shop in São Paulo. She needs to call a ride home, but her phone battery is at 3%. 'Oh no, my phone is dying!' She looks at the man at the next table. 'Excuse me, can I borrow your charger, please?' The man smiles. 'Of course. There is a plug near your table.' Camila connects her phone. 'Thank you so much! And what is the Wi-Fi password?' The man says, 'Coffee2026, with a big C.' Camila sends a message to her sister: 'I am coming home.' Then she calls her ride. The driver says, 'I am here in five minutes.' Camila looks at her phone: battery 15%. She smiles at the man. 'You saved me!' He laughs: 'No problem. We all know this problem!'",
    listeningQuestions: [
      { q: "What is Camila's problem?", options: ["No money", "Her phone battery is low", "She lost her bag"], answer: "Her phone battery is low" },
      { q: "What does she borrow?", options: ["A charger", "A phone", "A car"], answer: "A charger" },
      { q: "How does she go home?", options: ["By bus", "She calls a ride", "She walks"], answer: "She calls a ride" }
    ],
    speakingPrompt: "YOUR MISSION — no script: Your phone is at 3% in a coffee shop. Ask a stranger to borrow a charger, ask where the plug is, ask the Wi-Fi password, and thank them. Use polite words from Lesson 1 too. If a word is missing, describe it or ask 'How do you say...?' Record, listen, record again fixing ONE thing."
  },
  { id: "a1-dragons", level: "A1", number: 13, title: "At the Hair Salon", iconName: "Sparkles", objective: "MISSION: You are at the hair salon and you want a new look, but not too different. Your task: explain exactly what you want — hair, nails or beard — and check the price before you start. Listen first, then explain — no script.",
    warmupQuestions: ["From memory: describe your hair today — long, short, color.", "Try now: say what you want at the salon. Which word is missing?", "How often do you go to the salon?", "Do you like your hair long or short?"],
    vocabulary: [
      { word: "Hair salon", phonetics: "/ˈher səˌlɑːn/", meaning: "A place to cut and style hair", example: "The hair salon is near my house." },
      { word: "Haircut", phonetics: "/ˈher.kʌt/", meaning: "Cutting your hair", example: "I need a haircut today." },
      { word: "Just the ends", phonetics: "/dʒʌst ði endz/", meaning: "Cut only a very small part", example: "Just the ends, please." },
      { word: "Blow-dry", phonetics: "/ˈbloʊ.draɪ/", meaning: "Dry and style hair with hot air", example: "I want a blow-dry, please." },
      { word: "Nails", phonetics: "/neɪlz/", meaning: "The hard part at the end of fingers", example: "She paints her nails red." },
      { word: "Beard", phonetics: "/bɪrd/", meaning: "Hair on a man's face", example: "He has a short beard." },
      { word: "Mirror", phonetics: "/ˈmɪr.ɚ/", meaning: "Glass where you see yourself", example: "Look in the mirror. Do you like it?" },
      { word: "Appointment", phonetics: "/əˈpɔɪnt.mənt/", meaning: "A fixed time to do something", example: "I have an appointment at three." }
    ],
    expressions: [
      { phrase: "Just a little, please.", meaning: "Ask for a small change, not big", example: "Just a little, please. Not too short!" },
      { phrase: "I want to keep it long.", meaning: "Say you do not want short hair", example: "I want to keep it long, only the ends." },
      { phrase: "How much is it?", meaning: "Ask the price before you start", example: "How much is a haircut and blow-dry?" },
      { phrase: "Do you mean short on the sides?", meaning: "Check you understand correctly", example: "Do you mean short on the sides? — Yes, exactly." },
      { phrase: "I love it! Thank you.", meaning: "Say you are happy with the result", example: "Wow, I love it! Thank you so much." }
    ],
    listeningScript: "Saturday morning, Fernanda has an appointment at the hair salon. The hairdresser, Paula, smiles. 'Hi, Fernanda! What do you want today?' Fernanda says, 'A haircut, but just the ends, please. I want to keep it long.' Paula asks, 'And a blow-dry too?' Fernanda says, 'Yes, please. And can I do my nails too? Red, please.' Paula laughs. 'Of course. Hair, blow-dry and nails — a complete day!' Fernanda asks, 'How much is it?' Paula says, 'One hundred and twenty reais.' Fernanda says, 'OK, perfect.' One hour later, Fernanda looks in the mirror. Her hair is long and beautiful, her nails are red. 'I love it! Thank you, Paula!' Paula smiles. 'See you next month!'",
    listeningQuestions: [
      { q: "What haircut does Fernanda want?", options: ["Very short", "Just the ends", "A new color"], answer: "Just the ends" },
      { q: "What else does she do?", options: ["Her beard", "Blow-dry and nails", "Nothing"], answer: "Blow-dry and nails" },
      { q: "How much is it?", options: ["50 reais", "120 reais", "200 reais"], answer: "120 reais" }
    ],
    speakingPrompt: "YOUR MISSION — no script: You are at the hair salon. Greet the hairdresser, explain exactly what you want (hair, nails, beard — your choice), say what you do NOT want, ask the price, and react to the mirror at the end. Use color and size words from Lesson 3. Record, listen, record again fixing ONE thing."
  },
  { id: "a1-strange-town", level: "A1", number: 14, title: "The Family WhatsApp Group", iconName: "Mic", objective: "MISSION: Your family group chat has 200 unread messages and Sunday lunch is not organized. Your task: answer in the group, find out who brings what, and help — without becoming the official organizer. Listen first, then answer — no script.",
    warmupQuestions: ["From memory: say three people in your family and one thing each person likes.", "Try now: invite your family to lunch in English. Where do you get stuck?", "Who sends the most messages in your family group?", "What food do you love at Sunday lunch?"],
    vocabulary: [
      { word: "Group chat", phonetics: "/ɡruːp tʃæt/", meaning: "Many people talking in one chat", example: "Our family group chat never stops." },
      { word: "Voice message", phonetics: "/vɔɪs ˈmes.ɪdʒ/", meaning: "An audio message", example: "Mom sent a long voice message." },
      { word: "Sticker", phonetics: "/ˈstɪk.ɚ/", meaning: "A funny picture in a chat", example: "My uncle sends stickers every day." },
      { word: "Unread", phonetics: "/ʌnˈred/", meaning: "Messages you did not read yet", example: "I have 200 unread messages!" },
      { word: "Dessert", phonetics: "/dɪˈzɝːt/", meaning: "Sweet food after lunch", example: "Who is bringing dessert?" },
      { word: "Barbecue", phonetics: "/ˈbɑːr.bə.kjuː/", meaning: "Meat cooked on fire with friends", example: "Sunday barbecue at Mom's house." },
      { word: "Bring", phonetics: "/brɪŋ/", meaning: "Take something with you", example: "I can bring the salad." },
      { word: "Sunday lunch", phonetics: "/ˈsʌn.deɪ lʌntʃ/", meaning: "Big family lunch on Sunday", example: "Sunday lunch is at Mom's house." }
    ],
    expressions: [
      { phrase: "Mom sent a long audio again!", meaning: "Funny complaint every Brazilian knows", example: "Mom sent a long audio again — five minutes!" },
      { phrase: "Who is bringing dessert?", meaning: "Organize who brings each food", example: "I bring the salad. Who is bringing dessert?" },
      { phrase: "Count me in!", meaning: "Say you are coming", example: "Sunday lunch? Count me in!" },
      { phrase: "Sorry, I can't this Sunday.", meaning: "Say no politely", example: "Sorry, I can't this Sunday. Next week?" },
      { phrase: "Let's decide, people!", meaning: "Ask the group to choose", example: "Barbecue or pasta? Let's decide, people!" }
    ],
    listeningScript: "It is Friday night. Lucas opens his phone: 200 unread messages in the family group chat. His mom sent a long voice message — five minutes! His uncle sent ten stickers. His sister asks, 'Sunday lunch at Mom's house. Who is bringing dessert?' Lucas writes, 'Count me in! I can bring the salad.' His cousin says, 'I bring the barbecue meat.' His sister says, 'Perfect. I make the dessert — chocolate cake!' Mom sends another audio: 'And who is bringing juice?' Lucas laughs and writes, 'Mom, please, short messages! I bring the juice too.' His uncle sends a sticker of a dancing chicken. Everybody laughs. Sunday lunch is organized — and Lucas is not the official organizer. Almost.",
    listeningQuestions: [
      { q: "How many unread messages does Lucas have?", options: ["20", "200", "2,000"], answer: "200" },
      { q: "What does Lucas bring?", options: ["Dessert", "Salad and juice", "Meat"], answer: "Salad and juice" },
      { q: "Who makes the dessert?", options: ["Mom", "His uncle", "His sister"], answer: "His sister" }
    ],
    speakingPrompt: "YOUR MISSION — no script: Your family group is planning Sunday lunch. React to the long audio, say you are coming, offer to bring one food, ask who brings dessert, and help the group decide. Use family words from Lesson 8 and food words from Lesson 5. Record, listen, record again fixing ONE thing."
  },
  { id: "a1-chef", level: "A1", number: 15, title: "My Dog Is the Boss", iconName: "Heart", objective: "MISSION: You travel this weekend and your pet rules the house. Your task: convince a friend to take care of your dog or cat and explain the pet's funny rules. Listen first, then convince — no script.",
    warmupQuestions: ["From memory: describe an animal you like — color, size, personality.", "Try now: give two instructions for your pet. Which word is missing?", "Do you have a dog or a cat? What is its name?", "Where does your pet sleep?"],
    vocabulary: [
      { word: "Dog", phonetics: "/dɔːɡ/", meaning: "A friendly animal, man's best friend", example: "My dog is the boss of the house." },
      { word: "Cat", phonetics: "/kæt/", meaning: "A small animal that sleeps a lot", example: "The cat sleeps on the sofa." },
      { word: "Walk", phonetics: "/wɑːk/", meaning: "Go out with your dog", example: "I walk my dog every morning." },
      { word: "Sofa", phonetics: "/ˈsoʊ.fə/", meaning: "A comfortable seat for two or three people", example: "He sleeps on the sofa." },
      { word: "Shoe", phonetics: "/ʃuː/", meaning: "You wear it on your foot", example: "My dog loves my shoes!" },
      { word: "Food", phonetics: "/fuːd/", meaning: "What people and animals eat", example: "His food is in the kitchen." },
      { word: "Vet", phonetics: "/vet/", meaning: "A doctor for animals", example: "The vet is near my house." },
      { word: "Boss", phonetics: "/bɔːs/", meaning: "The person — or dog — in control", example: "In my house, the dog is the boss." }
    ],
    expressions: [
      { phrase: "He sleeps on my bed.", meaning: "Funny truth about many pets", example: "He sleeps on my bed. I sleep on the corner!" },
      { phrase: "Please, don't give him chocolate.", meaning: "An important rule for dogs", example: "Please, don't give him chocolate. It's dangerous." },
      { phrase: "Can you take care of him?", meaning: "Ask a friend for help with your pet", example: "Can you take care of him this weekend?" },
      { phrase: "He loves people.", meaning: "Describe your pet's personality", example: "He loves people and other dogs." },
      { phrase: "I'll bring his food.", meaning: "Offer to prepare everything", example: "I'll bring his food and his favorite toy." }
    ],
    listeningScript: "Beatriz travels this weekend, so she calls her friend Thiago. 'Thiago, can you take care of my dog, Bento, this weekend?' Thiago asks, 'Is he calm?' Beatriz laughs. 'Calm? Bento is the boss of my house! He sleeps on my bed, he sits on the sofa, and he loves my shoes.' Thiago says, 'Oh no, my shoes!' Beatriz explains the rules: 'Walk with him in the morning, please. His food is in the kitchen, two times a day. And please, don't give him chocolate — it's dangerous for dogs.' Thiago asks, 'Does he like people?' Beatriz says, 'He loves people! He is funny and friendly.' Thiago smiles. 'OK, count me in. But Bento sleeps on YOUR bed, not mine!'",
    listeningQuestions: [
      { q: "Who is Bento?", options: ["Beatriz's brother", "Beatriz's dog", "Thiago's cat"], answer: "Beatriz's dog" },
      { q: "What is an important rule?", options: ["No chocolate", "No walks", "No sofa"], answer: "No chocolate" },
      { q: "Where does Bento sleep?", options: ["In the kitchen", "On Beatriz's bed", "Outside"], answer: "On Beatriz's bed" }
    ],
    speakingPrompt: "YOUR MISSION — no script: You travel this weekend. Convince a friend to take care of your pet: describe its personality, explain three funny rules, say what food to give and what NOT to give. Use family/home words from Lessons 8 and 9. Record, listen, record again fixing ONE thing."
  },
  { id: "a1-hero", level: "A1", number: 16, title: "My Motorcycle Won't Start", iconName: "Globe", objective: "MISSION: Your motorcycle or car won't start and you are late for work. Your task: call your boss or a friend, explain the problem, say sorry, and ask for help or a ride. Listen first, then call — no script.",
    warmupQuestions: ["From memory: say how you go to work or school every day.", "Try now: explain a problem with your car or motorcycle. Where do you get stuck?", "What time do you leave home in the morning?", "Is traffic bad in your city?"],
    vocabulary: [
      { word: "Motorcycle", phonetics: "/ˈmoʊ.t̬ɚˌsaɪ.kəl/", meaning: "A vehicle with two wheels", example: "My motorcycle won't start." },
      { word: "Traffic", phonetics: "/ˈtræf.ɪk/", meaning: "Many cars in the street", example: "Traffic is terrible today." },
      { word: "Late", phonetics: "/leɪt/", meaning: "After the correct time", example: "Sorry, I am late today." },
      { word: "Ride", phonetics: "/raɪd/", meaning: "A trip in a car or motorcycle with someone", example: "Can you give me a ride?" },
      { word: "Key", phonetics: "/kiː/", meaning: "The small metal thing to start a vehicle", example: "Where is my key?" },
      { word: "Mechanic", phonetics: "/məˈkæn.ɪk/", meaning: "A person who fixes cars and motorcycles", example: "I need a mechanic." },
      { word: "Stuck", phonetics: "/stʌk/", meaning: "Cannot move", example: "I'm stuck in traffic." },
      { word: "Help", phonetics: "/help/", meaning: "Do something for a person with a problem", example: "Can you help me, please?" }
    ],
    expressions: [
      { phrase: "It won't start!", meaning: "Your vehicle does not turn on", example: "I turn the key and... it won't start!" },
      { phrase: "I'm stuck in traffic.", meaning: "You cannot move because of many cars", example: "Sorry, I'm stuck in traffic." },
      { phrase: "Can you give me a ride?", meaning: "Ask someone to take you", example: "Can you give me a ride to work?" },
      { phrase: "I'll be there in 30 minutes.", meaning: "Say your new arrival time", example: "I'll be there in 30 minutes, I promise." },
      { phrase: "Sorry for the delay.", meaning: "Apologize politely for being late", example: "Sorry for the delay. Thank you for understanding." }
    ],
    listeningScript: "Monday, seven in the morning. Diego puts the key in his motorcycle and turns it. Nothing. He tries again. Nothing! 'Oh no, it won't start!' Diego calls his boss. 'Good morning, Mr. Almeida. Sorry for the delay — my motorcycle won't start. I need a mechanic.' His boss asks, 'Can you come by bus?' Diego says, 'The bus is slow and traffic is terrible. But my neighbor can give me a ride. I'll be there in 30 minutes.' His boss says, 'OK, Diego. Drive carefully.' Diego calls his neighbor. 'Paulo, can you give me a ride to work, please? My motorcycle is dead.' Paulo laughs. 'Of course. But tomorrow, you buy the coffee!' Diego smiles. Problem solved.",
    listeningQuestions: [
      { q: "What is Diego's problem?", options: ["Traffic only", "His motorcycle won't start", "He lost his key"], answer: "His motorcycle won't start" },
      { q: "Who does Diego call first?", options: ["His neighbor", "His boss", "A mechanic"], answer: "His boss" },
      { q: "How does Diego go to work?", options: ["By bus", "His neighbor gives him a ride", "On foot"], answer: "His neighbor gives him a ride" }
    ],
    speakingPrompt: "YOUR MISSION — no script: Your motorcycle or car won't start and you are late. Call your boss: say sorry, explain the problem, say your new plan and arrival time. Then ask a friend for a ride. Use routine and time words from Lesson 2. Record, listen, record again fixing ONE thing."
  },
  { id: "a1-numbers", level: "A1", number: 17, title: "At the Street Market", iconName: "ShoppingBag", objective: "MISSION: You are at a Brazilian street market with little money and a big list. Your task: taste the fruit, ask prices, bargain politely, and buy good food for Sunday lunch. Listen first, then bargain — no script.",
    warmupQuestions: ["From memory: say five foods from your supermarket list.", "Try now: ask the price of bananas. Where do you get stuck?", "Do you go to the street market in your city?", "What is your favorite fruit?"],
    vocabulary: [
      { word: "Street market", phonetics: "/striːt ˈmɑːr.kɪt/", meaning: "An open-air market, the Brazilian feira", example: "The street market is on Saturday." },
      { word: "Fresh", phonetics: "/freʃ/", meaning: "New and good quality", example: "These oranges are fresh." },
      { word: "Sweet", phonetics: "/swiːt/", meaning: "With a sugar taste", example: "This mango is very sweet." },
      { word: "Kilo", phonetics: "/ˈkiː.loʊ/", meaning: "1,000 grams", example: "One kilo of bananas, please." },
      { word: "Cheap", phonetics: "/tʃiːp/", meaning: "With a low price", example: "Tomatoes are cheap today." },
      { word: "Expensive", phonetics: "/ɪkˈspen.sɪv/", meaning: "With a high price", example: "That's too expensive." },
      { word: "Taste", phonetics: "/teɪst/", meaning: "Try a small piece of food", example: "Can I taste it?" },
      { word: "Bag", phonetics: "/bæɡ/", meaning: "You carry your shopping in it", example: "My bag is very heavy!" }
    ],
    expressions: [
      { phrase: "Can I taste it?", meaning: "Ask to try before you buy", example: "Can I taste it? — Of course, try this mango." },
      { phrase: "How much is a kilo?", meaning: "Ask the price by weight", example: "How much is a kilo of tomatoes?" },
      { phrase: "That's too expensive. A little less?", meaning: "Bargain politely, Brazilian style", example: "That's too expensive. A little less, please?" },
      { phrase: "I'll take two kilos.", meaning: "Decide and buy", example: "Perfect. I'll take two kilos." },
      { phrase: "Do you take Pix?", meaning: "Ask about payment", example: "Do you take Pix or only cash?" }
    ],
    listeningScript: "Saturday morning, Dona Marta goes to the street market with her bag and her list. She stops at Seu Jorge's fruit stand. 'Good morning! These mangoes look beautiful. Can I taste it?' Seu Jorge cuts a piece. 'Of course! Try it. Very sweet today.' Marta tastes it. 'Wow, delicious! How much is a kilo?' Seu Jorge says, 'Twelve reais.' Marta smiles. 'That's too expensive. A little less? I buy two kilos.' Seu Jorge laughs. 'For you, Dona Marta, ten reais a kilo.' Marta says, 'Perfect! I'll take two kilos of mangoes and one kilo of bananas. Do you take Pix?' Seu Jorge shows the QR code. 'Of course!' Marta walks home with a heavy bag and a happy face.",
    listeningQuestions: [
      { q: "What does Marta taste?", options: ["Banana", "Mango", "Orange"], answer: "Mango" },
      { q: "How much does she pay per kilo of mangoes?", options: ["12 reais", "10 reais", "20 reais"], answer: "10 reais" },
      { q: "How does she pay?", options: ["Cash", "Card", "Pix"], answer: "Pix" }
    ],
    speakingPrompt: "YOUR MISSION — no script: You are at the street market. Greet the seller, ask to taste a fruit, ask the price per kilo, bargain politely, buy two things, and ask about Pix. Use food and price words from Lessons 5 and 7. Record, listen, record again fixing ONE thing."
  },
  { id: "a1-feelings", level: "A1", number: 18, title: "Game Day at Home", iconName: "Trophy", objective: "MISSION: Tonight is game day and your friends come to your house. Your task: organize who comes, who brings what, and survive a friend who supports the other team. Listen first, then organize — no script.",
    warmupQuestions: ["From memory: say your weekend plan in two sentences.", "Try now: invite a friend to your house. Which word is missing?", "What is your favorite team?", "What snacks do you like during a game?"],
    vocabulary: [
      { word: "Game", phonetics: "/ɡeɪm/", meaning: "A sports match", example: "The game is at nine tonight." },
      { word: "Team", phonetics: "/tiːm/", meaning: "A group of players", example: "My team is winning!" },
      { word: "Goal", phonetics: "/ɡoʊl/", meaning: "A point in soccer", example: "Goal! What a beautiful goal!" },
      { word: "Win", phonetics: "/wɪn/", meaning: "Be the champion of a game", example: "I hope we win today." },
      { word: "Lose", phonetics: "/luːz/", meaning: "Not win a game", example: "We lose, but we laugh together." },
      { word: "Popcorn", phonetics: "/ˈpɑːp.kɔːrn/", meaning: "A light snack for games and movies", example: "I make popcorn for my friends." },
      { word: "Sofa", phonetics: "/ˈsoʊ.fə/", meaning: "A comfortable seat", example: "Everybody on the sofa!" },
      { word: "Shirt", phonetics: "/ʃɝːt/", meaning: "Clothes for your upper body", example: "He wears the team shirt." }
    ],
    expressions: [
      { phrase: "My team is winning!", meaning: "Celebrate during the game", example: "Goal! My team is winning!" },
      { phrase: "Who is bringing the popcorn?", meaning: "Organize snacks with friends", example: "I bring drinks. Who is bringing the popcorn?" },
      { phrase: "Come to my house tonight!", meaning: "Invite friends over", example: "Game day! Come to my house tonight!" },
      { phrase: "Don't be sad, it's just a game.", meaning: "Comfort a friend from the other team", example: "Don't be sad, it's just a game. Eat popcorn!" },
      { phrase: "What a game!", meaning: "React to an exciting match", example: "Three goals! What a game!" }
    ],
    listeningScript: "Wednesday night is game day at Felipe's house. He sends a message to his friends: 'Game day! Come to my house tonight at nine. I make popcorn. Who is bringing drinks?' Ana answers, 'I bring juice and soda.' Bruno says, 'I bring pizza!' But there is a problem: Bruno supports the other team. Felipe laughs. 'Bruno, you sit on the small chair, far from the sofa!' At nine, the game starts. Ten minutes later — 'Goal! My team is winning!' Felipe jumps. Bruno is sad. Ana says, 'Don't be sad, Bruno, it's just a game. Eat popcorn.' In the end, Felipe's team wins 2 to 1. Bruno eats all the popcorn and says, 'Next game, at my house. And my team wins!' Everybody laughs. What a game!",
    listeningQuestions: [
      { q: "Where is game day?", options: ["At Bruno's house", "At Felipe's house", "At a stadium"], answer: "At Felipe's house" },
      { q: "Who supports the other team?", options: ["Ana", "Felipe", "Bruno"], answer: "Bruno" },
      { q: "What is the final score?", options: ["2 to 1", "0 to 0", "3 to 3"], answer: "2 to 1" }
    ],
    speakingPrompt: "YOUR MISSION — no script: Tonight is game day at your house. Invite your friends, organize who brings snacks and drinks, react to a goal, and comfort the friend from the other team. Use weekend-plan words from Lesson 6. Record, listen, record again fixing ONE thing."
  },
  { id: "a1-galaxy", level: "A1", number: 19, title: "The Delivery Is Here!", iconName: "Home", objective: "MISSION: Your food delivery arrives, but one item is missing. Your task: guide the delivery driver to your house and solve the problem politely. Listen first, then solve it — no script.",
    warmupQuestions: ["From memory: say your address in English, slowly.", "Try now: explain where your house is. Where do you get stuck?", "How often do you order delivery?", "What is your favorite delivery food?"],
    vocabulary: [
      { word: "Delivery", phonetics: "/dɪˈlɪv.ɚ.i/", meaning: "Food or products that come to your house", example: "The delivery is here!" },
      { word: "Address", phonetics: "/əˈdres/", meaning: "Where your house is", example: "My address is 200 Flowers Street." },
      { word: "Gate", phonetics: "/ɡeɪt/", meaning: "The door at the front of a building", example: "I'm at the gate." },
      { word: "Apartment", phonetics: "/əˈpɑːrt.mənt/", meaning: "A home inside a building", example: "I live in apartment 302." },
      { word: "Missing", phonetics: "/ˈmɪs.ɪŋ/", meaning: "Not there, absent", example: "One item is missing." },
      { word: "Order", phonetics: "/ˈɔːr.dɚ/", meaning: "The food you asked for", example: "My order is a pizza and juice." },
      { word: "Driver", phonetics: "/ˈdraɪ.vɚ/", meaning: "The person who brings your delivery", example: "The driver is very kind." },
      { word: "Downstairs", phonetics: "/ˌdaʊnˈsterz/", meaning: "On the floor below", example: "I'm coming downstairs." }
    ],
    expressions: [
      { phrase: "I'm coming down.", meaning: "Tell the driver you are on your way", example: "I'm coming down, one minute!" },
      { phrase: "It's the blue house, number 200.", meaning: "Guide the driver to your house", example: "It's the blue house, number 200, near the bakery." },
      { phrase: "One item is missing.", meaning: "Explain a problem with your order", example: "Excuse me, one item is missing — the juice." },
      { phrase: "Can you check, please?", meaning: "Ask politely to verify", example: "Can you check my order, please?" },
      { phrase: "No problem, thank you!", meaning: "Close the conversation kindly", example: "No problem, thank you! Have a good night." }
    ],
    listeningScript: "Friday night, Larissa orders a pizza and orange juice. Thirty minutes later, her phone rings. 'Hello, this is the delivery driver. I'm at the gate.' Larissa says, 'I'm coming down, one minute!' At the gate, she takes the pizza box. But wait — where is the juice? Larissa says, 'Excuse me, one item is missing. My order is a pizza and orange juice.' The driver checks his bag. 'Oh, sorry! The juice is here, in the other bag.' He gives her the juice. Larissa smiles. 'No problem, thank you! Have a good night.' The driver says, 'Enjoy your pizza!' Larissa goes upstairs, opens the box, and the pizza is hot and perfect. Friday night saved.",
    listeningQuestions: [
      { q: "What does Larissa order?", options: ["Pizza and juice", "Burger and soda", "Sushi"], answer: "Pizza and juice" },
      { q: "What is missing?", options: ["The pizza", "The juice", "The money"], answer: "The juice" },
      { q: "Where is the juice?", options: ["At the restaurant", "In the driver's other bag", "In her apartment"], answer: "In the driver's other bag" }
    ],
    speakingPrompt: "YOUR MISSION — no script: Your delivery arrives. Answer the driver, guide him to your house (color, number, near what), check your order, explain one missing item politely, and thank him. Use direction words from Lesson 4 and food words from Lesson 5. Record, listen, record again fixing ONE thing."
  },
  { id: "a1-magic", level: "A1", number: 20, title: "Surprise! A Birthday Party", iconName: "Award", objective: "FINAL MISSION: It is your best friend's birthday and you organize a surprise party. Your task: plan everything with your friends in secret — cake, time, place — and use everything you learned in A1. Listen first, then plan — no script.",
    warmupQuestions: ["From memory: say three things you learned in A1 that you use in real life.", "Try now: invite friends to a party. Which word is missing?", "When is your birthday?", "What is the best birthday party you remember?"],
    vocabulary: [
      { word: "Birthday", phonetics: "/ˈbɝːθ.deɪ/", meaning: "The day you were born, every year", example: "Today is her birthday!" },
      { word: "Cake", phonetics: "/keɪk/", meaning: "A sweet food for parties", example: "The chocolate cake is beautiful." },
      { word: "Balloons", phonetics: "/bəˈluːnz/", meaning: "Colorful party decorations with air", example: "We have blue and yellow balloons." },
      { word: "Surprise", phonetics: "/sɚˈpraɪz/", meaning: "Something secret and happy", example: "It's a surprise party!" },
      { word: "Candles", phonetics: "/ˈkæn.dəlz/", meaning: "Small sticks with fire on a cake", example: "Blow the candles and make a wish!" },
      { word: "Secret", phonetics: "/ˈsiː.krət/", meaning: "Something nobody can tell", example: "Don't tell her — it's a secret!" },
      { word: "Lights", phonetics: "/laɪts/", meaning: "The lamps in a room", example: "Turn off the lights!" },
      { word: "Wish", phonetics: "/wɪʃ/", meaning: "Something you want in your heart", example: "Make a wish and blow!" }
    ],
    expressions: [
      { phrase: "Don't tell her!", meaning: "Keep the surprise secret", example: "Don't tell her! It's a surprise." },
      { phrase: "Turn off the lights!", meaning: "Prepare the surprise moment", example: "She's coming! Turn off the lights!" },
      { phrase: "Surprise! Happy birthday!", meaning: "The big moment", example: "Surprise! Happy birthday, Marina!" },
      { phrase: "Who is bringing the cake?", meaning: "Organize the party tasks", example: "I bring balloons. Who is bringing the cake?" },
      { phrase: "Make a wish!", meaning: "Say it before blowing candles", example: "Make a wish and blow the candles!" }
    ],
    listeningScript: "Today is Marina's birthday, and her friends plan a surprise party at Ana's house. Ana writes in the group chat: 'Don't tell her! It's a secret. Who is bringing the cake?' Lucas answers, 'I bring the chocolate cake.' Julia says, 'I bring balloons and juice.' Ana says, 'Perfect. Everybody at my house at seven. Marina comes at eight.' At seven thirty, the house is ready: cake on the table, balloons everywhere, music low. At eight, they hear Marina at the door. Ana whispers, 'Turn off the lights! Quiet!' Marina opens the door. The lights go on. 'Surprise! Happy birthday, Marina!' Marina cries happy tears. Ana says, 'Make a wish and blow the candles!' Marina closes her eyes, makes a wish, and blows. Best birthday ever.",
    listeningQuestions: [
      { q: "Whose birthday is it?", options: ["Ana's", "Marina's", "Julia's"], answer: "Marina's" },
      { q: "Who brings the cake?", options: ["Lucas", "Julia", "Ana"], answer: "Lucas" },
      { q: "What time does Marina arrive?", options: ["Seven", "Seven thirty", "Eight"], answer: "Eight" }
    ],
    speakingPrompt: "FINAL MISSION — no script: Plan a surprise birthday party with your friends. Decide the place and time, organize who brings cake, balloons and drinks, keep the secret, and do the big 'Surprise!' moment. Use words from the whole A1: family, food, plans, feelings. This is your A1 celebration — speak with confidence! Record, listen, record again fixing ONE thing."
  },
  // A2 (10 Lessons),
  { id: "a2-l1", level: "A2", number: 11, title: "Talking About Past Weekends", iconName: "Coffee", objective: "Use past tense naturally to share stories about your weekend.",
    warmupQuestions: ["What was the best part of your last weekend?", "Did you go anywhere special or stay home?"],
    vocabulary: [
      { word: "Catch up with", phonetics: "/kætʃ ʌp wɪð/", meaning: "Talk to someone you haven't seen in a while", example: "I caught up with an old college friend over lunch." },
      { word: "Worth it", phonetics: "/wɜːrθ ɪt/", meaning: "Good enough to justify the time or money", example: "The movie was long, but totally worth it." },
      { word: "Exhausted", phonetics: "/ɪɡˈzɔː.stɪd/", meaning: "Extremely tired", example: "After hiking all day, I was exhausted." }
    ],
    expressions: [
      { phrase: "It turned out great!", meaning: "The final result was very good", example: "It rained at first, but the trip turned out great!" },
      { phrase: "Nothing much, just...", meaning: "Casual reply when you had a quiet weekend", example: "What did you do? — Nothing much, just relaxed at home." }
    ],
    listeningScript: "Last Saturday I caught up with my best friend at a new sushi restaurant. The food was amazing and totally worth it!",
    listeningQuestions: [
      { q: "Who did the speaker meet on Saturday?", options: ["Their boss", "Their best friend", "Their neighbor"], answer: "Their best friend" },
      { q: "What kind of restaurant did they visit?", options: ["Italian", "Sushi", "Mexican"], answer: "Sushi" }
    ],
    speakingPrompt: "Tell a 30-second story about what you did last weekend using past tense verbs (went, saw, ate, met)."
  },
  { id: "a2-l2", level: "A2", number: 12, title: "Airport & Flight Experiences", iconName: "Plane", objective: "Handle boarding passes, delays, and customs confidently.",
    warmupQuestions: ["Do you prefer a window seat or an aisle seat on planes?", "Have you ever had a delayed flight?"],
    vocabulary: [
      { word: "Boarding pass", phonetics: "/ˈbɔːr.dɪŋ pæs/", meaning: "Ticket needed to get onto the airplane", example: "Keep your boarding pass and passport ready." },
      { word: "Carry-on luggage", phonetics: "/ˈkær.i.ɒn/", meaning: "Small bag you bring inside the cabin", example: "I always travel with only carry-on luggage." },
      { word: "Delayed", phonetics: "/dɪˈleɪd/", meaning: "Happening later than scheduled", example: "Our flight was delayed by forty minutes due to fog." }
    ],
    expressions: [
      { phrase: "What gate does the flight leave from?", meaning: "Ask where to board the plane", example: "Excuse me, what gate does Flight 402 leave from?" },
      { phrase: "Have a safe flight!", meaning: "Polite wish before someone travels", example: "Text me when you land—have a safe flight!" }
    ],
    listeningScript: "Attention passengers: Flight 215 to Miami has been delayed by thirty minutes and will now board at Gate B12.",
    listeningQuestions: [
      { q: "Where is Flight 215 going?", options: ["Orlando", "Miami", "Dallas"], answer: "Miami" },
      { q: "Which gate will the flight board at?", options: ["Gate A4", "Gate B12", "Gate C8"], answer: "Gate B12" }
    ],
    speakingPrompt: "Describe your dream vacation destination and how you would travel there from your city."
  },
  { id: "a2-l3", level: "A2", number: 13, title: "Making Plans & Invitations", iconName: "Music", objective: "Invite friends, accept enthusiastically, or decline politely.",
    warmupQuestions: ["How do you usually invite friends out—text message or voice note?", "What is a fun activity to do with friends in your city?"],
    vocabulary: [
      { word: "Rain check", phonetics: "/reɪn tʃek/", meaning: "Politely reschedule an invitation for later", example: "I'm busy tonight, can I take a rain check?" },
      { word: "Count me in!", phonetics: "/kaʊnt miː ɪn/", meaning: "Include me; I definitely want to join", example: "Beach volleyball on Sunday? Count me in!" },
      { word: "Available", phonetics: "/əˈveɪ.lə.bəl/", meaning: "Free and not busy", example: "Are you available this Friday evening?" }
    ],
    expressions: [
      { phrase: "Are you up for...?", meaning: "Do you feel like doing...?", example: "Are you up for grabbing tacos after class?" },
      { phrase: "Let's play it by ear.", meaning: "Decide later depending on how things go", example: "We don't need a strict schedule—let's play it by ear." }
    ],
    listeningScript: "Hey! Are you up for going to the outdoor concert on Friday night? — Sounds awesome, count me in! What time should we meet?",
    listeningQuestions: [
      { q: "What event are they talking about?", options: ["A soccer match", "An outdoor concert", "A birthday dinner"], answer: "An outdoor concert" },
      { q: "Does the second speaker accept the invitation?", options: ["Yes ('Count me in!')", "No, they are busy", "Maybe later"], answer: "Yes ('Count me in!')" }
    ],
    speakingPrompt: "Leave a voice message inviting Teacher Bruno to an activity this weekend, suggesting the day, time, and place."
  },
  { id: "a2-l4", level: "A2", number: 14, title: "Describing Your Home & Neighborhood", iconName: "Home", objective: "Compare apartments, houses, and city neighborhoods.",
    warmupQuestions: ["Do you live in a house or an apartment?", "What do you love most about your neighborhood?"],
    vocabulary: [
      { word: "Spacious", phonetics: "/ˈspeɪ.ʃəs/", meaning: "Having plenty of room and space", example: "The living room is bright and spacious." },
      { word: "Convenient", phonetics: "/kənˈviː.ni.ənt/", meaning: "Easy to reach and saves time", example: "Living near a supermarket is super convenient." },
      { word: "Cozy", phonetics: "/ˈkoʊ.zi/", meaning: "Small, warm, and comfortable", example: "My bedroom is small, but very cozy." }
    ],
    expressions: [
      { phrase: "Within walking distance", meaning: "Close enough to walk easily", example: "There are three cafés within walking distance." },
      { phrase: "Move in / Move out", meaning: "Start living in / leave a home", example: "We moved into our new apartment last month." }
    ],
    listeningScript: "I love my new apartment because it's cozy, quiet, and within walking distance of a great park and two bakeries.",
    listeningQuestions: [
      { q: "How does the speaker describe their apartment?", options: ["Huge and noisy", "Cozy and quiet", "Old and dark"], answer: "Cozy and quiet" },
      { q: "What is within walking distance?", options: ["A park and two bakeries", "An airport", "A stadium"], answer: "A park and two bakeries" }
    ],
    speakingPrompt: "Give a virtual audio tour of your home or favorite room, and explain what is nearby in your neighborhood."
  },
  { id: "a2-l5", level: "A2", number: 15, title: "Food, Cooking & Favorite Recipes", iconName: "Utensils", objective: "Explain ingredients, flavors, and how to cook a dish.",
    warmupQuestions: ["Can you cook well, or do you prefer ordering food?", "What is your signature dish?"],
    vocabulary: [
      { word: "Ingredients", phonetics: "/ɪnˈɡriː.di.ənts/", meaning: "The foods used to make a recipe", example: "Fresh ingredients make any dish taste better." },
      { word: "Savory", phonetics: "/ˈseɪ.vər.i/", meaning: "Salty or flavorful rather than sweet", example: "I always choose savory snacks over dessert." },
      { word: "Leftovers", phonetics: "/ˈleftˌoʊ.vərz/", meaning: "Food remaining after a meal", example: "We had pizza leftovers for lunch today." }
    ],
    expressions: [
      { phrase: "My mouth is watering!", meaning: "The food smells or looks delicious", example: "Smell that garlic bread—my mouth is watering!" },
      { phrase: "From scratch", meaning: "Made completely from raw ingredients", example: "My grandmother makes pasta sauce from scratch." }
    ],
    listeningScript: "On Sundays, I love making homemade lasagna from scratch. It takes two hours, and we always have delicious leftovers for Monday!",
    listeningQuestions: [
      { q: "What dish does the speaker make on Sundays?", options: ["Chicken soup", "Homemade lasagna", "Chocolate cake"], answer: "Homemade lasagna" },
      { q: "How long does it take to make?", options: ["30 minutes", "One hour", "Two hours"], answer: "Two hours" }
    ],
    speakingPrompt: "Describe your favorite meal and explain the main ingredients or how it tastes."
  },
  { id: "a2-l6", level: "A2", number: 16, title: "Jobs, Skills & Daily Work", iconName: "Briefcase", objective: "Talk about your work responsibilities, studies, and skills.",
    warmupQuestions: ["What is the best part of your job or studies?", "Do you prefer working from home or in an office?"],
    vocabulary: [
      { word: "Deadline", phonetics: "/ˈded.laɪn/", meaning: "The latest time a task must be finished", example: "We have a big project deadline on Friday." },
      { word: "Coworker / Colleague", phonetics: "/ˈkoʊˌwɜːr.kər/", meaning: "Someone you work with", example: "My coworkers are really helpful and friendly." },
      { word: "In charge of", phonetics: "/ɪn tʃɑːrdʒ ɒv/", meaning: "Responsible for managing something", example: "She is in charge of customer support." }
    ],
    expressions: [
      { phrase: "Work remotely", meaning: "Work from home using a computer", example: "I work remotely three days a week." },
      { phrase: "Team player", meaning: "Someone who cooperates well with others", example: "Companies always look for a reliable team player." }
    ],
    listeningScript: "I work as a marketing coordinator. I work remotely twice a week, and I'm in charge of our social media campaigns.",
    listeningQuestions: [
      { q: "How often does the speaker work remotely?", options: ["Every day", "Twice a week", "Never"], answer: "Twice a week" },
      { q: "What is the speaker in charge of?", options: ["Accounting", "Social media campaigns", "IT support"], answer: "Social media campaigns" }
    ],
    speakingPrompt: "Describe what you do at work or school, including one responsibility you enjoy."
  },
  { id: "a2-l7", level: "A2", number: 17, title: "Movies, Series & Books", iconName: "Music", objective: "Recommend a movie or series and describe its plot.",
    warmupQuestions: ["What kind of movies do you enjoy most (comedy, thriller, sci-fi)?", "What is the last great show you watched?"],
    vocabulary: [
      { word: "Plot", phonetics: "/plɒt/", meaning: "The main story of a book or movie", example: "The plot was full of surprising twists." },
      { word: "Soundtrack", phonetics: "/ˈsaʊnd.træk/", meaning: "The music recorded for a film", example: "That movie has an unforgettable soundtrack." },
      { word: "Hooked", phonetics: "/hʊkt/", meaning: "So interested that you can't stop watching", example: "After episode one, I was completely hooked!" }
    ],
    expressions: [
      { phrase: "It's a must-watch!", meaning: "Everyone should definitely see it", example: "If you love mystery shows, it's a must-watch!" },
      { phrase: "No spoilers!", meaning: "Don't reveal the ending", example: "I haven't seen the finale yet—no spoilers!" }
    ],
    listeningScript: "I just finished a fantastic mystery series. The plot was so exciting that I was hooked from the very first episode. It's a must-watch!",
    listeningQuestions: [
      { q: "What genre was the series?", options: ["Comedy", "Mystery", "Documentary"], answer: "Mystery" },
      { q: "When did the speaker get hooked?", options: ["From the first episode", "At the very end", "Never"], answer: "From the first episode" }
    ],
    speakingPrompt: "Recommend a movie, TV series, or book to Teacher Bruno without giving any spoilers!"
  },
  { id: "a2-l8", level: "A2", number: 18, title: "Technology & Smartphones", iconName: "Globe", objective: "Talk about apps, screen time, and modern technology.",
    warmupQuestions: ["Which app on your phone do you use the most?", "Could you go a whole weekend without your smartphone?"],
    vocabulary: [
      { word: "Battery life", phonetics: "/ˈbæt.ər.i laɪf/", meaning: "How long a device runs before recharging", example: "My new phone has amazing battery life." },
      { word: "Out of storage", phonetics: "/aʊt ɒv ˈstɔːr.ɪdʒ/", meaning: "No memory space left on a device", example: "I took so many videos that I ran out of storage." },
      { word: "Keep in touch", phonetics: "/kiːp ɪn tʌtʃ/", meaning: "Stay in regular contact with someone", example: "Video calls make it easy to keep in touch." }
    ],
    expressions: [
      { phrase: "Cut back on screen time", meaning: "Reduce hours spent on phones/computers", example: "I'm trying to cut back on screen time before bed." },
      { phrase: "My phone died.", meaning: "The battery reached 0%", example: "Sorry I didn't reply earlier—my phone died!" }
    ],
    listeningScript: "I use my phone all day to listen to English podcasts and keep in touch with family, though I'm trying to cut back on screen time at night.",
    listeningQuestions: [
      { q: "What does the speaker listen to on their phone?", options: ["Rock music", "English podcasts", "Audiobooks"], answer: "English podcasts" },
      { q: "What is the speaker trying to do at night?", options: ["Buy a new phone", "Cut back on screen time", "Play games"], answer: "Cut back on screen time" }
    ],
    speakingPrompt: "Talk about the three apps you use every day and how technology helps you learn English."
  },
  { id: "a2-l9", level: "A2", number: 19, title: "Fitness, Sports & Healthy Habits", iconName: "Heart", objective: "Discuss exercise routines, sleep, and staying healthy.",
    warmupQuestions: ["What physical activities or sports do you enjoy?", "How many hours of sleep do you usually get?"],
    vocabulary: [
      { word: "Stay in shape", phonetics: "/steɪ ɪn ʃeɪp/", meaning: "Keep your body healthy and strong", example: "Swimming is a fun way to stay in shape." },
      { word: "Warm up / Stretch", phonetics: "/wɔːrm ʌp/", meaning: "Prepare muscles before exercising", example: "Always stretch for five minutes before running." },
      { word: "Balanced diet", phonetics: "/ˈbæl.ənst ˈdaɪ.ət/", meaning: "Eating a healthy variety of foods", example: "A balanced diet gives you steady energy." }
    ],
    expressions: [
      { phrase: "Get back on track", meaning: "Return to a healthy routine after a break", example: "After vacation, it's time to get back on track with the gym." },
      { phrase: "Consistency is key.", meaning: "Doing something regularly brings results", example: "Even 20 minutes a day helps—consistency is key." }
    ],
    listeningScript: "To stay in shape, I go for a brisk thirty-minute walk every morning and try to eat a balanced diet during the week.",
    listeningQuestions: [
      { q: "How long does the speaker walk every morning?", options: ["15 minutes", "30 minutes", "1 hour"], answer: "30 minutes" },
      { q: "What else does the speaker do to stay healthy?", options: ["Eat a balanced diet", "Lift heavy weights", "Run marathons"], answer: "Eat a balanced diet" }
    ],
    speakingPrompt: "Share your favorite ways to stay healthy and active, plus one habit you want to improve."
  },
  { id: "a2-l10", level: "A2", number: 20, title: "Future Goals & Bucket List", iconName: "Plane", objective: "Use 'going to', 'hope to', and 'would love to' for future dreams.",
    warmupQuestions: ["What is one country you would love to visit?", "What is a personal goal you have for this year?"],
    vocabulary: [
      { word: "Bucket list", phonetics: "/ˈbʌk.ɪt lɪst/", meaning: "Things you want to do before you die", example: "Seeing the Northern Lights is on my bucket list." },
      { word: "Fluent", phonetics: "/ˈfluː.ənt/", meaning: "Able to speak a language smoothly and easily", example: "My goal is to become fluent in English." },
      { word: "Save up for", phonetics: "/seɪv ʌp fɔːr/", meaning: "Keep money aside for a future purchase/trip", example: "I'm saving up for a trip to Europe next year." }
    ],
    expressions: [
      { phrase: "I'm looking forward to...", meaning: "I am excited about something in the future", example: "I'm looking forward to practicing English every week!" },
      { phrase: "Sooner or later", meaning: "Eventually, at some point in the future", example: "Sooner or later, I'm going to visit New York." }
    ],
    listeningScript: "Next year, I'm saving up for a two-week trip to Canada. Visiting Banff National Park has been on my bucket list for years!",
    listeningQuestions: [
      { q: "Where is the speaker saving up to visit next year?", options: ["Australia", "Canada", "Japan"], answer: "Canada" },
      { q: "How long will the trip be?", options: ["One week", "Two weeks", "One month"], answer: "Two weeks" }
    ],
    speakingPrompt: "Share three things on your bucket list—places you want to visit or skills you want to master!"
  },
  // B1 (10 Lessons)
  { id: "b1-l1", level: "B1", number: 21, title: "Storytelling & Memorable Moments", iconName: "Globe", objective: "Connect past events smoothly with linking words and vivid details.",
    warmupQuestions: ["What is a travel memory you will never forget?", "Have you ever met someone famous or had a funny coincidence?"],
    vocabulary: [
      { word: "Out of the blue", phonetics: "/aʊt ɒv ðə bluː/", meaning: "Completely unexpectedly", example: "Out of the blue, my old friend called from London." },
      { word: "Unforgettable", phonetics: "/ˌʌn.fərˈɡet.ə.bəl/", meaning: "Impossible to forget", example: "Watching the sunset from the mountain was unforgettable." },
      { word: "Eventually", phonetics: "/ɪˈven.tʃu.ə.li/", meaning: "In the end, after a long time", example: "We missed the train, but eventually found a bus." }
    ],
    expressions: [
      { phrase: "Long story short...", meaning: "Summarize a long story quickly", example: "Long story short, we arrived five minutes before boarding!" },
      { phrase: "Believe it or not...", meaning: "Introduce a surprising true fact", example: "Believe it or not, we ran into each other at the exact same café." }
    ],
    listeningScript: "Last summer we missed our connecting flight in Madrid. Long story short, the airline put us in a five-star hotel, and it turned into an unforgettable night!",
    listeningQuestions: [
      { q: "Where did they miss their connecting flight?", options: ["Paris", "Madrid", "Rome"], answer: "Madrid" },
      { q: "How did the airline help them?", options: ["Gave them a refund", "Put them in a five-star hotel", "Booked a train"], answer: "Put them in a five-star hotel" }
    ],
    speakingPrompt: "Tell a true story about a funny coincidence, surprise, or memorable trip using 'out of the blue' or 'long story short'."
  },
  { id: "b1-l2", level: "B1", number: 22, title: "Expressing Opinions & Agreeing Politely", iconName: "Briefcase", objective: "Share your viewpoint clearly and disagree respectfully in discussions.",
    warmupQuestions: ["Do you think remote work is better than working in an office?", "How do you politely disagree with a friend?"],
    vocabulary: [
      { word: "From my perspective", phonetics: "/frɒm maɪ pərˈspek.tɪv/", meaning: "In my opinion / from my point of view", example: "From my perspective, flexible hours boost productivity." },
      { word: "Drawback", phonetics: "/ˈdrɔː.bæk/", meaning: "A disadvantage or negative side", example: "The only drawback of living downtown is the traffic." },
      { word: "Compromise", phonetics: "/ˈkɒm.prə.maɪz/", meaning: "An agreement where both sides give a little", example: "Hybrid work is a great compromise for companies." }
    ],
    expressions: [
      { phrase: "I see your point, however...", meaning: "Acknowledge someone's idea before sharing yours", example: "I see your point, however, face-to-face meetings build trust faster." },
      { phrase: "On the one hand... on the other hand...", meaning: "Compare two sides of an argument", example: "On the one hand it's cheaper, on the other hand it takes longer." }
    ],
    listeningScript: "I see your point about working from home saving commute time; however, from my perspective, collaborating in person sparks more creativity.",
    listeningQuestions: [
      { q: "What benefit of working from home is mentioned?", options: ["Higher pay", "Saving commute time", "Free lunch"], answer: "Saving commute time" },
      { q: "Why does the speaker like collaborating in person?", options: ["It sparks more creativity", "It is quieter", "It ends earlier"], answer: "It sparks more creativity" }
    ],
    speakingPrompt: "Share your opinion on remote work vs. office work. Mention one advantage and one drawback of each!"
  },
  { id: "b1-l3", level: "B1", number: 23, title: "Job Interviews & Strengths", iconName: "Briefcase", objective: "Answer classic interview questions with confidence and concrete examples.",
    warmupQuestions: ["What would you say is your biggest professional strength?", "Why is English important for your career goals?"],
    vocabulary: [
      { word: "Adaptable", phonetics: "/əˈdæp.tə.bəl/", meaning: "Able to adjust easily to new conditions", example: "Working in startups taught me to be highly adaptable." },
      { word: "Track record", phonetics: "/ˈtræk ˌrek.ərd/", meaning: "Past record of achievements and performance", example: "She has a strong track record of leading projects." },
      { word: "Handle pressure", phonetics: "/ˈhæn.dəl ˈpreʃ.ər/", meaning: "Stay calm and effective in stressful moments", example: "I handle pressure well when deadlines are tight." }
    ],
    expressions: [
      { phrase: "My biggest strength is...", meaning: "Highlight your top skill clearly", example: "My biggest strength is solving problems calmly." },
      { phrase: "I thrive in...", meaning: "I perform very well in this environment", example: "I thrive in collaborative, fast-paced teams." }
    ],
    listeningScript: "My biggest strength is communication. In my previous role, I coordinated between three departments and delivered every project ahead of schedule.",
    listeningQuestions: [
      { q: "What is the candidate's biggest strength?", options: ["Coding", "Communication", "Accounting"], answer: "Communication" },
      { q: "How many departments did the candidate coordinate?", options: ["Two", "Three", "Five"], answer: "Three" }
    ],
    speakingPrompt: "Answer this interview question: 'Tell me about yourself, your biggest strength, and a goal you are working toward.'"
  },
  { id: "b1-l4", level: "B1", number: 24, title: "Cultural Differences & Travel Etiquette", iconName: "Globe", objective: "Discuss customs, tipping, greetings, and culture shock around the world.",
    warmupQuestions: ["What cultural custom from another country fascinates you?", "Is tipping common in your country?"],
    vocabulary: [
      { word: "Custom", phonetics: "/ˈkʌs.təm/", meaning: "A traditional way of behaving in a society", example: "Taking off your shoes indoors is a common custom in Japan." },
      { word: "Culture shock", phonetics: "/ˈkʌl.tʃər ʃɒk/", meaning: "Surprise or confusion in an unfamiliar culture", example: "Eating dinner at 10 PM in Spain gave me mild culture shock!" },
      { word: "Open-minded", phonetics: "/ˌoʊ.pənˈmaɪn.dɪd/", meaning: "Willing to consider new ideas and cultures", example: "Traveling makes you much more open-minded." }
    ],
    expressions: [
      { phrase: "When in Rome, do as the Romans do.", meaning: "Follow local customs when visiting a place", example: "I always try local street food—when in Rome!" },
      { phrase: "It's considered polite to...", meaning: "Explain good manners in a culture", example: "In the US, it's considered polite to tip 15–20%." }
    ],
    listeningScript: "When visiting a new country, I always research local etiquette first. For example, in many places it's considered polite to learn basic greetings in the local language.",
    listeningQuestions: [
      { q: "What does the speaker research before visiting a country?", options: ["Hotel prices", "Local etiquette", "Sports teams"], answer: "Local etiquette" },
      { q: "What is considered polite in many places?", options: ["Speaking loudly", "Learning basic local greetings", "Arriving late"], answer: "Learning basic local greetings" }
    ],
    speakingPrompt: "Explain two cultural customs in your country that a foreign visitor should know before arriving!"
  },
  { id: "b1-l5", level: "B1", number: 25, title: "Solving Everyday Problems & Customer Service", iconName: "ShoppingBag", objective: "Explain an issue politely and ask for a refund, exchange, or fix.",
    warmupQuestions: ["Have you ever received the wrong order online or at a restaurant?", "How do you stay calm when complaining about a service?"],
    vocabulary: [
      { word: "Defective", phonetics: "/dɪˈfek.tɪv/", meaning: "Not working properly; having a flaw", example: "The headphones arrived defective, so I requested an exchange." },
      { word: "Receipt", phonetics: "/rɪˈsiːt/", meaning: "Proof of purchase", example: "Do you still have the original receipt?" },
      { word: "Sort out", phonetics: "/sɔːrt aʊt/", meaning: "Resolve a problem or organize something", example: "Thank you for helping me sort out this billing issue." }
    ],
    expressions: [
      { phrase: "There seems to be a mix-up with...", meaning: "Polite way to point out a mistake", example: "Excuse me, there seems to be a mix-up with our hotel room." },
      { phrase: "Would it be possible to...?", meaning: "Very polite request", example: "Would it be possible to exchange this for a working unit?" }
    ],
    listeningScript: "Hi there, there seems to be a mix-up with my online order—I received a size small instead of a large. Would it be possible to exchange it?",
    listeningQuestions: [
      { q: "What went wrong with the online order?", options: ["It never arrived", "Wrong size (small instead of large)", "Wrong color"], answer: "Wrong size (small instead of large)" },
      { q: "What does the customer ask for?", options: ["An exchange", "A free gift", "To speak to the CEO"], answer: "An exchange" }
    ],
    speakingPrompt: "Call customer support to politely report a problem with a delivery or hotel booking and ask for a solution."
  },
  { id: "b1-l6", level: "B1", number: 26, title: "Sustainability & Green Living", iconName: "Sun", objective: "Discuss environmental habits, recycling, and sustainable cities.",
    warmupQuestions: ["What small habits do you practice to help the environment?", "How clean and green is your city?"],
    vocabulary: [
      { word: "Eco-friendly", phonetics: "/ˌiː.koʊˈfrend.li/", meaning: "Not harmful to the environment", example: "I carry a reusable water bottle to be more eco-friendly." },
      { word: "Carbon footprint", phonetics: "/ˈkɑːr.bən ˈfʊt.prɪnt/", meaning: "Total greenhouse gases caused by your actions", example: "Taking public transit lowers your carbon footprint." },
      { word: "Cut down on", phonetics: "/kʌt daʊn ɒn/", meaning: "Reduce the amount of something", example: "We're trying to cut down on single-use plastics." }
    ],
    expressions: [
      { phrase: "Every little bit helps.", meaning: "Small actions add up to a big difference", example: "Recycling at home might seem small, but every little bit helps." },
      { phrase: "In the long run", meaning: "Over a long period of time", example: "Solar panels save money in the long run." }
    ],
    listeningScript: "Our neighborhood recently started a community recycling program. Cutting down on plastic waste takes a little effort, but every little bit helps!",
    listeningQuestions: [
      { q: "What did the neighborhood start?", options: ["A carpool app", "A community recycling program", "A bike race"], answer: "A community recycling program" },
      { q: "What idiom does the speaker use?", options: ["Break a leg", "Every little bit helps", "Under the weather"], answer: "Every little bit helps" }
    ],
    speakingPrompt: "Talk about three realistic ways people in your city can live more sustainably."
  },
  { id: "b1-l7", level: "B1", number: 27, title: "Money, Budgeting & Smart Habits", iconName: "Briefcase", objective: "Talk about saving money, financial goals, and spending wisely.",
    warmupQuestions: ["Are you more of a saver or a spender?", "What is something you think is always worth spending money on?"],
    vocabulary: [
      { word: "Budget", phonetics: "/ˈbʌdʒ.ɪt/", meaning: "A plan for how to spend and save money", example: "Sticking to a monthly budget reduces stress." },
      { word: "Impulse buy", phonetics: "/ˈɪm.pʌls baɪ/", meaning: "Buying something suddenly without planning", example: "I wait 24 hours to avoid impulse buys." },
      { word: "Pay off", phonetics: "/peɪ ɒf/", meaning: "Bring good results after hard work or investment", example: "Saving a little every month really pays off." }
    ],
    expressions: [
      { phrase: "Bang for your buck", meaning: "Great value for the money spent", example: "Cooking at home gives you much more bang for your buck." },
      { phrase: "Set money aside", meaning: "Save money for a specific purpose", example: "I set money aside every payday for travel." }
    ],
    listeningScript: "To avoid impulse buys, I set money aside automatically at the start of the month and track my weekly budget on an app.",
    listeningQuestions: [
      { q: "When does the speaker set money aside?", options: ["At the end of the year", "At the start of the month", "Never"], answer: "At the start of the month" },
      { q: "How does the speaker track their budget?", options: ["In a notebook", "On an app", "By memory"], answer: "On an app" }
    ],
    speakingPrompt: "Share your best tip for saving money and explain one experience that always gives great 'bang for your buck'."
  },
  { id: "b1-l8", level: "B1", number: 28, title: "Social Media & Digital Balance", iconName: "Globe", objective: "Discuss the pros and cons of social networks and online news.",
    warmupQuestions: ["How do you verify if news on social media is true?", "What are the positive sides of online communities?"],
    vocabulary: [
      { word: "Algorithm", phonetics: "/ˈæl.ɡə.rɪ.ðəm/", meaning: "System that chooses what content you see", example: "My social media algorithm shows mostly English tips and cooking!" },
      { word: "Distracting", phonetics: "/dɪˈstræk.tɪŋ/", meaning: "Taking your attention away from what matters", example: "Constant notifications can be super distracting." },
      { word: "Reliable source", phonetics: "/rɪˈlaɪ.ə.bəl sɔːrs/", meaning: "Trustworthy place for accurate information", example: "Always double-check headlines with a reliable source." }
    ],
    expressions: [
      { phrase: "Take it with a grain of salt.", meaning: "Don't believe something 100% without checking", example: "I take viral rumors with a grain of salt." },
      { phrase: "Digital detox", meaning: "Taking a break from screens and social apps", example: "A Sunday digital detox refreshes my mind." }
    ],
    listeningScript: "Social media is awesome for practicing English with people worldwide, as long as you turn off distracting notifications while studying.",
    listeningQuestions: [
      { q: "How does the speaker use social media positively?", options: ["Practicing English worldwide", "Shopping all day", "Playing games"], answer: "Practicing English worldwide" },
      { q: "What should you turn off while studying?", options: ["The Wi-Fi", "Distracting notifications", "The lights"], answer: "Distracting notifications" }
    ],
    speakingPrompt: "Discuss the biggest benefit and the biggest challenge of social media in daily life today."
  },
  { id: "b1-l9", level: "B1", number: 29, title: "Hypothetical Situations ('What If...')", iconName: "Sparkles", objective: "Use second conditional ('If I could..., I would...') creatively.",
    warmupQuestions: ["If you could live anywhere in the world for one year, where would you go?", "If you had an extra two hours every day, how would you spend them?"],
    vocabulary: [
      { word: "If I were in your shoes", phonetics: "/ɪf aɪ wɜːr ɪn jɔːr ʃuːz/", meaning: "If I were in your situation", example: "If I were in your shoes, I'd accept the job offer." },
      { word: "Teleport", phonetics: "/ˈtel.ɪ.pɔːrt/", meaning: "Travel instantly from one place to another", example: "If I could teleport, I'd have breakfast in Paris!" },
      { word: "Priority", phonetics: "/praɪˈɒr.ə.ti/", meaning: "Something more important than other things", example: "Travel and education would be my top priorities." }
    ],
    expressions: [
      { phrase: "Without a second thought", meaning: "Immediately, without hesitation", example: "If someone offered me a free ticket to Japan, I'd go without a second thought." },
      { phrase: "It would be a dream come true.", meaning: "Something you have wished for deeply", example: "Speaking English effortlessly would be a dream come true." }
    ],
    listeningScript: "If I could speak five languages fluently, I would travel across Europe and Asia interviewing local chefs about traditional street food.",
    listeningQuestions: [
      { q: "How many languages does the speaker wish to speak?", options: ["Two", "Five", "Ten"], answer: "Five" },
      { q: "Who would the speaker interview?", options: ["Movie stars", "Local chefs", "Athletes"], answer: "Local chefs" }
    ],
    speakingPrompt: "Answer using 'If I could..., I would...': What would you do if you won a free round-the-world plane ticket?"
  },
  { id: "b1-l10", level: "B1", number: 30, title: "Personal Growth & Lifelong Learning", iconName: "Trophy", objective: "Reflect on habits, motivation, and overcoming learning plateaus.",
    warmupQuestions: ["What skill are you proud of learning as an adult?", "How do you stay motivated when learning gets challenging?"],
    vocabulary: [
      { word: "Comfort zone", phonetics: "/ˈkʌm.fərt zoʊn/", meaning: "Familiar situations where you feel safe", example: "Speaking a new language pushes you out of your comfort zone." },
      { word: "Breakthrough", phonetics: "/ˈbreɪk.θruː/", meaning: "Sudden important progress", example: "After three months of practice, I had a huge speaking breakthrough." },
      { word: "Mindset", phonetics: "/ˈmaɪnd.set/", meaning: "Your attitude and way of thinking", example: "A growth mindset turns mistakes into lessons." }
    ],
    expressions: [
      { phrase: "Practice makes progress.", meaning: "Consistent practice improves you step by step", example: "Don't worry about perfection—practice makes progress!" },
      { phrase: "Step out of your comfort zone", meaning: "Try something challenging and new", example: "Recording your voice is a great way to step out of your comfort zone." }
    ],
    listeningScript: "Real growth happens when you step out of your comfort zone. Every time you speak English despite feeling nervous, you build lasting confidence.",
    listeningQuestions: [
      { q: "Where does real growth happen according to the speaker?", options: ["Inside your comfort zone", "When you step out of your comfort zone", "While sleeping"], answer: "When you step out of your comfort zone" },
      { q: "What do you build every time you speak despite feeling nervous?", options: ["Lasting confidence", "Confusion", "Stress"], answer: "Lasting confidence" }
    ],
    speakingPrompt: "Reflect on your English journey! What was hard at the beginning that feels much easier for you now?"
  },
  // B2 (10 Lessons)
  { id: "b2-l1", level: "B2", number: 31, title: "Persuasive Pitching & Presenting Ideas", iconName: "Briefcase", objective: "Structure compelling arguments and persuade an audience clearly.",
    warmupQuestions: ["What makes a presentation or TED Talk unforgettable?", "How do you hook an audience in the first 15 seconds?"],
    vocabulary: [
      { word: "Compelling", phonetics: "/kəmˈpel.ɪŋ/", meaning: "Evoking strong interest and attention", example: "She presented a compelling case for expanding into Latin America." },
      { word: "Game-changer", phonetics: "/ˈɡeɪmˌtʃeɪn.dʒər/", meaning: "Something that transforms how things are done", example: "AI pronunciation feedback is a game-changer for self-study." },
      { word: "Bottom line", phonetics: "/ˈbɒt.əm laɪn/", meaning: "The most important final point", example: "The bottom line is that consistent speaking builds fluency." }
    ],
    expressions: [
      { phrase: "Picture this...", meaning: "Invite listeners to imagine a scenario", example: "Picture this: walking into an international meeting completely relaxed." },
      { phrase: "To put it simply...", meaning: "Summarize a complex idea clearly", example: "To put it simply, active practice beats passive memorization." }
    ],
    listeningScript: "Picture this: instead of memorizing grammar charts for years, you spend twenty minutes a day speaking out loud. The bottom line is that fluency comes from action.",
    listeningQuestions: [
      { q: "How many minutes a day of speaking does the speaker suggest?", options: ["5 minutes", "20 minutes", "2 hours"], answer: "20 minutes" },
      { q: "What is the 'bottom line' of the pitch?", options: ["Grammar charts are enough", "Fluency comes from action", "Never read books"], answer: "Fluency comes from action" }
    ],
    speakingPrompt: "Give a 45-second persuasive pitch for an app, business idea, or habit you strongly believe in!"
  },
  { id: "b2-l2", level: "B2", number: 32, title: "Artificial Intelligence & The Future of Work", iconName: "Sparkles", objective: "Debate automation, human creativity, and evolving careers.",
    warmupQuestions: ["How has AI already changed the way you work or study?", "Which human skills will always remain irreplaceable?"],
    vocabulary: [
      { word: "Automate", phonetics: "/ˈɔː.tə.meɪt/", meaning: "Use technology to perform repetitive tasks", example: "Software can automate scheduling and data entry." },
      { word: "Augment", phonetics: "/ɔːɡˈment/", meaning: "Enhance or make stronger rather than replace", example: "Smart tools augment human creativity when used wisely." },
      { word: "Adaptability", phonetics: "/əˌdæp.təˈbɪl.ə.ti/", meaning: "Ability to adjust rapidly to change", example: "Adaptability is the most valuable career skill of the decade." }
    ],
    expressions: [
      { phrase: "A double-edged sword", meaning: "Something with both major benefits and risks", example: "Rapid automation is a double-edged sword for many industries." },
      { phrase: "Stay ahead of the curve", meaning: "Keep up with new trends early", example: "Learning AI tools helps professionals stay ahead of the curve." }
    ],
    listeningScript: "While AI can automate routine tasks, emotional intelligence, empathy, and cross-cultural communication remain uniquely human strengths.",
    listeningQuestions: [
      { q: "What kind of tasks can AI automate?", options: ["Routine tasks", "Emotional empathy", "Human friendship"], answer: "Routine tasks" },
      { q: "Which human strength is mentioned?", options: ["Typing speed", "Emotional intelligence", "Data storage"], answer: "Emotional intelligence" }
    ],
    speakingPrompt: "Discuss how AI will shape your profession over the next five years and how professionals can stay ahead of the curve."
  },
  { id: "b2-l3", level: "B2", number: 33, title: "Negotiation & Win-Win Agreements", iconName: "Briefcase", objective: "Negotiate salaries, deadlines, and agreements diplomatically.",
    warmupQuestions: ["Why do many people feel uncomfortable negotiating salary or prices?", "What does a 'win-win' solution look like?"],
    vocabulary: [
      { word: "Leverage", phonetics: "/ˈlev.ər.ɪdʒ/", meaning: "Strategic advantage in a negotiation", example: "Bilingual skills give you strong leverage in global companies." },
      { word: "Meet halfway", phonetics: "/miːt ˌhæfˈweɪ/", meaning: "Reach a mutual compromise", example: "If you extend the deadline by two days, we can meet you halfway." },
      { word: "Non-negotiable", phonetics: "/ˌnɒn.nəˈɡoʊ.ʃə.bəl/", meaning: "Not open to change", example: "Quality standards are non-negotiable for our team." }
    ],
    expressions: [
      { phrase: "What if we explored...", meaning: "Diplomatic way to propose an alternative", example: "What if we explored a phased rollout starting next month?" },
      { phrase: "Mutually beneficial", meaning: "Good for both sides involved", example: "Let's find a mutually beneficial schedule." }
    ],
    listeningScript: "We deeply value your proposal. While our budget is fixed this quarter, what if we explored a performance bonus that's mutually beneficial?",
    listeningQuestions: [
      { q: "What is fixed this quarter?", options: ["The office location", "The budget", "The team size"], answer: "The budget" },
      { q: "What alternative does the speaker propose?", options: ["Canceling the project", "A performance bonus", "Working weekends"], answer: "A performance bonus" }
    ],
    speakingPrompt: "Role-play negotiating a flexible work schedule or a project deadline with your manager diplomatically."
  },
  { id: "b2-l4", level: "B2", number: 34, title: "Psychology of Habits & Decision Making", iconName: "Heart", objective: "Analyze cognitive biases, willpower, and environment design.",
    warmupQuestions: ["Why do New Year's resolutions often fade by February?", "How does your physical environment affect your daily habits?"],
    vocabulary: [
      { word: "Procrastination", phonetics: "/prəˌkræs.tɪˈneɪ.ʃən/", meaning: "Delaying important tasks unnecessarily", example: "Breaking big tasks into 10-minute steps beats procrastination." },
      { word: "Trigger / Cue", phonetics: "/ˈtrɪɡ.ər/", meaning: "Something that initiates a habit", example: "Leaving running shoes by the door acts as a morning trigger." },
      { word: "Subconscious", phonetics: "/ˌsʌbˈkɒn.ʃəs/", meaning: "Happening automatically without active thought", example: "Most daily routines run on subconscious autopilot." }
    ],
    expressions: [
      { phrase: "Easier said than done", meaning: "Simple in theory, harder in practice", example: "Ignoring your phone while working is easier said than done!" },
      { phrase: "Make it effortless", meaning: "Remove friction from good habits", example: "Keep your English notebook open on your desk to make it effortless." }
    ],
    listeningScript: "Instead of relying purely on willpower, redesign your environment. Make good habits obvious and effortless, and bad habits slightly inconvenient.",
    listeningQuestions: [
      { q: "What should you redesign instead of relying only on willpower?", options: ["Your wardrobe", "Your environment", "Your car"], answer: "Your environment" },
      { q: "How should you make good habits?", options: ["Obvious and effortless", "Expensive and rare", "Secret"], answer: "Obvious and effortless" }
    ],
    speakingPrompt: "Explain one habit you successfully built or broke, and what strategy helped you stick with it."
  },
  { id: "b2-l5", level: "B2", number: 35, title: "Global Tourism & Responsible Travel", iconName: "Plane", objective: "Evaluate overtourism, local economies, and authentic travel.",
    warmupQuestions: ["What is the difference between a tourist and a traveler?", "How can visitors support local communities respectfully?"],
    vocabulary: [
      { word: "Off the beaten path", phonetics: "/ɒf ðə ˈbiː.tən pɑːθ/", meaning: "Away from crowded tourist areas", example: "We found an incredible family trattoria off the beaten path." },
      { word: "Overtourism", phonetics: "/ˌoʊ.vərˈtʊə.rɪ.zəm/", meaning: "Too many visitors harming a destination", example: "Several European cities are introducing fees to manage overtourism." },
      { word: "Authentic", phonetics: "/ɔːˈθen.tɪk/", meaning: "Genuine and true to local culture", example: "Staying in locally owned guesthouses feels much more authentic." }
    ],
    expressions: [
      { phrase: "Soak up the atmosphere", meaning: "Enjoy the sights, sounds, and vibe of a place", example: "I love sitting in a plaza just soaking up the atmosphere." },
      { phrase: "Leave only footprints", meaning: "Travel cleanly without harming nature", example: "When hiking national parks, remember to leave only footprints." }
    ],
    listeningScript: "Traveling during the shoulder season lets you avoid overtourism, save money on flights, and connect more authentically with local residents.",
    listeningQuestions: [
      { q: "What is one benefit of traveling during the shoulder season?", options: ["Avoiding overtourism", "Colder weather", "Closed museums"], answer: "Avoiding overtourism" },
      { q: "Who can you connect with more authentically?", options: ["Airline pilots", "Local residents", "Tour buses"], answer: "Local residents" }
    ],
    speakingPrompt: "Describe an 'off the beaten path' place in your region that international travelers should visit and why."
  },
  { id: "b2-l6", level: "B2", number: 36, title: "Media Literacy & Critical Thinking", iconName: "Globe", objective: "Evaluate sources, spot bias, and discuss modern journalism.",
    warmupQuestions: ["How do you distinguish objective reporting from clickbait?", "Why is media literacy essential in the digital age?"],
    vocabulary: [
      { word: "Clickbait", phonetics: "/ˈklɪk.beɪt/", meaning: "Sensational headlines designed purely for clicks", example: "Once you recognize clickbait, you stop falling for exaggerated titles." },
      { word: "Bias", phonetics: "/ˈbaɪ.əs/", meaning: "Favoring one perspective unfairly", example: "Reading multiple viewpoints helps reveal hidden bias." },
      { word: "Fact-check", phonetics: "/ˈfækt.tʃek/", meaning: "Verify whether claims are accurate", example: "Responsible journalists always fact-check before publishing." }
    ],
    expressions: [
      { phrase: "Read between the lines", meaning: "Understand the hidden or implied meaning", example: "When reading press releases, it pays to read between the lines." },
      { phrase: "Jump to conclusions", meaning: "Judge too quickly without full facts", example: "Let's wait for the full report before jumping to conclusions." }
    ],
    listeningScript: "Before sharing a dramatic headline online, pause for ten seconds to check the source, verify the date, and read beyond the clickbait title.",
    listeningQuestions: [
      { q: "How long does the speaker suggest pausing before sharing?", options: ["Ten seconds", "Ten hours", "Ten days"], answer: "Ten seconds" },
      { q: "What should you read beyond?", options: ["The comments", "The clickbait title", "The bibliography"], answer: "The clickbait title" }
    ],
    speakingPrompt: "Explain your personal checklist for deciding whether an online article or video is trustworthy."
  },
  { id: "b2-l7", level: "B2", number: 37, title: "Leadership, Teamwork & Feedback", iconName: "Briefcase", objective: "Give constructive feedback and discuss inspiring leadership styles.",
    warmupQuestions: ["What qualities separate a great leader from an average manager?", "How do you give constructive feedback without discouraging someone?"],
    vocabulary: [
      { word: "Constructive", phonetics: "/kənˈstrʌk.tɪv/", meaning: "Helpful and aimed at improvement", example: "Constructive feedback focuses on solutions rather than blame." },
      { word: "Empower", phonetics: "/ɪmˈpaʊ.ər/", meaning: "Give people confidence and authority to succeed", example: "Great leaders empower their teams to take ownership." },
      { word: "Accountability", phonetics: "/əˌkaʊn.təˈbɪl.ə.ti/", meaning: "Taking responsibility for your actions", example: "Clear goals create healthy accountability across the team." }
    ],
    expressions: [
      { phrase: "Lead by example", meaning: "Show the behavior you expect from others", example: "Managers earn respect when they lead by example." },
      { phrase: "Credit where credit is due", meaning: "Recognize someone's good work openly", example: "Give credit where credit is due when a teammate shines." }
    ],
    listeningScript: "The best leaders I've worked with lead by example, listen actively during disagreements, and always give credit where credit is due.",
    listeningQuestions: [
      { q: "How do the best leaders act during disagreements?", options: ["They shout", "They listen actively", "They walk out"], answer: "They listen actively" },
      { q: "What do they give when someone does good work?", options: ["Credit where credit is due", "More paperwork", "Silence"], answer: "Credit where credit is due" }
    ],
    speakingPrompt: "Describe the best teacher, coach, or manager you have ever had and what made their leadership inspiring."
  },
  { id: "b2-l8", level: "B2", number: 38, title: "Urban Innovation & Smart Cities", iconName: "Home", objective: "Discuss public transit, green spaces, and city design.",
    warmupQuestions: ["If you were mayor of your city for a day, what would you improve first?", "What makes a city walkable and pleasant to live in?"],
    vocabulary: [
      { word: "Infrastructure", phonetics: "/ˈɪn.frəˌstrʌk.tʃər/", meaning: "Basic systems like roads, transit, and power", example: "Reliable bike lanes are key to modern urban infrastructure." },
      { word: "Walkable", phonetics: "/ˈwɔː.kə.bəl/", meaning: "Safe and easy to navigate on foot", example: "Walkable neighborhoods boost local shops and community health." },
      { word: "Congestion", phonetics: "/kənˈdʒes.tʃən/", meaning: "Severe traffic crowding", example: "Better subway networks dramatically reduce traffic congestion." }
    ],
    expressions: [
      { phrase: "Quality of life", meaning: "Overall comfort, health, and happiness", example: "Access to parks directly improves residents' quality of life." },
      { phrase: "Ahead of its time", meaning: "Innovative before others adopted it", example: "Curitiba's bus rapid transit system was ahead of its time." }
    ],
    listeningScript: "Cities that invest in walkable streets, reliable public transit, and shaded parks see higher quality of life and thriving local businesses.",
    listeningQuestions: [
      { q: "What three urban features are mentioned?", options: ["Highways, malls, billboards", "Walkable streets, public transit, shaded parks", "Airports, stadiums, factories"], answer: "Walkable streets, public transit, shaded parks" },
      { q: "What thrives as a result?", options: ["Local businesses", "Traffic jams", "Noise pollution"], answer: "Local businesses" }
    ],
    speakingPrompt: "Imagine you are redesigning your city! Share three changes you would make to improve residents' quality of life."
  },
  { id: "b2-l9", level: "B2", number: 39, title: "Idioms, Humor & Natural Nuance", iconName: "Music", objective: "Master everyday English idioms and understand conversational humor.",
    warmupQuestions: ["What is your favorite English idiom or expression?", "Why can humor be tricky to translate directly between languages?"],
    vocabulary: [
      { word: "Bite the bullet", phonetics: "/baɪt ðə ˈbʊl.ɪt/", meaning: "Face a difficult task bravely", example: "I finally bit the bullet and scheduled my English exam." },
      { word: "On the same page", phonetics: "/ɒn ðə seɪm peɪdʒ/", meaning: "In full agreement and understanding", example: "Let's have a quick call to make sure we're on the same page." },
      { word: "Piece of cake", phonetics: "/piːs ɒv keɪk/", meaning: "Something super easy to do", example: "Once you practice, ordering in English is a piece of cake!" }
    ],
    expressions: [
      { phrase: "Hit the nail on the head", meaning: "Describe something with 100% accuracy", example: "You hit the nail on the head with that observation!" },
      { phrase: "Break the ice", meaning: "Make people feel relaxed at the start", example: "A warm smile and a joke always help break the ice." }
    ],
    listeningScript: "At first, giving presentations in English felt scary, so I bit the bullet and practiced every morning. Now it feels like a piece of cake!",
    listeningQuestions: [
      { q: "What felt scary at first?", options: ["Swimming", "Giving presentations in English", "Driving"], answer: "Giving presentations in English" },
      { q: "How does it feel now after practicing?", options: ["Impossible", "Like a piece of cake", "Boring"], answer: "Like a piece of cake" }
    ],
    speakingPrompt: "Use at least two idioms ('piece of cake', 'bite the bullet', 'break the ice', or 'on the same page') in a short story!"
  },
  { id: "b2-l10", level: "B2", number: 40, title: "Cross-Cultural Communication & Global Citizenship", iconName: "Globe", objective: "Communicate clearly across accents, idioms, and international teams.",
    warmupQuestions: ["Have you ever spoken English with someone whose native language wasn't English?", "Why is clarity more important than having a 'perfect' accent?"],
    vocabulary: [
      { word: "Lingua franca", phonetics: "/ˌlɪŋ.ɡwə ˈfræŋ.kə/", meaning: "A shared bridge language between speakers", example: "English serves as the global lingua franca in science and travel." },
      { word: "Articulate", phonetics: "/ɑːrˈtɪk.jə.lət/", meaning: "Expressing ideas clearly and effectively", example: "Speaking at a steady pace makes you sound more articulate." },
      { word: "Rapport", phonetics: "/ræpˈɔːr/", meaning: "Warm mutual understanding and connection", example: "Active listening builds instant rapport across cultures." }
    ],
    expressions: [
      { phrase: "Bridge the gap", meaning: "Connect two different groups or viewpoints", example: "Shared curiosity helps bridge the gap between cultures." },
      { phrase: "Lost in translation", meaning: "Meaning distorted when translated literally", example: "Some jokes get lost in translation, so explain the context!" }
    ],
    listeningScript: "Over eighty percent of English conversations worldwide happen between non-native speakers. Clarity, warmth, and active listening matter far more than accent.",
    listeningQuestions: [
      { q: "Who participates in over 80% of global English conversations?", options: ["Only British speakers", "Non-native speakers", "Radio hosts"], answer: "Non-native speakers" },
      { q: "What matters far more than accent?", options: ["Clarity, warmth, and active listening", "Speaking super fast", "Using rare words"], answer: "Clarity, warmth, and active listening" }
    ],
    speakingPrompt: "Share your perspective on what makes someone an effective global communicator in English."
  },
  // C1 (10 Lessons)
  { id: "c1-l1", level: "C1", number: 41, title: "Nuanced Debate & Rhetorical Precision", iconName: "Trophy", objective: "Construct sophisticated arguments, concede points gracefully, and refute counterarguments.",
    warmupQuestions: ["What distinguishes a persuasive, nuanced argument from a one-sided rant?", "How do skilled speakers concede a point without weakening their position?"],
    vocabulary: [
      { word: "Nuance", phonetics: "/ˈnjuː.ɑːns/", meaning: "Subtle shade of meaning or distinction", example: "Complex social policies require nuance rather than slogans." },
      { word: "Concede", phonetics: "/kənˈsiːd/", meaning: "Admit that a point is valid before countering", example: "While I concede that short-term costs are high, the long-term savings are undeniable." },
      { word: "Substantiate", phonetics: "/səbˈstæn.ʃi.eɪt/", meaning: "Provide solid evidence to support a claim", example: "Always substantiate bold predictions with empirical data." }
    ],
    expressions: [
      { phrase: "That begs the question...", meaning: "Raises an obvious further question", example: "If automation boosts output, that begs the question of how benefits are shared." },
      { phrase: "By the same token...", meaning: "In the same way / similarly", example: "Freedom brings opportunity; by the same token, it demands responsibility." }
    ],
    listeningScript: "While I concede that standardized exams offer measurable benchmarks, they rarely capture creative problem-solving or collaborative leadership.",
    listeningQuestions: [
      { q: "What advantage of standardized exams does the speaker concede?", options: ["They are fun", "They offer measurable benchmarks", "They teach creativity"], answer: "They offer measurable benchmarks" },
      { q: "What do standardized exams rarely capture?", options: ["Creative problem-solving", "Spelling", "Basic math"], answer: "Creative problem-solving" }
    ],
    speakingPrompt: "Argue both sides of a modern debate (e.g., universal basic income, space exploration, or screen-free schools) using 'While I concede...'."
  },
  { id: "c1-l2", level: "C1", number: 42, title: "Executive Storytelling & Strategic Vision", iconName: "Briefcase", objective: "Inspire stakeholders with high-level strategic narratives.",
    warmupQuestions: ["Why do great executives rely on metaphors and stories during major transitions?", "How do you frame setbacks as strategic turning points?"],
    vocabulary: [
      { word: "Paradigm shift", phonetics: "/ˈpær.ə.daɪm ʃɪft/", meaning: "Fundamental change in approach or assumptions", example: "Cloud computing triggered a total paradigm shift in enterprise software." },
      { word: "Catalyst", phonetics: "/ˈkæt.əl.ɪst/", meaning: "Something that precipitates rapid change", example: "Curiosity is often the catalyst for breakthrough innovation." },
      { word: "Resilience", phonetics: "/rɪˈzɪl.jəns/", meaning: "Capacity to recover quickly from adversity", example: "Organizational resilience depends on transparent communication." }
    ],
    expressions: [
      { phrase: "At a crossroads", meaning: "At a critical point requiring a major decision", example: "Traditional media stands at a technological crossroads." },
      { phrase: "Chart a new course", meaning: "Create a fresh strategic direction", example: "Rather than resisting change, we chose to chart a new course." }
    ],
    listeningScript: "Every industry eventually arrives at a crossroads. Those that treat disruption as a catalyst rather than a threat are the ones that chart a new course.",
    listeningQuestions: [
      { q: "How should successful industries treat disruption?", options: ["As a catalyst", "As a reason to quit", "By ignoring it"], answer: "As a catalyst" },
      { q: "What do they do as a result?", options: ["Chart a new course", "Close down", "Repeat old habits"], answer: "Chart a new course" }
    ],
    speakingPrompt: "Deliver an executive vision statement explaining how an organization or individual can turn a major challenge into a catalyst for growth."
  },
  { id: "c1-l3", level: "C1", number: 43, title: "Ethics in Science, Bioengineering & Tech", iconName: "Sparkles", objective: "Examine moral dilemmas in emerging technologies with precision.",
    warmupQuestions: ["Where should society draw ethical boundaries around genetic editing or AI?", "Can regulation keep pace with exponential technological progress?"],
    vocabulary: [
      { word: "Unintended consequences", phonetics: "/ˌʌn.ɪnˈten.dɪd/", meaning: "Unforeseen outcomes of an action", example: "Every transformative invention carries unintended consequences." },
      { word: "Precedent", phonetics: "/ˈpres.ɪ.dənt/", meaning: "An earlier event serving as a guide or rule", example: "International treaties set crucial ethical precedents." },
      { word: "Accountable", phonetics: "/əˈkaʊn.tə.bəl/", meaning: "Required to justify actions or decisions", example: "Developers must remain accountable for algorithmic fairness." }
    ],
    expressions: [
      { phrase: "A slippery slope", meaning: "A small step leading to worse outcomes", example: "Without clear oversight, data collection can become a slippery slope." },
      { phrase: "Strike a delicate balance", meaning: "Manage two competing priorities carefully", example: "Policymakers must strike a delicate balance between innovation and privacy." }
    ],
    listeningScript: "Breakthroughs in biotechnology promise to eradicate genetic diseases, yet society must strike a delicate balance between scientific freedom and ethical oversight.",
    listeningQuestions: [
      { q: "What do breakthroughs in biotechnology promise?", options: ["Cheaper flights", "To eradicate genetic diseases", "Faster cars"], answer: "To eradicate genetic diseases" },
      { q: "What two priorities must be balanced?", options: ["Speed and noise", "Scientific freedom and ethical oversight", "Cost and color"], answer: "Scientific freedom and ethical oversight" }
    ],
    speakingPrompt: "Analyze an ethical dilemma in modern technology and explain how society can strike a delicate balance."
  },
  { id: "c1-l4", level: "C1", number: 44, title: "Behavioral Economics & Human Irrationality", iconName: "Trophy", objective: "Discuss loss aversion, framing effects, and choice architecture.",
    warmupQuestions: ["Why do people fear losing $50 more than they enjoy gaining $50?", "How do stores or apps subtly influence our choices?"],
    vocabulary: [
      { word: "Loss aversion", phonetics: "/lɒs əˈvɜːr.ʒən/", meaning: "Tendency to prefer avoiding losses over acquiring gains", example: "Loss aversion explains why free trials convert so many subscribers." },
      { word: "Framing effect", phonetics: "/ˈfreɪ.mɪŋ ɪˈfekt/", meaning: "How presentation changes perception of identical facts", example: "'90% fat-free' sells better than '10% fat' due to the framing effect." },
      { word: "Nudge", phonetics: "/nʌdʒ/", meaning: "Subtle design choice guiding behavior without forcing", example: "Automatic enrollment acts as a gentle nudge toward retirement savings." }
    ],
    expressions: [
      { phrase: "Counterintuitive", meaning: "Contrary to common-sense expectation", example: "Offering fewer jam flavors actually increased sales—a counterintuitive finding." },
      { phrase: "Food for thought", meaning: "Something worth reflecting on carefully", example: "Behavioral economics offers fascinating food for thought for everyday decisions." }
    ],
    listeningScript: "Research in behavioral economics reveals that humans rarely act as purely rational calculators; subtle shifts in framing dramatically reshape our choices.",
    listeningQuestions: [
      { q: "How do humans rarely act according to behavioral economics?", options: ["As purely rational calculators", "Emotionally", "Socially"], answer: "As purely rational calculators" },
      { q: "What dramatically reshapes our choices?", options: ["Subtle shifts in framing", "Loud music", "Weather changes"], answer: "Subtle shifts in framing" }
    ],
    speakingPrompt: "Explain an example of the 'framing effect' or 'loss aversion' you have noticed in marketing or daily life."
  },
  { id: "c1-l5", level: "C1", number: 45, title: "Literature, Cinema & Cultural Critique", iconName: "Music", objective: "Critique narrative structure, symbolism, and artistic themes eloquently.",
    warmupQuestions: ["What distinguishes timeless cinema or literature from fleeting entertainment?", "How can a fictional story reveal deeper truths than a textbook?"],
    vocabulary: [
      { word: "Poignant", phonetics: "/ˈpɔɪ.njənt/", meaning: "Evoking a keen sense of sadness or reflection", example: "The final monologue was deeply poignant and understated." },
      { word: "Juxtaposition", phonetics: "/ˌdʒʌk.stə.pəˈzɪʃ.ən/", meaning: "Placing contrasting elements side by side", example: "The director's juxtaposition of silence and chaos heightened tension." },
      { word: "Allegory", phonetics: "/ˈæl.ə.ɡɔːr.i/", meaning: "Story carrying a hidden moral or political meaning", example: "Many classic sci-fi novels serve as sharp social allegories." }
    ],
    expressions: [
      { phrase: "Stand the test of time", meaning: "Remain admired and relevant for decades", example: "Great storytelling stands the test of time across generations." },
      { phrase: "Tour de force", meaning: "A masterful, extraordinary performance or work", example: "The lead actor delivered an absolute tour de force." }
    ],
    listeningScript: "What makes the film stand the test of time is its poignant exploration of memory and the striking juxtaposition between vibrant visuals and sparse dialogue.",
    listeningQuestions: [
      { q: "What theme does the film explore?", options: ["Space travel", "Memory", "Sports"], answer: "Memory" },
      { q: "What contrast is highlighted?", options: ["Vibrant visuals and sparse dialogue", "Fast cars and slow trains", "Day and night"], answer: "Vibrant visuals and sparse dialogue" }
    ],
    speakingPrompt: "Deliver a sophisticated 1-minute cultural review of a novel, film, or album that stood the test of time for you."
  },
  { id: "c1-l6", level: "C1", number: 46, title: "Diplomacy, Conflict Resolution & Mediation", iconName: "Globe", objective: "De-escalate tension and mediate high-stakes misunderstandings.",
    warmupQuestions: ["Why does active validation calm tense disagreements faster than logic?", "How do skilled mediators reframe adversarial language?"],
    vocabulary: [
      { word: "De-escalate", phonetics: "/ˌdiːˈes.kə.leɪt/", meaning: "Reduce the intensity of a conflict", example: "Lowering your vocal tone helps de-escalate heated discussions." },
      { word: "Common ground", phonetics: "/ˈkɒm.ən ɡraʊnd/", meaning: "Shared interests or beliefs between opposing sides", example: "Every successful mediation begins by identifying common ground." },
      { word: "Empathetic", phonetics: "/ˌem.pəˈθet.ɪk/", meaning: "Showing genuine understanding of another's feelings", example: "An empathetic summary proves you truly heard the other person." }
    ],
    expressions: [
      { phrase: "If I'm hearing you correctly...", meaning: "Paraphrase to confirm understanding", example: "If I'm hearing you correctly, timeline predictability is your top concern." },
      { phrase: "Olive branch", meaning: "Gesture of peace or reconciliation", example: "Extending an olive branch requires strength, not weakness." }
    ],
    listeningScript: "In high-stakes mediation, paraphrasing the other party's core concern before offering solutions builds immediate trust and uncovers common ground.",
    listeningQuestions: [
      { q: "What should a mediator do before offering solutions?", options: ["Paraphrase the other party's core concern", "Interrupt quickly", "Change the subject"], answer: "Paraphrase the other party's core concern" },
      { q: "What does this uncover?", options: ["Common ground", "New arguments", "Legal loopholes"], answer: "Common ground" }
    ],
    speakingPrompt: "Mediate a hypothetical workplace disagreement between two teammates using diplomatic, empathetic phrasing."
  },
  { id: "c1-l7", level: "C1", number: 47, title: "Philosophy of Happiness & Fulfillment", iconName: "Heart", objective: "Compare hedonic pleasure vs. eudaimonic purpose and meaning.",
    warmupQuestions: ["How do you distinguish temporary happiness from deep fulfillment?", "What role does gratitude play in long-term well-being?"],
    vocabulary: [
      { word: "Ephemeral", phonetics: "/ɪˈfem.ər.əl/", meaning: "Lasting for a very short time", example: "Material excitement is often surprisingly ephemeral." },
      { word: "Intrinsic", phonetics: "/ɪnˈtrɪn.zɪk/", meaning: "Belonging naturally; driven from within", example: "Intrinsic curiosity sustains lifelong mastery." },
      { word: "Serenity", phonetics: "/səˈren.ə.ti/", meaning: "State of calm, peaceful clarity", example: "Morning walks bring a quiet sense of serenity." }
    ],
    expressions: [
      { phrase: "In hindsight", meaning: "Looking back with the wisdom of experience", example: "In hindsight, my toughest challenges shaped my character most." },
      { phrase: "A sense of purpose", meaning: "Meaningful direction that motivates life", example: "Contributing to others fosters a lasting sense of purpose." }
    ],
    listeningScript: "While external achievements provide ephemeral bursts of pride, enduring fulfillment stems from meaningful relationships, intrinsic curiosity, and a sense of purpose.",
    listeningQuestions: [
      { q: "What kind of pride do external achievements provide?", options: ["Ephemeral bursts", "Permanent bliss", "None"], answer: "Ephemeral bursts" },
      { q: "What does enduring fulfillment stem from?", options: ["Meaningful relationships, curiosity, and purpose", "Luxury cars", "Fame"], answer: "Meaningful relationships, curiosity, and purpose" }
    ],
    speakingPrompt: "Reflect on what gives your life a genuine sense of purpose and how your definition of success has evolved."
  },
  { id: "c1-l8", level: "C1", number: 48, title: "Global Economics, Trade & Innovation Hubs", iconName: "Briefcase", objective: "Analyze supply chains, emerging markets, and entrepreneurship ecosystems.",
    warmupQuestions: ["What ingredients turn a city into a thriving startup ecosystem?", "How have digital tools leveled the playing field for global founders?"],
    vocabulary: [
      { word: "Ecosystem", phonetics: "/ˈiː.koʊˌsɪs.təm/", meaning: "Interconnected network supporting growth", example: "Universities, mentors, and investors anchor a healthy startup ecosystem." },
      { word: "Scalable", phonetics: "/ˈskeɪ.lə.bəl/", meaning: "Able to grow rapidly without proportional cost", example: "Digital education platforms are inherently scalable." },
      { word: "Bootstrapped", phonetics: "/ˈbuːt.stræpt/", meaning: "Built from scratch using personal revenue rather than venture capital", example: "Many profitable SaaS businesses are proudly bootstrapped." }
    ],
    expressions: [
      { phrase: "Level the playing field", meaning: "Create fair, equal opportunities for everyone", example: "High-speed internet has leveled the playing field for remote founders." },
      { phrase: "Punch above its weight", meaning: "Achieve far more than expected for its size", example: "Several small countries punch above their weight in tech exports." }
    ],
    listeningScript: "Cloud infrastructure and global payment rails have leveled the playing field, allowing bootstrapped founders anywhere to build scalable international companies.",
    listeningQuestions: [
      { q: "What has leveled the playing field for founders?", options: ["Cloud infrastructure and global payment rails", "Expensive real estate", "Paper mail"], answer: "Cloud infrastructure and global payment rails" },
      { q: "What kind of companies can they build from anywhere?", options: ["Scalable international companies", "Local bakeries only", "Paper mills"], answer: "Scalable international companies" }
    ],
    speakingPrompt: "Analyze an industry in your country that punches above its weight globally and explain why it succeeds."
  },
  { id: "c1-l9", level: "C1", number: 49, title: "Public Speaking Mastery & Impromptu Fluency", iconName: "Mic", objective: "Speak spontaneously on abstract topics with poise and structure.",
    warmupQuestions: ["How do you organize your thoughts in 5 seconds before answering an unexpected question?", "Why are strategic pauses more powerful than filler words?"],
    vocabulary: [
      { word: "Poise", phonetics: "/pɔɪz/", meaning: "Graceful, self-assured composure under pressure", example: "She answered every tough question with remarkable poise." },
      { word: "Concise", phonetics: "/kənˈsaɪs/", meaning: "Expressing much in few, clear words", example: "A concise conclusion leaves a stronger impression than rambling." },
      { word: "Cadence", phonetics: "/ˈkeɪ.dəns/", meaning: "Rhythmic flow and modulation of speech", example: "Varying your vocal cadence keeps listeners engaged." }
    ],
    expressions: [
      { phrase: "Less is more.", meaning: "Simplicity and clarity create greater impact", example: "When delivering a keynote, remember that less is more." },
      { phrase: "Think on your feet", meaning: "React and speak intelligently without preparation", example: "Live Q&A sessions train you to think on your feet." }
    ],
    listeningScript: "Great speakers embrace silence. Replacing filler words with a deliberate two-second pause projects authority, poise, and intellectual clarity.",
    listeningQuestions: [
      { q: "What should replace filler words?", options: ["A deliberate two-second pause", "Speaking faster", "Coughing"], answer: "A deliberate two-second pause" },
      { q: "What does that pause project?", options: ["Authority, poise, and clarity", "Uncertainty", "Forgetfulness"], answer: "Authority, poise, and clarity" }
    ],
    speakingPrompt: "Impromptu Challenge: Speak for 60 seconds with zero filler words on 'Why curiosity is more important than certainty'."
  },
  { id: "c1-l10", level: "C1", number: 50, title: "Graduation Capstone: Your Global English Voice", iconName: "Award", objective: "Synthesize your fluency, personality, and future vision in a capstone speech.",
    warmupQuestions: ["Looking back across your English journey, what milestone makes you proudest?", "How will you continue using English in your life and career?"],
    vocabulary: [
      { word: "Milestone", phonetics: "/ˈmaɪl.stoʊn/", meaning: "Significant stage or achievement in development", example: "Reaching Lesson 50 is a monumental fluency milestone!" },
      { word: "Articulation", phonetics: "/ɑːrˌtɪk.jəˈleɪ.ʃən/", meaning: "Clear expression of complex ideas", example: "Your articulation and confidence have grown tremendously." },
      { word: "Trajectory", phonetics: "/trəˈdʒek.tər.i/", meaning: "Path of ongoing progress and growth", example: "Keep up this upward trajectory every single week." }
    ],
    expressions: [
      { phrase: "The world is your oyster.", meaning: "You have endless opportunities ahead", example: "With fluent English, the world is truly your oyster!" },
      { phrase: "Sky's the limit.", meaning: "There are no boundaries to what you can achieve", example: "Keep speaking boldly—the sky's the limit!" }
    ],
    listeningScript: "Congratulations on reaching the Teacher Bruno Academy Capstone! Language is not merely grammar—it is a bridge to new friendships, global opportunities, and your most confident self.",
    listeningQuestions: [
      { q: "What is language compared to in the capstone message?", options: ["A bridge to friendships and opportunities", "A math equation", "A dictionary"], answer: "A bridge to friendships and opportunities" },
      { q: "Which lesson milestone is celebrated?", options: ["Lesson 10", "Lesson 25", "Lesson 50 Capstone"], answer: "Lesson 50 Capstone" }
    ],
    speakingPrompt: "Deliver your Graduation Capstone Speech! Share how English has changed your perspective and what you plan to achieve next."
  }
];

// filter(Boolean): stray double commas create undefined holes in the
// blueprints array; Array.find visits holes and reading .id throws,
// breaking student login. Never let a hole into LESSONS.
const LESSONS = LESSON_BLUEPRINTS.filter(Boolean).map((bp, idx) => ({
  ...bp,
  defaultLocked: idx > 1
}));

const INITIAL_STUDENTS = [
  {
    id: "stu-1",
    name: "Ana Clara",
    level: "A1",
    pin: "",
    activeLessonId: "a1-l1",
    unlockedLessons: ["a1-l1"],
    completedLessons: [],
    lessonGrades: {},
    homeworkLessons: ["a1-l1"],
    xp: 120,
    streak: 4,
    submissions: [],
    mistakeBank: []
  },
  {
    id: "stu-2",
    name: "Gabriel Santos",
    level: "B1",
    pin: "",
    activeLessonId: "b1-l1",
    unlockedLessons: ["a1-l1", "a1-l2", "b1-l1", "b1-l2"],
    completedLessons: ["a1-l1"],
    lessonGrades: { "a1-l1": 92 },
    homeworkLessons: ["b1-l1"],
    xp: 340,
    streak: 7,
    submissions: [],
    mistakeBank: []
  }
];

// ============================================================================
// SPEAKING RECORDER CARD COMPONENT
// ============================================================================
const buildSpeakingTipForPrompt = (promptQuestion, level = "A1", lesson = null) => {
  const q = String(promptQuestion || "").toLowerCase();
  if (q.includes("introduce yourself")) {
    return {
      tip: "Start with a warm greeting, state your name and hometown, mention your job or studies, and finish with one hobby you love.",
      starter: "Hi! My name is [Your Name], and I'm originally from [City]. I work as a [Job], and in my spare time I really enjoy [Hobby]."
    };
  }
  if ((q.includes("café") || q.includes("order")) && /coffee|caf/i.test(lesson?.title || "")) {
    return {
      tip: "Use polite phrases like 'Can I get...' or 'I'd like...', specify the size or details, and end with 'please' and 'could we have the check?'",
      starter: "Hi! Can I get a medium iced latte and a toasted bagel, please? Also, could we have the check when you have a moment?"
    };
  }
  if (q.includes("tuesday") || q.includes("wake up") || q.includes("routine")) {
    return {
      tip: "Use time expressions ('around 7:00', 'first thing in the morning', 'in the evening') and connect your actions with 'then' and 'after that'.",
      starter: "On a typical Tuesday, I wake up around 7:00 AM. First thing in the morning, I make coffee, and then I start working at 8:30."
    };
  }
  if (q.includes("family") || q.includes("best friend")) {
    return {
      tip: "Name the person, explain your relationship, and describe two personality traits with an example of what you enjoy doing together.",
      starter: "My best friend is [Name]. We get along really well because they are easygoing and have a great sense of humor."
    };
  }
  if (q.includes("directions") || q.includes("front door")) {
    return {
      tip: "Use clear step-by-step landmarks: 'walk straight for two blocks', 'turn left/right at the corner', and 'it's right across from / next to...'",
      starter: "When you leave my front door, turn right and walk straight for two blocks. The café is right next to the park—you can't miss it!"
    };
  }
  if (q.includes("say \"") && q.includes("use it in your own sentence")) {
    const match = promptQuestion.match(/Say "([^"]+)"/);
    const targetWord = match ? match[1] : "the word";
    return {
      tip: `Pronounce "${targetWord}" slowly and clearly first, pause for one second, then put it inside a complete everyday sentence.`,
      starter: `${targetWord}. In my daily life, I use "${targetWord}" when I talk about my routine with friends.`
    };
  }
  if (q.includes("spoken sentence using")) {
    const match = promptQuestion.match(/using "([^"]+)"/);
    const targetExpr = match ? match[1] : "the expression";
    return {
      tip: `Imagine a real situation with a friend or coworker and weave "${targetExpr}" naturally into a 1–2 sentence story.`,
      starter: `Yesterday I was talking to my friend, and I told them, "${targetExpr}" because it fit the moment perfectly!`
    };
  }
  if (q.includes("summarize what you heard")) {
    return {
      tip: "Don't worry about memorizing every single word—share the main idea, who was speaking, and 1 or 2 key details you remember.",
      starter: "In the audio, the speaker talked about their daily plans and mentioned two important details..."
    };
  }
  if (q.includes("if i could")) {
    return {
      tip: "Use the structure 'If I could [verb], I would [verb]...' and give one vivid reason why that dream would be exciting.",
      starter: "If I could travel anywhere right now, I would fly to Japan because I've always wanted to try authentic street food there."
    };
  }
  if (lesson) {
    const words = (lesson.vocabulary || []).map((v) => v.word).slice(0, 3).join(", ");
    const expr = (lesson.expressions || [])[0]?.phrase;
    return {
      tip: `Stay on this lesson — "${lesson.title}". Aim for 2–3 clear sentences (${level}) using its words${words ? ` (${words})` : ""}${expr ? ` and expressions like "${expr}"` : ""}.`,
      starter: expr ? `${expr} ...` : `In this lesson, "${lesson.title}", I can say...`
    };
  }
  return {
    tip: `Aim for 2–3 clear, complete sentences at a calm, steady pace (${level} level). Use linking words like 'because', 'for example', and 'also' to sound natural!`,
    starter: "In my opinion, this is really interesting because... For example, in my daily life I usually..."
  };
};

const SpeakingRecorderCard = ({
  promptTitle,
  promptQuestion,
  lessonId,
  level,
  onSaveSubmission,
  onPlayVoice,
  existingSubmissions = [],
  hideGuidance = false,
  hidePrompt = false,
  evaluationMode = "answer",
  xpReward = 30,
  submissionKind = null,
  reviewItemId = null,
  onGraded = null
}) => {
  const myPreviousAnswers = (existingSubmissions || []).filter(
    (s) => s.promptQuestion === promptQuestion && s.promptTitle === promptTitle
  );
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState(null);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);

  const guidance = useMemo(
    () => buildSpeakingTipForPrompt(promptQuestion, level, LESSONS.find((l) => l.id === lessonId)),
    [promptQuestion, level, lessonId]
  );

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  useEffect(() => {
    setSubmittedResult(null);
    setRecordedUrl(null);
    setRecordedBlob(null);
    setRecordSeconds(0);
  }, [promptQuestion, lessonId]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
        setRecordedBlob(blob);
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setIsRecording(true);
      setRecordedUrl(null);
      setRecordedBlob(null);
      setSubmittedResult(null);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev + 1 >= 60) {
            // Friendly 60s cap: auto-stop so answers stay focused (and cheap to grade).
            setTimeout(() => handleStopRecording(), 0);
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleSendToTeacher = async () => {
    if (!recordedBlob) return;
    setIsEvaluating(true);
    let audioDataUrl = null;
    let universalWavUrl = recordedUrl;
    let cleanWavBlob = recordedBlob;
    try {
      cleanWavBlob = await convertAudioBlobToUniversalWav(recordedBlob);
      universalWavUrl = URL.createObjectURL(cleanWavBlob);
      const b64 = await blobToBase64(cleanWavBlob);
      audioDataUrl = `data:audio/wav;base64,${b64}`;
    } catch (e) {
      try {
        const b64Fallback = await blobToBase64(recordedBlob);
        audioDataUrl = `data:${recordedBlob.type || "audio/webm"};base64,${b64Fallback}`;
      } catch (err) {
        audioDataUrl = null;
      }
    }
    const aiEvaluation = await evaluateStudentAudioWithGemini(
      cleanWavBlob,
      promptQuestion,
      level,
      evaluationMode,
      lessonContextForGrader(LESSONS.find((l) => l.id === lessonId))
    );
    setIsEvaluating(false);
    // Re-record cycle: XP rewards IMPROVEMENT over the student's previous
    // best on this same prompt, not just the first score.
    const prevBest = myPreviousAnswers.reduce(
      (m, x) => Math.max(m, Number(x.aiEvaluation?.score) || 0), 0);
    const newScore = Number(aiEvaluation?.score) || 0;
    const improvement = prevBest > 0 ? newScore - prevBest : 0;
    const improvementXp = improvement > 0 ? Math.min(20, Math.max(5, Math.round(improvement / 2))) : 0;
    const submissionEntry = {
      id: `sub-${Date.now()}`,
      lessonId,
      promptTitle: promptTitle || "Speaking Response",
      promptQuestion,
      audioUrl: universalWavUrl,
      audioDataUrl,
      durationSeconds: recordSeconds,
      submittedAt: new Date().toLocaleString(),
      submittedAtIso: new Date().toISOString(),
      aiEvaluation,
      xpReward: xpReward + improvementXp,
      improvement,
      prevBestScore: prevBest || null,
      kind: submissionKind,
      reviewItemId
    };
    if (onSaveSubmission) {
      onSaveSubmission(submissionEntry);
    }
    if (onGraded) onGraded(submissionEntry);
    setSubmittedResult(submissionEntry);
    setRecordedUrl(null);
    setRecordedBlob(null);
  };

  return (
    <div className="space-y-3">
      {promptQuestion && !hidePrompt && (
        <div className="bg-[#0E234B]/5 border border-[#0E234B]/15 rounded-xl p-3.5 space-y-2 text-xs sm:text-sm text-[#0E234B]">
          <p className="font-bold">Prompt: "{promptQuestion}"</p>
          {!hideGuidance && (
          <div className="bg-amber-50/90 border border-[#FFC72C] rounded-xl p-3 space-y-1.5 text-xs">
            <p className="font-extrabold text-[#0E234B]">
              💡 Tip on What to Say: <span className="font-medium text-slate-700">{guidance.tip}</span>
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
              <p className="text-slate-700 italic">
                <strong className="not-italic text-[#0E234B]">Example Starter:</strong> "{guidance.starter}"
              </p>
              {onPlayVoice && (
                <button
                  type="button"
                  onClick={() => onPlayVoice(guidance.starter, `tip-starter-${lessonId}-${promptTitle}`)}
                  className="px-2.5 py-1 rounded-lg bg-[#0E234B] text-[#FFC72C] text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 self-start sm:self-center"
                >
                  <Volume2 className="w-3 h-3" /> Hear Example (AI)
                </button>
              )}
            </div>
          </div>
          )}
        </div>
      )}


      {myPreviousAnswers.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
          <p className="text-sm font-black text-emerald-800 flex items-center gap-2">
            ✅ You already answered this — your work is saved here forever
          </p>
          {myPreviousAnswers.map((sub) => (
            <div key={sub.id} id={`answer-${sub.id}`} className="bg-white rounded-xl border border-emerald-100 p-3.5 space-y-2 text-left scroll-mt-24">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#0E234B]">🎙️ Your recording • {sub.submittedAt}</span>
                {sub.aiEvaluation && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">
                    AI Score: {sub.aiEvaluation.score}/100
                  </span>
                )}
              </div>
              <StudentAudioPlayer audioDataUrl={sub.audioDataUrl} audioUrl={sub.audioUrl} className="h-9 w-full max-w-md" />
              {sub.aiEvaluation && (
                <div className="text-xs space-y-1 text-slate-600">
                  {sub.aiEvaluation.transcript && (
                    <p><strong className="text-slate-700">You said:</strong> "{sub.aiEvaluation.transcript}"</p>
                  )}
                  {sub.aiEvaluation.feedback && <p>{sub.aiEvaluation.feedback}</p>}
                  {sub.aiEvaluation.correctedSentence && (
                    <p className="text-emerald-700 font-semibold">✨ Even better: "{sub.aiEvaluation.correctedSentence}"</p>
                  )}
                </div>
              )}
              {sub.teacherFeedback ? (
                <div className="bg-[#0E234B] text-white p-3 rounded-xl space-y-1.5">
                  <p className="text-[11px] font-extrabold text-[#FFC72C]">
                    🎧 Teacher Bruno replied ({sub.teacherFeedback.sentAt})
                  </p>
                  <p className="text-xs text-blue-100">{sub.teacherFeedback.note}</p>
                  {sub.teacherFeedback.audioDataUrl && (
                    <StudentAudioPlayer audioDataUrl={sub.teacherFeedback.audioDataUrl} className="h-8 w-full max-w-md" />
                  )}
                </div>
              ) : (
                <p className="text-[11px] font-bold text-slate-400">⏳ Waiting for Teacher Bruno's voice reply…</p>
              )}
            </div>
          ))}
          <p className="text-[11px] font-bold text-emerald-700">Want to improve? Record again below — your newest attempt replaces the old one.</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col items-center text-center space-y-4">
        {!isRecording && !recordedUrl && !submittedResult && (
          <>
            <p className="text-sm text-slate-600 max-w-md">
              Click the microphone button below, speak clearly in English, and send your audio to Teacher Bruno for instant AI grading & XP!
            </p>
            <button
              type="button"
              onClick={handleStartRecording}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-extrabold text-sm shadow-lg shadow-rose-200 transition-all"
            >
              <Mic className="w-5 h-5" /> Record My Answer
            </button>
          </>
        )}

        {isRecording && (
          <div className="w-full max-w-md space-y-3">
            <div className="flex items-center justify-center gap-2 text-rose-600 font-extrabold text-sm">
              <span className="w-3 h-3 rounded-full bg-rose-600 animate-ping" />
              Recording... {formatTimer(recordSeconds)} / 01:00
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${recordSeconds >= 50 ? "bg-rose-500" : "bg-[#FFC72C]"}`}
                style={{ width: `${Math.min(100, (recordSeconds / 60) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] font-bold text-slate-500">
              {recordSeconds >= 50
                ? "Almost there — wrap up your idea! 🎯"
                : "Aim for 30–60 seconds. Short and clear wins!"}
            </p>
            <button
              type="button"
              onClick={handleStopRecording}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0E234B] hover:bg-[#16387d] text-white font-bold text-sm shadow-md"
            >
              <Square className="w-4 h-4" /> Stop Recording
            </button>
          </div>
        )}

        {!isRecording && recordedUrl && (
          <div className="w-full space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Recorded ({formatTimer(recordSeconds)})
              </div>
              <audio controls src={recordedUrl} className="h-9 w-full max-w-full sm:w-64" />
              <button
                type="button"
                onClick={handleStartRecording}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-rose-600 px-3 py-1.5 rounded-lg hover:bg-rose-50"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Re-record
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSendToTeacher}
                disabled={isEvaluating}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-sm shadow-md transition-all"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="w-4 h-4" /> AI Evaluating Pronunciation & Grammar...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Submit & Get AI Feedback (+{xpReward} XP)
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {!isRecording && !recordedUrl && submittedResult && (
          <div className="w-full text-left space-y-3">
            {/* Replayable Student Audio Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-2 text-xs font-black text-[#0E234B]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Your Recording ({formatTimer(submittedResult.durationSeconds)}) — Listen Again:</span>
              </div>
              <StudentAudioPlayer
                audioDataUrl={submittedResult.audioDataUrl}
                audioUrl={submittedResult.audioUrl}
                className="h-9 w-full sm:w-64"
              />
            </div>

            {/* AI Feedback & Improvement Tips Directly Below Audio */}
            {submittedResult.aiEvaluation && (
              <div className="bg-gradient-to-br from-[#0E234B]/5 via-white to-emerald-50/60 border-2 border-[#0E234B]/20 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-[#0E234B] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" /> AI Coach Feedback & How to Improve
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black">
                    Score: {submittedResult.aiEvaluation.score}/100
                  </span>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs space-y-2.5">
                  <p className="font-bold text-slate-700">
                    🎙️ What AI Heard You Say:{" "}
                    <span className="font-normal text-slate-600 italic">
                      "{submittedResult.aiEvaluation.transcript}"
                    </span>
                  </p>
                  {submittedResult.aiEvaluation.whatWentWell && (
                    <p className="text-emerald-800 bg-emerald-50/80 border border-emerald-200 px-3 py-2 rounded-lg leading-relaxed">
                      <strong>✅ What You Did Well:</strong>{" "}
                      {submittedResult.aiEvaluation.whatWentWell}
                    </p>
                  )}
                  <p className="text-slate-800 bg-amber-50/70 border border-amber-200 px-3 py-2 rounded-lg leading-relaxed">
                    <strong>🚀 Your ONE focus fix:</strong>{" "}
                    {submittedResult.aiEvaluation.feedback}
                  </p>
                  {(submittedResult.aiEvaluation.focusCorrections || []).length > 0 && (
                    <ul className="text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg space-y-1">
                      {submittedResult.aiEvaluation.focusCorrections.slice(0, 2).map((c, i) => (
                        <li key={i}>🎯 {c}</li>
                      ))}
                    </ul>
                  )}
                  {submittedResult.prevBestScore != null && (
                    <p className={`px-3 py-2 rounded-lg font-bold ${submittedResult.improvement > 0 ? "text-emerald-800 bg-emerald-50 border border-emerald-200" : "text-slate-600 bg-slate-50 border border-slate-200"}`}>
                      {submittedResult.improvement > 0
                        ? `📈 You improved ${submittedResult.improvement} points (was ${submittedResult.prevBestScore}) — bonus XP for the re-record!`
                        : `Previous best: ${submittedResult.prevBestScore}. Listen to the model below, compare, and re-record fixing ONE thing.`}
                    </p>
                  )}
                  {submittedResult.aiEvaluation.correctedSentence && (
                    <div className="pt-2 mt-1 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="text-[#0E234B] font-extrabold">
                        ✨ Better / Native-Sounding Version: "{submittedResult.aiEvaluation.correctedSentence}"
                      </p>
                      {!hideGuidance && onPlayVoice && (
                        <button
                          type="button"
                          onClick={() =>
                            onPlayVoice(
                              submittedResult.aiEvaluation.correctedSentence,
                              `ai-better-${submittedResult.id}`
                            )
                          }
                          className="px-3 py-1.5 rounded-xl bg-[#0E234B] text-[#FFC72C] text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 self-start sm:self-center"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Hear Native Version (AI)
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Try Again Prompt — practice only. Final Test (hideGuidance):
                    no tip language, just a neutral record-again option. */}
                {!hideGuidance ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <p className="text-xs font-extrabold text-[#0E234B]">
                    🔁 Step 4 — Re-record: listen to the model, compare with yours, fix ONE thing, and speak again. Improvement earns bonus XP!
                  </p>
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Re-record & Improve!
                  </button>
                </div>
                ) : (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E234B] hover:bg-[#16387d] text-[#FFC72C] text-xs font-extrabold shadow-sm shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Record Again
                  </button>
                </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================


const VAPID_PUBLIC_KEY = "BCX7RTRDK5AfhpPxM5ujqk8_xyTBz9hPdjd8zONdP7AqSMGgYFgq7_ODn0VCmW7FXF-ZTS0Nl1DobWVJjmZuXng";
const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
};
const sendPushToStudent = (student, title, body) => {
  if (!student || !student.pushSubscription) return;
  fetch("/api/push", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: student.pushSubscription, title, body })
  }).catch(() => {});
};

// The 20 personal questions are the FINAL TEST of each lesson and count
// toward the certificate, together with the warm-up questions.
const getPersonalTestProgress = (student, lesson) => {
  const subs = (student.submissions || []).filter(
    (s) => s.lessonId === lesson.id && String(s.promptTitle || "").startsWith("My 20 Questions")
  );
  const titles = new Set(subs.map((s) => s.promptTitle));
  const answered = Math.min(20, titles.size);
  return { answered, total: 20, isComplete: answered >= 20 };
};

// A lesson only counts as done when EVERY warm-up question was answered.
const getLessonQuestionProgress = (student, lesson) => {
  const questions = lesson.warmupQuestions || [];
  const subs = (student.submissions || []).filter((s) => s.lessonId === lesson.id);
  const answered = questions.filter((q, idx) =>
    subs.some((s) => s.promptQuestion === q || s.promptTitle === `Warm-Up Question #${idx + 1}`)
  ).length;
  return { answered, total: questions.length, isComplete: questions.length > 0 && answered === questions.length };
};

// Combined lesson completion: warm-up + Final Test (20 personal questions).
// Grandfathering: a lesson already in completedLessons (earned before the
// Final Test existed) stays complete forever — never retroactively revoked.
const getLessonCompletion = (student, lesson) => {
  const warmup = getLessonQuestionProgress(student, lesson);
  const finalTest = getPersonalTestProgress(student, lesson);
  const grandfathered = (student.completedLessons || []).includes(lesson.id);
  const isComplete = grandfathered || (warmup.isComplete && finalTest.isComplete);
  const total = warmup.total + finalTest.total;
  const answered = isComplete && grandfathered && !(warmup.isComplete && finalTest.isComplete)
    ? total
    : warmup.answered + finalTest.answered;
  return { warmup, finalTest, grandfathered, isComplete, answered, total };
};


const BADGE_ICONS = { mic: Mic, user: UserCheck, zap: Zap, trophy: Trophy, flame: Flame, cap: GraduationCap, star: Star, sun: SunIcon, moon: MoonIcon };

const LessonStars = ({ stars, className = "w-3.5 h-3.5" }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${stars} of 3 stars`}>
    {[1, 2, 3].map((n) => (
      <Star key={n} className={`${className} ${n <= stars ? "text-[#FFC72C] fill-[#FFC72C]" : "text-slate-300"}`} />
    ))}
  </span>
);

const DailyGoalRing = ({ count, goal }) => {
  const pct = Math.min(1, goal > 0 ? count / goal : 0);
  const r = 26;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative w-16 h-16 shrink-0" aria-label={`Daily goal ${count} of ${goal}`}>
      <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#E2E8F0" strokeWidth="7" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={pct >= 1 ? "#059669" : "#FFC72C"} strokeWidth="7"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)}
          style={{ transition: "stroke-dashoffset .7s ease" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-sm font-black text-[#0E234B]">{Math.min(count, goal)}/{goal}</span>
        <span className="text-[8px] font-extrabold uppercase tracking-wide text-slate-400 mt-0.5">today</span>
      </div>
    </div>
  );
};

// Tasteful navy/yellow celebration (dots + rings, no star confetti).
const CelebrationOverlay = ({ celebration, onClose }) => {
  if (!celebration) return null;
  const pieces = Array.from({ length: 28 }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    delay: `${(i % 7) * 0.12}s`,
    size: 6 + (i % 3) * 3,
    color: i % 3 === 0 ? "#0E234B" : i % 3 === 1 ? "#FFC72C" : "#FFFFFF",
    round: i % 2 === 0
  }));
  return (
    <div className="fixed inset-0 z-[80] bg-[#0E234B]/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden" onClick={onClose}>
      <style>{`@keyframes tb-fall{0%{transform:translateY(-10vh) rotate(0deg);opacity:1}100%{transform:translateY(110vh) rotate(340deg);opacity:.9}}@keyframes tb-pop{0%{transform:scale(.8);opacity:0}60%{transform:scale(1.04)}100%{transform:scale(1);opacity:1}}`}</style>
      {pieces.map((pc, i) => (
        <span key={i} className="absolute top-0 pointer-events-none" style={{
          left: pc.left, width: pc.size, height: pc.size, background: pc.color,
          borderRadius: pc.round ? "9999px" : "2px",
          animation: `tb-fall 2.6s ease-in ${pc.delay} both`
        }} />
      ))}
      <div className="relative bg-[#0E234B] text-white border-2 border-[#FFC72C] rounded-3xl px-8 py-7 text-center shadow-2xl max-w-sm w-full" style={{ animation: "tb-pop .45s ease both" }} onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#FFC72C] text-[#0E234B] flex items-center justify-center">
          <Trophy className="w-8 h-8" />
        </div>
        <h3 className="mt-3 text-xl font-black text-[#FFC72C]">{celebration.title}</h3>
        <p className="mt-1 text-sm font-bold text-blue-100">{celebration.body}</p>
        <button type="button" onClick={onClose} className="mt-4 px-6 py-2.5 rounded-xl bg-[#FFC72C] hover:bg-yellow-300 text-[#0E234B] text-sm font-black active:scale-95 transition-all">
          Keep Going!
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// TEACHER BRUNO LINKS PAGE — our own Linktree, no ads, our identity
// ============================================================================
const LinksPage = () => {
  const links = [
    {
      label: "Matrícula 2027",
      sub: "Garanta sua vaga — turmas começam 18 de janeiro",
      href: "/matricula",
      icon: ClipboardCheck,
      primary: true
    },
    {
      label: "Saiba como tudo funciona e os locais",
      sub: "Método, turmas, horários e valores — toque e descubra",
      href: "/panfleto",
      icon: Sparkles
    },
    {
      label: "Fale comigo no WhatsApp",
      sub: "Tire dúvidas e garanta sua vaga 2027",
      href: "https://wa.me/5584998158863",
      icon: MessageCircle
    },
    {
      label: "Vamos conhecer seu filho melhor",
      sub: "Formulário das turmas infantis 2027",
      href: "https://docs.google.com/forms/d/e/1FAIpQLSdC3YdqhB5hLyNXPc6VckED3iuryHX0Ed6EOoSbinO3kIWvog/viewform",
      icon: Users
    },
    {
      label: "Plataforma de inglês para adultos",
      sub: "Área do aluno — lições, áudios e certificados",
      href: "/",
      icon: GraduationCap
    },
    {
      label: "@teacherbrunocutrim no Instagram",
      sub: "Dicas, bastidores e novidades das turmas",
      href: "https://instagram.com/teacherbrunocutrim",
      icon: InstagramIcon
    }
  ];
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#0E234B] text-white relative flex flex-col">
      <TeacherBrunoBrandWaves subtle />
      <main className="relative z-10 w-full max-w-md mx-auto px-5 pt-10 pb-8 flex flex-col items-center flex-1">
        <TeacherBrunoLogo className="h-36 sm:h-44" />
        <p className="mt-3 text-center text-sm sm:text-base text-blue-100 font-semibold leading-relaxed">
          Inglês para crianças e adultos em Mossoró
          <br />
          <span className="text-[#FFC72C] font-extrabold">13 anos nos EUA • 15 anos de sala de aula</span>
        </p>
        <div className="w-full mt-8 space-y-3.5">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className={
                link.primary
                  ? "flex items-center gap-4 w-full px-5 py-4 rounded-2xl bg-[#FFC72C] text-[#0E234B] shadow-xl hover:bg-amber-300 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  : "flex items-center gap-4 w-full px-5 py-4 rounded-2xl bg-white/10 border border-white/25 text-white backdrop-blur-sm hover:bg-white/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
              }
            >
              <span className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${link.primary ? "bg-[#0E234B] text-[#FFC72C]" : "bg-[#FFC72C]/20 text-[#FFC72C]"}`}>
                <link.icon className="w-5 h-5" />
              </span>
              <span className="min-w-0 text-left">
                <span className="block font-black text-[15px] leading-tight">{link.label}</span>
                <span className={`block text-xs mt-0.5 ${link.primary ? "text-[#0E234B]/70 font-bold" : "text-blue-200"}`}>
                  {link.sub}
                </span>
              </span>
              <ArrowRight className="w-5 h-5 ml-auto shrink-0" />
            </a>
          ))}
        </div>
        <p className="mt-auto pt-10 text-[11px] font-bold text-blue-300/80 text-center">
          Turmas 2027 começam 18 de janeiro • Mossoró/RN
        </p>
      </main>
    </div>
  );
};

export default function App() {
  if (typeof window !== "undefined" && window.location.pathname.replace(/\/$/, "") === "/links") {
    return <LinksPage />;
  }
  const [authSession, setAuthSession] = useState(null); // null | 'student' | 'teacher'
  const [loginRoleTab, setLoginRoleTab] = useState("student");
  const [loginStudentName, setLoginStudentName] = useState("");
  const [loginStudentPin, setLoginStudentPin] = useState("");
  const [loginTeacherEmail, setLoginTeacherEmail] = useState("srcutrim@gmail.com");
  const [loginTeacherPassword, setLoginTeacherPassword] = useState("");
  const [leagueStudents, setLeagueStudents] = useState([]);
  const [loginError, setLoginError] = useState("");
  const [showPasswordInput, setShowPasswordInput] = useState(false);

  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const persistInFlightRef = useRef(0);
  const audioDocCacheRef = useRef({});
  // Safe-save state: last synced snapshot per student (merge baseline),
  // students with unsaved/failed changes (poll must not overwrite them),
  // and a per-student queue so saves never race each other.
  const syncedBaselineRef = useRef({});
  const pendingSaveRef = useRef(new Set());
  const persistQueueRef = useRef({});
  const [saveToast, setSaveToast] = useState(null);
  useEffect(() => {
    if (!saveToast) return;
    const t = setTimeout(() => setSaveToast(null), 3500);
    const dismiss = () => setSaveToast(null);
    window.addEventListener("pointerdown", dismiss);
    return () => { clearTimeout(t); window.removeEventListener("pointerdown", dismiss); };
  }, [saveToast]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(
    typeof Notification !== "undefined" && Notification.permission === "granted"
  );
  const enablePushNotifications = async () => {
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        setSaveToast("Install the app first to enable notifications.");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return;
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });
      const subJson = subscription.toJSON();
      setStudents((prev) =>
        prev.map((stu) => {
          if (stu.id !== activeStudent.id) return stu;
          const updated = { ...stu, pushSubscription: subJson };
          persistStudentToCloud(updated);
          return updated;
        })
      );
      setPushEnabled(true);
      setSaveToast("🔔 Notifications on! Teacher Bruno will ping you here.");
    } catch (e) {
      setSaveToast("Could not enable notifications on this device.");
    }
  };
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installDismissed, setInstallDismissed] = useState(() => {
    try { return localStorage.getItem("tb-install-dismissed") === "1"; } catch (e) { return false; }
  });
  const isStandaloneApp =
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true);
  const isIOSDevice =
    typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);
  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);
  const [selectedStudentId, setSelectedStudentId] = useState("stu-1");
  const [customGeminiKey, setCustomGeminiKey] = useState("");
  const [cloudSyncStatus, setCloudSyncStatus] = useState("connecting");

  const [selectedLevelFilter, setSelectedLevelFilter] = useState("A1");
  const [currentLessonId, setCurrentLessonId] = useState("a1-l1");
  const [activeTab, setActiveTab] = useState("warmup");
  const [selectedVoice, setSelectedVoice] = useState("Aoede");
  const [playingTextId, setPlayingTextId] = useState(null);
  const [loadingAudioState, setLoadingAudioState] = useState(null); // { id, percent }
  const [ttsWarning, setTtsWarning] = useState(null);
  const [xpToast, setXpToast] = useState(null);
  const [celebration, setCelebration] = useState(null);

  // Quiz & Practice States
  const [quizSelections, setQuizSelections] = useState({});
  const [practiceInput, setPracticeInput] = useState("");
  const [practiceCompleted, setPracticeCompleted] = useState(false);
  const [practiceAiFeedback, setPracticeAiFeedback] = useState(null);
  const [isCheckingDraft, setIsCheckingDraft] = useState(false);

  // Speaking Studio Sub-Modes
  const [studioMode, setStudioMode] = useState("recorder"); // 'recorder' | 'roleplay' | 'speed' | 'shadowing' | 'fixit'
  const [roleplayHistory, setRoleplayHistory] = useState([]);
  const [isRoleplayRecording, setIsRoleplayRecording] = useState(false);
  const [isRoleplayThinking, setIsRoleplayThinking] = useState(false);
  const roleplayRecorderRef = useRef(null);
  const roleplayChunksRef = useRef([]);

  // 15-Second Speed Challenge States
  const [speedPromptIdx, setSpeedPromptIdx] = useState(0);
  const [speedTimer, setSpeedTimer] = useState(15);
  const [isSpeedRunning, setIsSpeedRunning] = useState(false);
  const speedIntervalRef = useRef(null);

  // Teacher Dashboard States
  const [teacherSubTab, setTeacherSubTab] = useState("students"); // 'students' | 'progress' | 'lessons' | 'submissions' | 'homework'
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentLevel, setNewStudentLevel] = useState("A1");
  const [newStudentPin, setNewStudentPin] = useState("1234");
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editStudentDraft, setEditStudentDraft] = useState({
    name: "",
    level: "A1",
    pin: "",
    xp: 0,
    streak: 1
  });
  const [progressUnitFilter, setProgressUnitFilter] = useState("A1");
  const [expandedProgressLessonId, setExpandedProgressLessonId] = useState(null);
  const [submissionsScope, setSubmissionsScope] = useState("selected"); // 'selected' | 'all'
  const [replyingSubId, setReplyingSubId] = useState(null);
  const [isTeacherRecording, setIsTeacherRecording] = useState(false);
  const [teacherNoteText, setTeacherNoteText] = useState("");
  const teacherRecorderRef = useRef(null);
  const teacherChunksRef = useRef([]);

  const [replyingActivityId, setReplyingActivityId] = useState(null);
  const [isTeacherActivityRecording, setIsTeacherActivityRecording] = useState(false);
  const [teacherActivityNoteText, setTeacherActivityNoteText] = useState("");
  const teacherActivityRecorderRef = useRef(null);
  const teacherActivityChunksRef = useRef([]);

  // Admin Modal States
  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [certificateLevel, setCertificateLevel] = useState("A1");
  const [newGeminiKeyDraft, setNewGeminiKeyDraft] = useState("");
  const [cachedAudioKeys, setCachedAudioKeys] = useState({});

  // Smooth Scroll Refs
  const warmupRecorderRef = useRef(null);
  const vocabRecorderRef = useRef(null);
  const exprRecorderRef = useRef(null);
  const preListeningRecorderRef = useRef(null);
  const checkingRecorderRef = useRef(null);
  const activeAudioElRef = useRef(null);
  const activeWebAudioRef = useRef(null);
  const audioLoadIntervalRef = useRef(null);
  const [selectedWarmupIdx, setSelectedWarmupIdx] = useState(0);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileDraft, setProfileDraft] = useState({});
  const [personalExpandedIdx, setPersonalExpandedIdx] = useState(0);
  const [generatingPersonalFor, setGeneratingPersonalFor] = useState(null);
  const [selectedVocabIdx, setSelectedVocabIdx] = useState(0);
  const [selectedExprIdx, setSelectedExprIdx] = useState(0);
  const [shadowingRate, setShadowingRate] = useState(1.0);
  const [shadowExpandedIdx, setShadowExpandedIdx] = useState(0);
  const [showShadowText, setShowShadowText] = useState(true);
  const [generatingShadowFor, setGeneratingShadowFor] = useState(null);
  const [reviewExpandedId, setReviewExpandedId] = useState(null);

  const activeStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || students[0],
    [students, selectedStudentId]
  );

  const currentLesson = useMemo(
    () => LESSONS.find((l) => l.id === currentLessonId) || LESSONS[0],
    [currentLessonId]
  );

  // SRS chunk seeding (once per student): expressions from completed
  // lessons enter the spaced-review queue. Idempotent, never deletes data.
  const chunkSeedRef = useRef(new Set());
  useEffect(() => {
    if (authSession !== "student" || !activeStudent?.id) return;
    if (activeStudent.chunkSeedV1 || chunkSeedRef.current.has(activeStudent.id)) return;
    chunkSeedRef.current.add(activeStudent.id);
    const { items, added } = seedChunkReviewItems(activeStudent, LESSONS);
    const updated = { ...activeStudent, reviewItems: items, chunkSeedV1: true };
    setStudents((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    persistStudentToCloud(updated);
    if (added > 0) {
      setSaveToast(`🔁 ${added} expressions from your past lessons joined your daily review queue!`);
      setTimeout(() => setSaveToast(null), 4500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authSession, activeStudent?.id, activeStudent?.chunkSeedV1]);

  // Speaking Studio follows the current lesson: a new lesson means a fresh
  // role-play conversation and speed prompts from that lesson.
  useEffect(() => {
    setRoleplayHistory([]);
    setSpeedPromptIdx(0);
    setSelectedWarmupIdx(0);
    setSelectedVocabIdx(0);
    setSelectedExprIdx(0);
    setPersonalExpandedIdx(0);
    setShadowExpandedIdx(0);
    setQuizSelections({});
    setPracticeInput("");
    setPracticeCompleted(false);
    setPracticeAiFeedback(null);
  }, [currentLessonId]);

  // LIVE PRESENCE: the student continuously reports which lesson + part
  // (1-6) is on their screen, so Área do Professor mirrors exactly where
  // they are, in seconds, with no reload on either side.
  useEffect(() => {
    if (authSession !== "student" || !activeStudent?.id) return undefined;
    const t = setTimeout(() => {
      setStudents((prev) => prev.map((s) => {
        if (s.id !== activeStudent.id) return s;
        if (s.livePresence?.lessonId === currentLessonId && s.livePresence?.part === activeTab) return s;
        const updated = { ...s, activeLessonId: currentLessonId,
          livePresence: { lessonId: currentLessonId, part: activeTab, at: new Date().toISOString() } };
        persistStudentToCloud(updated);
        return updated;
      }));
    }, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authSession, activeStudent?.id, currentLessonId, activeTab]);

  const filteredLessons = useMemo(
    () => LESSONS.filter((l) => l.level === selectedLevelFilter),
    [selectedLevelFilter]
  );

  const getStudentUnlockedSet = (studentObj) => {
    if (!studentObj) return new Set(["a1-l1"]);
    if (Array.isArray(studentObj.unlockedLessons)) {
      return new Set(studentObj.unlockedLessons);
    }
    return new Set(LESSONS.filter((l) => !l.defaultLocked).map((l) => l.id));
  };

  const isLessonUnlocked = (lesson) => {
    if (authSession === "teacher") return true;
    return getStudentUnlockedSet(activeStudent).has(lesson.id);
  };

  // Sync: teacher reads Firestore directly (Firebase email/password);
  // student syncs only their own document through /api/platform.
  // Fill audio data URLs from the local cache synchronously so a poll
  // NEVER unmounts an <audio> player that is on screen (the cloud copy
  // only carries audioRef; replacing state with it killed playback and
  // made the teacher's screen flicker every 4 seconds).
  const fillAudiosFromCache = (stu) => {
    const fill = (item) => {
      if (!item) return item;
      let next = item;
      if (item.audioRef && !item.audioDataUrl && audioDocCacheRef.current[item.audioRef])
        next = { ...next, audioDataUrl: audioDocCacheRef.current[item.audioRef] };
      if (item.teacherFeedback?.audioRef && !item.teacherFeedback.audioDataUrl &&
          audioDocCacheRef.current[item.teacherFeedback.audioRef])
        next = { ...next, teacherFeedback: { ...next.teacherFeedback, audioDataUrl: audioDocCacheRef.current[item.teacherFeedback.audioRef] } };
      return next;
    };
    return {
      ...stu,
      submissions: (stu.submissions || []).map(fill),
      activityLog: (stu.activityLog || []).map(fill)
    };
  };
  // After hydration, merge ONLY the audio URLs into current state —
  // never replace the whole student (that would clobber live edits).
  const mergeHydratedAudios = (hydratedList) => {
    setStudents((prev) => prev.map((local) => {
      const hyd = hydratedList.find((h) => h.id === local.id);
      if (!hyd) return local;
      const byId = (arr) => Object.fromEntries((arr || []).map((x) => [x.id, x]));
      const hSubs = byId(hyd.submissions); const hActs = byId(hyd.activityLog);
      const patch = (item, h) => {
        if (!h) return item;
        let next = item;
        if (!item.audioDataUrl && h.audioDataUrl) next = { ...next, audioDataUrl: h.audioDataUrl };
        if (h.teacherFeedback?.audioDataUrl && !item.teacherFeedback?.audioDataUrl)
          next = { ...next, teacherFeedback: { ...(next.teacherFeedback || h.teacherFeedback), audioDataUrl: h.teacherFeedback.audioDataUrl } };
        return next;
      };
      return {
        ...local,
        submissions: (local.submissions || []).map((s) => patch(s, hSubs[s.id])),
        activityLog: (local.activityLog || []).map((a) => patch(a, hActs[a.id]))
      };
    }));
  };

  const applyStudentSync = (student, league) => {
    if (!student) return;
    if (league) setLeagueStudents(league);
    if (persistInFlightRef.current === 0 && pendingSaveRef.current.size === 0) {
      syncedBaselineRef.current[student.id] = extractAudios(student).clean;
      setStudents([fillAudiosFromCache(student)]);
      hydrateStudentAudios(student).then((hydrated) => mergeHydratedAudios([hydrated]));
    } else {
      // LIVE CLASS (student side): a save is in flight, but the teacher's
      // reply / unlock must still land in seconds. Merge only what the
      // teacher controls; the student's own unsaved work is untouched.
      setStudents((prev) => prev.map((local) => {
        if (local.id !== student.id) return local;
        const cloud = fillAudiosFromCache(student);
        const mergeFeedback = (localArr, cloudArr) => {
          const cloudById = Object.fromEntries((cloudArr || []).map((x) => [x.id, x]));
          const localIds = new Set((localArr || []).map((x) => x.id));
          const updated = (localArr || []).map((x) => {
            const c = cloudById[x.id];
            return c?.teacherFeedback && JSON.stringify(c.teacherFeedback) !== JSON.stringify(x.teacherFeedback)
              ? { ...x, teacherFeedback: c.teacherFeedback } : x;
          });
          const fresh = (cloudArr || []).filter((x) => !localIds.has(x.id));
          return [...fresh, ...updated];
        };
        return {
          ...local,
          submissions: mergeFeedback(local.submissions, cloud.submissions),
          activityLog: mergeFeedback(local.activityLog, cloud.activityLog),
          unlockedLessons: cloud.unlockedLessons || local.unlockedLessons,
          homeworkLessons: cloud.homeworkLessons || local.homeworkLessons
        };
      }));
      hydrateStudentAudios(student).then((hydrated) => mergeHydratedAudios([hydrated]));
    }
    setCloudSyncStatus("synced");
  };
  useEffect(() => {
    let isMounted = true;
    const syncFromCloud = async () => {
      try {
        if (platformAuth.teacherIdToken || platformAuth.teacherRefreshToken) {
          const settingsRes = await firestoreFetch(FIRESTORE_ADMIN_URL);
          if (settingsRes.ok && isMounted) {
            const parsedSettings = fromFirestoreDocument(await settingsRes.json());
            if (parsedSettings.geminiApiKey) setCustomGeminiKey(parsedSettings.geminiApiKey);
          }
          const res = await firestoreFetch(`${FIRESTORE_STUDENTS_URL}?pageSize=100`);
          if (res.ok) {
            const data = await res.json();
            if (isMounted && Array.isArray(data.documents) && data.documents.length > 0) {
              const loaded = data.documents.map((doc) => {
                const parsed = fromFirestoreDocument(doc);
                const docId = doc.name.split("/").pop();
                return { ...parsed, id: parsed.id || docId };
              });
              if (persistInFlightRef.current === 0 && pendingSaveRef.current.size === 0) {
                loaded.forEach((s) => { syncedBaselineRef.current[s.id] = extractAudios(s).clean; });
                // Fill audios from cache BEFORE replacing state so players
                // on screen never unmount/flicker during the poll.
                if (isMounted) setStudents(loaded.map((s) => fillAudiosFromCache(s)));
                const hydrated = await Promise.all(loaded.map((s) => hydrateStudentAudios(s)));
                if (isMounted) mergeHydratedAudios(hydrated);
              } else if (isMounted) {
                // LIVE CLASS: a save may be in flight, but the student's new
                // answer must still appear in seconds without reload, one by
                // one, in EVERY part. Merge everything the STUDENT produces
                // (new/updated submissions + activities, quiz, draft, role
                // play, Final Test questions, progress) while never touching
                // what the TEACHER is editing (locks, notes, feedback draft).
                setStudents((prev) => prev.map((local) => {
                  const rawCloud = loaded.find((c) => c.id === local.id);
                  if (!rawCloud) return local;
                  const cloud = fillAudiosFromCache(rawCloud);
                  const mergeNew = (localArr, cloudArr) => {
                    const ids = new Set((localArr || []).map((x) => x.id));
                    const cloudById = Object.fromEntries((cloudArr || []).map((x) => [x.id, x]));
                    // Student re-answered the same prompt: the cloud copy
                    // replaced the old submission — drop the stale local
                    // one so the mirror shows the newest answer only.
                    const fresh = (cloudArr || []).filter((x) => !ids.has(x.id));
                    const replacedKeys = new Set(fresh.map((x) => `${x.lessonId}|${x.promptQuestion || x.promptTitle || x.title || ""}`));
                    const kept = (localArr || []).filter((x) =>
                      cloudById[x.id] ||
                      !replacedKeys.has(`${x.lessonId}|${x.promptQuestion || x.promptTitle || x.title || ""}`) ||
                      x.teacherFeedback);
                    const keptIds = new Set(kept.map((x) => x.id));
                    const updated = kept.map((x) => {
                      const c = cloudById[x.id];
                      // Adopt student's newer version, keep teacher feedback
                      // being written/sent from this screen.
                      return c && !x.teacherFeedback && c.teacherFeedback ? { ...x, teacherFeedback: c.teacherFeedback } : x;
                    });
                    return [...fresh.filter((x) => !keptIds.has(x.id)), ...updated];
                  };
                  const union = (a, b) => Array.from(new Set([...(a || []), ...(b || [])]));
                  return {
                    ...local,
                    submissions: mergeNew(local.submissions, cloud.submissions),
                    activityLog: mergeNew(local.activityLog, cloud.activityLog),
                    xp: Math.max(Number(local.xp || 0), Number(cloud.xp || 0)),
                    completedLessons: union(local.completedLessons, cloud.completedLessons),
                    personalQuestions: cloud.personalQuestions || local.personalQuestions,
                    shadowSentences: cloud.shadowSentences || local.shadowSentences,
                    reviewItems: cloud.reviewItems || local.reviewItems,
                    mistakeBank: cloud.mistakeBank || local.mistakeBank,
                    lessonGrades: { ...(local.lessonGrades || {}), ...(cloud.lessonGrades || {}) },
                    activeLessonId: cloud.activeLessonId || local.activeLessonId,
                    livePresence: cloud.livePresence || local.livePresence,
                    streak: cloud.streak ?? local.streak,
                    profileAnswers: cloud.profileAnswers || local.profileAnswers
                  };
                }));
                // Hydrate audios of the fresh answers so Bruno can press
                // play immediately, even while his own save is in flight.
                Promise.all(loaded.map((s) => hydrateStudentAudios(s)))
                  .then((hydrated) => { if (isMounted) mergeHydratedAudios(hydrated); })
                  .catch(() => {});
              }
            }
            if (isMounted) setCloudSyncStatus("synced");
          }
        } else if (platformAuth.sessionToken) {
          const { ok, data } = await platformApi("me");
          if (ok && isMounted) applyStudentSync(data.student, data.league);
          else if (isMounted) setCloudSyncStatus("offline");
        }
      } catch (err) {
        if (isMounted) setCloudSyncStatus("offline");
      }
    };
    if (authSession) {
      syncFromCloud();
      // 4s both sides: in a live class the student's answer appears on
      // the teacher's screen (and the teacher's reply/unlock on the
      // student's) within seconds, with no reload on either side.
      const interval = setInterval(syncFromCloud, 4000);
      return () => { isMounted = false; clearInterval(interval); };
    }
    return () => { isMounted = false; };
  }, [authSession]);

  // Restore a previous session on this device (student or teacher).
  useEffect(() => {
    (async () => {
      try {
        const savedStudent = sessionStorage.getItem("tb-student-session");
        if (savedStudent) {
          platformAuth.sessionToken = savedStudent;
          const { ok, data } = await platformApi("me");
          if (ok && data.student) {
            platformAuth.studentId = data.student.id;
            setSelectedStudentId(data.student.id);
            const activeLes = LESSONS.find((l) => l.id === data.student.activeLessonId) || LESSONS[0];
            setSelectedLevelFilter(activeLes.level);
            setCurrentLessonId(activeLes.id);
            applyStudentSync(data.student, data.league);
            setAuthSession("student");
            return;
          }
          platformAuth.sessionToken = null;
          sessionStorage.removeItem("tb-student-session");
        }
        const savedTeacher = sessionStorage.getItem("tb-teacher-session");
        if (savedTeacher) {
          const parsed = JSON.parse(savedTeacher);
          platformAuth.teacherRefreshToken = parsed.refreshToken;
          platformAuth.teacherEmail = parsed.email;
          const token = await refreshTeacherToken();
          if (token) { setAuthSession("teacher"); return; }
          platformAuth.teacherRefreshToken = null;
          sessionStorage.removeItem("tb-teacher-session");
        }
      } catch (e) {}
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isSpeedRunning) return;
    speedIntervalRef.current = setInterval(() => {
      setSpeedTimer((prev) => {
        if (prev <= 1) {
          clearInterval(speedIntervalRef.current);
          setIsSpeedRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(speedIntervalRef.current);
  }, [isSpeedRunning]);

  const isAudioReady = (text) => {
    const clean = String(text || "").trim();
    const cacheKey = `${selectedVoice}::${clean}`;
    return Boolean(cachedAudioKeys[cacheKey] || GEMINI_TTS_CACHE.has(cacheKey));
  };

  // Audios live in a subcollection (tb_students/{id}/audios/{audioId}) so the
  // main student document never hits Firestore's 1 MiB limit — that limit was
  // silently rejecting saves (including teacher voice replies).
  const extractAudios = (studentObj) => {
    const audios = [];
    const strip = (item, kind) => {
      if (!item) return item;
      const next = { ...item };
      if (next.audioDataUrl && next.audioDataUrl.startsWith("data:")) {
        const audioId = `${kind}-${next.id}`;
        audios.push({ audioId, audioDataUrl: next.audioDataUrl });
        next.audioRef = audioId;
        delete next.audioDataUrl;
      }
      if (next.teacherFeedback && next.teacherFeedback.audioDataUrl && next.teacherFeedback.audioDataUrl.startsWith("data:")) {
        const audioId = `${kind}-${next.id}-teacher`;
        audios.push({ audioId, audioDataUrl: next.teacherFeedback.audioDataUrl });
        next.teacherFeedback = { ...next.teacherFeedback, audioRef: audioId };
        delete next.teacherFeedback.audioDataUrl;
      }
      return next;
    };
    const clean = {
      ...studentObj,
      submissions: (studentObj.submissions || []).map((s) => strip(s, "sub")),
      activityLog: (studentObj.activityLog || []).map((a) => strip(a, "act"))
    };
    return { clean, audios };
  };

  // --- Safe save: merge with the cloud copy, PATCH only changed fields ---
  // Student and teacher dashboard can edit the same student at the same
  // time; a whole-document overwrite used to silently erase the other
  // side's progress/feedback. Now: fetch remote, 3-way merge against the
  // last synced baseline, updateMask PATCH of changed fields only, retry
  // with backoff, and a visible toast if saving is struggling.
  const stableEq = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const mergeItemById = (base, local, remote) => {
    if (!remote) return local;
    if (!local) return remote;
    const out = { ...remote };
    Object.keys(local).forEach((k) => {
      if (k === "teacherFeedback") return;
      if (!stableEq(local[k], base ? base[k] : undefined)) out[k] = local[k];
    });
    // Teacher feedback: whichever side changed it vs baseline wins
    // (including an intentional deletion); otherwise keep remote's.
    if (!stableEq(local.teacherFeedback, base ? base.teacherFeedback : undefined)) {
      if (local.teacherFeedback) out.teacherFeedback = local.teacherFeedback;
      else delete out.teacherFeedback;
    }
    return out;
  };
  const mergeArrayById = (baseArr, localArr, remoteArr) => {
    const base = Array.isArray(baseArr) ? baseArr : [];
    const local = Array.isArray(localArr) ? localArr : [];
    const remote = Array.isArray(remoteArr) ? remoteArr : [];
    if (![...base, ...local, ...remote].every((x) => x && x.id)) {
      return stableEq(local, base) ? remote : local;
    }
    const baseById = Object.fromEntries(base.map((x) => [x.id, x]));
    const remoteById = Object.fromEntries(remote.map((x) => [x.id, x]));
    const localIds = new Set(local.map((x) => x.id));
    const mergedLocal = local.map((x) => mergeItemById(baseById[x.id], x, remoteById[x.id]));
    // Items the other side created since baseline (not deletions of ours):
    const remoteNew = remote.filter((x) => !baseById[x.id] && !localIds.has(x.id));
    return [...remoteNew, ...mergedLocal];
  };
  const mergeStudentDocs = (base, local, remote) => {
    if (!remote) return local;
    const b = base || {};
    const out = { ...remote };
    const keys = new Set([...Object.keys(local), ...Object.keys(remote)]);
    keys.forEach((k) => {
      if (["submissions", "activityLog", "mistakeBank", "reviewItems", "teacherNotes"].includes(k)) {
        out[k] = mergeArrayById(b[k], local[k], remote[k]);
      } else if (["unlockedLessons", "completedLessons", "homeworkLessons"].includes(k)) {
        // 3-way set merge: additions from either side survive, but a
        // REMOVAL vs baseline also wins — a plain union made the
        // teacher's "Bloquear aula" silently revert (remote still had
        // the lesson, so the union re-added it on every save/poll).
        if (!Array.isArray(b[k])) {
          out[k] = [...(local[k] || [])];
        } else {
          const baseSet = new Set(b[k]);
          const localSet = new Set(local[k] || []);
          const remoteSet = new Set(remote[k] || []);
          const mergedSet = new Set(baseSet);
          localSet.forEach((id) => { if (!baseSet.has(id)) mergedSet.add(id); });
          remoteSet.forEach((id) => { if (!baseSet.has(id)) mergedSet.add(id); });
          baseSet.forEach((id) => {
            if (!localSet.has(id) || !remoteSet.has(id)) mergedSet.delete(id);
          });
          out[k] = Array.from(mergedSet);
        }
      } else if (k === "lessonGrades") {
        const grades = { ...(remote[k] || {}) };
        Object.entries(local[k] || {}).forEach(([lesson, g]) => {
          grades[lesson] = Math.max(Number(grades[lesson] || 0), Number(g || 0));
        });
        out[k] = grades;
      } else if (k === "xp") {
        // Only we changed it (incl. teacher manually lowering XP): ours wins.
        // Both sides changed: apply our delta on top of remote's.
        if (Number(remote.xp || 0) === Number(b.xp || 0)) out.xp = Number(local.xp || 0);
        else if (Number(local.xp || 0) === Number(b.xp || 0)) out.xp = Number(remote.xp || 0);
        else out.xp = Number(remote.xp || 0) + (Number(local.xp || 0) - Number(b.xp || 0));
      } else if (!stableEq(local[k], b[k])) {
        out[k] = local[k];
      }
    });
    out.id = local.id;
    return out;
  };

  const persistStudentOnce = async (studentObj) => {
    const { clean, audios } = extractAudios(studentObj);
    const asStudent = Boolean(platformAuth.sessionToken && platformAuth.studentId === studentObj.id);
    for (const a of audios) {
      if (audioDocCacheRef.current[a.audioId] === a.audioDataUrl) continue;
      if (asStudent || platformAuth.teacherIdToken) {
        const { ok, status } = await platformApi("audio-put", {
          studentId: studentObj.id, audioId: a.audioId, audioDataUrl: a.audioDataUrl
        });
        if (!ok) throw new Error(`audio save failed: ${status}`);
      } else {
        const r = await firestoreFetch(
          `${FIRESTORE_STUDENTS_URL}/${encodeURIComponent(studentObj.id)}/audios/${encodeURIComponent(a.audioId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(toFirestoreFields({ audioDataUrl: a.audioDataUrl }))
          }
        );
        if (!r.ok) throw new Error(`audio save failed: ${r.status}`);
      }
      audioDocCacheRef.current[a.audioId] = a.audioDataUrl;
    }
    let remote = null;
    if (asStudent) {
      const { ok, status, data } = await platformApi("me");
      if (!ok) throw new Error(`student read failed: ${status}`);
      remote = { ...data.student, id: studentObj.id };
    } else {
      const docUrl = `${FIRESTORE_STUDENTS_URL}/${encodeURIComponent(studentObj.id)}`;
      const getRes = await firestoreFetch(docUrl);
      if (getRes.ok) remote = { ...fromFirestoreDocument(await getRes.json()), id: studentObj.id };
      else if (getRes.status !== 404) throw new Error(`student read failed: ${getRes.status}`);
    }
    const merged = mergeStudentDocs(syncedBaselineRef.current[studentObj.id], clean, remote);
    const changed = remote
      ? Object.keys(merged).filter((k) => !stableEq(merged[k], remote[k]))
      : Object.keys(merged);
    if (changed.length > 0) {
      const body = {};
      changed.forEach((k) => { body[k] = merged[k]; });
      if (asStudent) {
        const { ok, status } = await platformApi("save", { fields: body });
        if (!ok) throw new Error(`student save failed: ${status}`);
      } else {
        const docUrl = `${FIRESTORE_STUDENTS_URL}/${encodeURIComponent(studentObj.id)}`;
        const mask = changed.map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join("&");
        const res = await firestoreFetch(remote ? `${docUrl}?${mask}` : docUrl, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toFirestoreFields(body))
        });
        if (!res.ok) throw new Error(`student save failed: ${res.status}`);
      }
    }
    syncedBaselineRef.current[studentObj.id] = merged;
    // Bring in anything the other side added (new submissions/feedback)
    // without clobbering local audio data URLs.
    if (remote && (!stableEq(merged.submissions, clean.submissions) || !stableEq(merged.activityLog, clean.activityLog))) {
      setStudents((prev) => prev.map((s) => {
        if (s.id !== studentObj.id) return s;
        const localById = Object.fromEntries((s.submissions || []).map((x) => [x.id, x]));
        return {
          ...s,
          xp: Math.max(Number(s.xp || 0), Number(merged.xp || 0)),
          submissions: (merged.submissions || []).map((x) => {
            const loc = localById[x.id];
            return loc && loc.audioDataUrl && !x.audioDataUrl ? { ...x, audioDataUrl: loc.audioDataUrl } : x;
          }),
          activityLog: merged.activityLog || s.activityLog
        };
      }));
    }
    return true;
  };

  const persistStudentToCloud = (studentObj) => {
    const id = studentObj.id;
    pendingSaveRef.current.add(id);
    const run = async () => {
      persistInFlightRef.current += 1;
      const delays = [0, 1200, 3000, 7000];
      try {
        for (let attempt = 0; attempt < delays.length; attempt++) {
          if (delays[attempt]) await new Promise((r) => setTimeout(r, delays[attempt]));
          try {
            await persistStudentOnce(studentObj);
            pendingSaveRef.current.delete(id);
            setCloudSyncStatus("synced");
            if (attempt > 0) setSaveToast("✅ Salvo! Tudo sincronizado.");
            return true;
          } catch (e) {
            if (attempt === 0) setSaveToast("⚠️ Não salvou ainda — tentando de novo, não feche a página…");
          }
        }
        setCloudSyncStatus("offline");
        setSaveToast("⚠️ Não consegui salvar agora. Suas alterações estão nesta tela e vou continuar tentando.");
        // Keep retrying in the background; pending flag blocks the poll
        // from overwriting unsaved local work meanwhile.
        setTimeout(() => { persistStudentToCloud(studentObj); }, 15000);
        return false;
      } finally {
        persistInFlightRef.current = Math.max(0, persistInFlightRef.current - 1);
      }
    };
    const queued = (persistQueueRef.current[id] || Promise.resolve()).then(run, run);
    persistQueueRef.current[id] = queued;
    return queued;
  };

  const hydrateStudentAudios = async (stu) => {
    const needed = [];
    const collect = (item) => {
      if (!item) return;
      if (item.audioRef && !item.audioDataUrl) needed.push(item.audioRef);
      if (item.teacherFeedback && item.teacherFeedback.audioRef && !item.teacherFeedback.audioDataUrl)
        needed.push(item.teacherFeedback.audioRef);
    };
    (stu.submissions || []).forEach(collect);
    (stu.activityLog || []).forEach(collect);
    for (const audioId of needed) {
      if (audioDocCacheRef.current[audioId]) continue;
      try {
        const { ok, data } = await platformApi("audio-get", { studentId: stu.id, audioId });
        if (ok && data.audioDataUrl) audioDocCacheRef.current[audioId] = data.audioDataUrl;
      } catch (e) {}
    }
    const fill = (item) => {
      if (!item) return item;
      const next = { ...item };
      if (next.audioRef && !next.audioDataUrl && audioDocCacheRef.current[next.audioRef])
        next.audioDataUrl = audioDocCacheRef.current[next.audioRef];
      if (next.teacherFeedback && next.teacherFeedback.audioRef && !next.teacherFeedback.audioDataUrl && audioDocCacheRef.current[next.teacherFeedback.audioRef])
        next.teacherFeedback = { ...next.teacherFeedback, audioDataUrl: audioDocCacheRef.current[next.teacherFeedback.audioRef] };
      return next;
    };
    return {
      ...stu,
      submissions: (stu.submissions || []).map(fill),
      activityLog: (stu.activityLog || []).map(fill)
    };
  };

  const removeStudentFromCloud = async (studentId) => {
    try {
      await firestoreFetch(`${FIRESTORE_STUDENTS_URL}/${encodeURIComponent(studentId)}`, {
        method: "DELETE"
      });
      setCloudSyncStatus("synced");
    } catch (e) {
      setCloudSyncStatus("offline");
    }
  };

  const saveAdminSettingsToCloud = async (newKey) => {
    try {
      const res = await firestoreFetch(`${FIRESTORE_ADMIN_URL}?updateMask.fieldPaths=geminiApiKey`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toFirestoreFields({ geminiApiKey: newKey }))
      });
      setCloudSyncStatus(res.ok ? "synced" : "offline");
    } catch (e) {
      setCloudSyncStatus("offline");
    }
  };

  const awardStudentXp = (points, label, activityMeta = null) => {
    if (!activeStudent) return;
    setXpToast({ points, label });
    setTimeout(() => setXpToast(null), 3200);
    const beforeLevel = getLevel(activeStudent.xp);
    const afterLevel = getLevel((activeStudent.xp || 0) + points);
    if (afterLevel.level > beforeLevel.level) {
      setTimeout(() => setCelebration({
        title: `Level ${afterLevel.level} — ${afterLevel.title}!`,
        body: `You leveled up, ${String(activeStudent.name || "").split(" ")[0]}! ${afterLevel.xp} XP and climbing.`
      }), 600);
    }
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== activeStudent.id) return s;
        const nextLog = activityMeta
          ? [
              {
                id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                timestamp: new Date().toLocaleString(),
                timestampIso: new Date().toISOString(),
                xp: points,
                ...activityMeta
              },
              ...(s.activityLog || [])
            ].slice(0, 80)
          : s.activityLog || [];
        const gamified = applyXpAward(s, points);
        const { _freezeUsed, _freezeEarned, ...gamifiedFields } = gamified;
        if (_freezeEarned) {
          setTimeout(() => setSaveToast("🧊 Streak Freeze earned! It protects your streak if you miss a day."), 400);
        } else if (_freezeUsed > 0) {
          setTimeout(() => setSaveToast("🧊 Streak Freeze used — your streak survived!"), 400);
        }
        const updated = {
          ...s,
          ...gamifiedFields,
          activityLog: nextLog
        };
        persistStudentToCloud(updated);
        return updated;
      })
    );
  };

  // Log an activity with no XP (e.g. a wrong quiz attempt) so the teacher
  // sees it live in Área do Professor and can correct it on the spot.
  const logStudentActivity = (activityMeta) => {
    if (!activeStudent) return;
    setStudents((prev) => prev.map((s) => {
      if (s.id !== activeStudent.id) return s;
      const updated = {
        ...s,
        activityLog: [
          { id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: new Date().toLocaleString(), timestampIso: new Date().toISOString(),
            xp: 0, ...activityMeta },
          ...(s.activityLog || [])
        ].slice(0, 80)
      };
      persistStudentToCloud(updated);
      return updated;
    }));
  };

  const stopAudioLoadProgress = (show100 = false) => {
    if (audioLoadIntervalRef.current) {
      clearInterval(audioLoadIntervalRef.current);
      audioLoadIntervalRef.current = null;
    }
    if (show100) {
      setLoadingAudioState((prev) => (prev ? { ...prev, percent: 100 } : null));
      setTimeout(() => setLoadingAudioState(null), 220);
    } else {
      setLoadingAudioState(null);
    }
  };

  // Play Audio via Gemini Natural Human AI Voice (with Web Audio Gain Fade-Out & Disk Cache)
  const playNaturalVoice = async (text, itemId, rate = 1.0) => {
    if (activeAudioElRef.current) {
      activeAudioElRef.current.pause();
      activeAudioElRef.current = null;
    }
    if (activeWebAudioRef.current) {
      try {
        activeWebAudioRef.current.source.stop();
        activeWebAudioRef.current.ctx.close();
      } catch (e) {}
      activeWebAudioRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    stopAudioLoadProgress(false);
    setTtsWarning(null);
    setPlayingTextId(null);

    const cleanText = String(text || "").trim();
    const cacheKey = `${selectedVoice}::${cleanText}`;
    let isAlreadyCached = GEMINI_TTS_CACHE.has(cacheKey);
    if (!isAlreadyCached) {
      const diskUrl = await readPersistentTtsCache(cacheKey);
      if (diskUrl) {
        isAlreadyCached = true;
        setCachedAudioKeys((prev) => ({ ...prev, [cacheKey]: true }));
      }
    }

    if (!isAlreadyCached) {
      const startTime = Date.now();
      const estimatedMs = Math.min(3600, Math.max(1200, 900 + cleanText.length * 14));
      setLoadingAudioState({ id: itemId, percent: 5 });

      audioLoadIntervalRef.current = setInterval(() => {
        setLoadingAudioState((prev) => {
          if (!prev || prev.id !== itemId) return prev;
          const elapsed = Date.now() - startTime;
          const ratio = elapsed / estimatedMs;
          const nextPercent =
            ratio <= 1
              ? Math.max(5, Math.round(ratio * 84))
              : Math.min(97, Math.round(84 + 13 * (1 - Math.exp(-(ratio - 1) * 1.5))));
          return { ...prev, percent: nextPercent };
        });
      }, 90);
    }

    const { url: wavUrl, error } = await fetchGeminiTtsUrl(
      cleanText,
      selectedVoice,
      (stagePct) => {
        setLoadingAudioState((prev) =>
          prev && prev.id === itemId && stagePct > prev.percent
            ? { ...prev, percent: stagePct }
            : prev
        );
      }
    );

    if (wavUrl) {
      setCachedAudioKeys((prev) => ({ ...prev, [cacheKey]: true }));
      stopAudioLoadProgress(!isAlreadyCached);
      setPlayingTextId(itemId);
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const resp = await fetch(wavUrl);
          const arrBuf = await resp.arrayBuffer();
          const ctx = new AudioCtx();
          const decoded = await ctx.decodeAudioData(arrBuf);
          const source = ctx.createBufferSource();
          const gainNode = ctx.createGain();
          source.buffer = decoded;
          source.playbackRate.value = rate;

          const playDuration = decoded.duration / rate;
          const now = ctx.currentTime;
          gainNode.gain.setValueAtTime(1.0, now);
          if (playDuration > 0.08) {
            gainNode.gain.setValueAtTime(1.0, now + playDuration - 0.06);
            gainNode.gain.linearRampToValueAtTime(0.0001, now + playDuration - 0.005);
          }

          source.connect(gainNode);
          gainNode.connect(ctx.destination);
          activeWebAudioRef.current = { source, ctx };

          source.onended = () => {
            setPlayingTextId(null);
            try {
              ctx.close();
            } catch (e) {}
            activeWebAudioRef.current = null;
          };
          source.start(0);
          return;
        }
      } catch (e) {
        // Fallback to HTML5 Audio element if Web Audio fails
      }

      const audio = new Audio(wavUrl);
      audio.playbackRate = rate;
      activeAudioElRef.current = audio;
      audio.onended = () => setPlayingTextId(null);
      audio.onerror = () => {
        setPlayingTextId(null);
        setTtsWarning("Could not play the Gemini AI audio stream. Please try again.");
      };
      audio.play().catch(() => {
        setPlayingTextId(null);
        setTtsWarning("Browser blocked audio playback—click the Listen button again.");
      });
      return;
    }

    stopAudioLoadProgress(false);

    if (error === "QUOTA_EXCEEDED" && typeof window !== "undefined" && "speechSynthesis" in window) {
      setPlayingTextId(itemId);
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = "en-US";
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const naturalBackup =
        voices.find((v) => /Google US English|Natural|Aria|Jenny|Guy|Samantha/i.test(v.name)) ||
        voices.find((v) => v.lang && v.lang.startsWith("en"));
      if (naturalBackup) utter.voice = naturalBackup;
      utter.onend = () => setPlayingTextId(null);
      utter.onerror = () => setPlayingTextId(null);
      window.speechSynthesis.speak(utter);
      setTtsWarning(
        "Daily Free Tier limit (10 Gemini AI voice clips/day) reached — playing backup English voice automatically."
      );
      return;
    }

    if (error === "MISSING_KEY") {
      setTtsWarning(
        "Gemini API Key is missing. Open Teacher Admin Settings (or set VITE_GEMINI_API_KEY) to enable Gemini AI voices."
      );
    } else if (error) {
      setTtsWarning(`Gemini AI Voice error: ${error}`);
    }
  };

  // Save Student Speaking Submission + Update Fix-It Mistake Bank & Lesson Grade
  const handleSaveStudentSubmission = (submissionObj) => {
    const targetLessonId = submissionObj.lessonId || currentLesson.id;
    const evalScore = Number(submissionObj.aiEvaluation?.score) || 88;
    awardStudentXp(Number(submissionObj.xpReward) || 30, "Speaking Submission & AI Evaluation", {
      type: "speaking",
      lessonId: targetLessonId,
      title: submissionObj.promptTitle || "Speaking Recording",
      detail: submissionObj.aiEvaluation?.transcript || "Spoken response recorded",
      score: evalScore
    });
    if (applyDailyAnswer(activeStudent)._justCompleted) {
      setTimeout(() => setCelebration({
        title: "Daily Goal Complete!",
        body: "5 questions answered today. Your streak flame is happy!"
      }), 900);
    }
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== activeStudent.id) return s;
        const existingSubs = s.submissions || [];
        const existingMistakes = s.mistakeBank || [];
        const isFluencyDrill = submissionObj.kind === "review" || submissionObj.kind === "shadow";
        // QUESTION LOCK consequence: a correct answer is NOT a mistake.
        // correctedSentence now echoes the student's own natural answer,
        // so only seed mistake/review when the grader found a REAL error
        // (focus corrections present, or corrected differs from transcript
        // with a score below the "correct" band).
        const ev = submissionObj.aiEvaluation || {};
        const normTxt = (t) => String(t || "").trim().toLowerCase().replace(/[.!?]+$/, "");
        const hasRealError =
          (ev.focusCorrections || []).length > 0 ||
          (Number(ev.score) < 90 && normTxt(ev.correctedSentence) !== normTxt(ev.transcript));
        const newMistake =
          !isFluencyDrill && hasRealError &&
          submissionObj.aiEvaluation?.correctedSentence &&
          submissionObj.aiEvaluation.correctedSentence.trim() !== ""
            ? [
                {
                  id: `mistake-${Date.now()}`,
                  original: submissionObj.aiEvaluation.transcript,
                  corrected: submissionObj.aiEvaluation.correctedSentence,
                  tip: submissionObj.aiEvaluation.feedback,
                  mastered: false
                }
              ]
            : [];
        // Mistake Repetition: every real correction becomes an SRS review
        // item, first due tomorrow (1d), then 3d → 7d → 21d → mastered.
        const existingReview = normalizeReviewItems(s);
        let nextReviewItems = existingReview;
        if (newMistake.length > 0) {
          const corr = newMistake[0].corrected;
          if (!existingReview.some((i) => i.corrected.trim().toLowerCase() === corr.trim().toLowerCase())) {
            const today = dayKeyOf();
            nextReviewItems = [
              {
                id: `rev-${Date.now()}`,
                original: newMistake[0].original || "",
                corrected: corr,
                tip: newMistake[0].tip || "",
                pattern: patternTag(newMistake[0].original, corr, newMistake[0].tip),
                lessonId: targetLessonId,
                stage: 0,
                intervalDays: SRS_INTERVALS[0],
                reps: 0,
                mastered: false,
                dueDay: addDays(today, SRS_INTERVALS[0]),
                createdDay: today,
                lastResult: null,
                lastScore: null
              },
              ...existingReview
            ].slice(0, 100);
          }
        }

        const prevGrades = s.lessonGrades || {};
        const bestLessonGrade = Math.max(Number(prevGrades[targetLessonId]) || 0, evalScore);
        const completedSet = new Set(s.completedLessons || []);
        const targetLesson = LESSONS.find((l) => l.id === targetLessonId);
        // Re-record of the SAME exercise (title+question) replaces it;
        // different exercises sharing a prompt (Part 4 Guided Answer vs
        // Part 5 Recorder, same speakingPrompt) must BOTH survive.
        const subsAfterSave = [
          submissionObj,
          ...(s.submissions || []).filter(
            (old) =>
              !(
                old.lessonId === submissionObj.lessonId &&
                old.promptQuestion === submissionObj.promptQuestion &&
                old.promptTitle === submissionObj.promptTitle
              )
          )
        ];
        if (
          targetLesson &&
          getLessonCompletion({ ...s, submissions: subsAfterSave }, targetLesson).isComplete
        ) {
          completedSet.add(targetLessonId);
        }
        // Never delete: completion earned earlier (incl. before the Final
        // Test existed) is grandfathered and cannot be revoked.

        const { _justCompleted, ...dailyFields } = applyDailyAnswer(s);
        // Completed lesson → its expressions join the spaced-review queue.
        const seededReview = seedChunkReviewItems(
          { ...s, completedLessons: Array.from(completedSet), reviewItems: nextReviewItems },
          LESSONS
        ).items;
        const updated = {
          ...s,
          ...dailyFields,
          completedLessons: Array.from(completedSet),
          lessonGrades: {
            ...prevGrades,
            [targetLessonId]: bestLessonGrade
          },
          submissions: [
            submissionObj,
            ...existingSubs.filter(
              (old) =>
                !(
                  old.lessonId === submissionObj.lessonId &&
                  old.promptQuestion === submissionObj.promptQuestion &&
                  old.promptTitle === submissionObj.promptTitle
                )
            )
          ].slice(0, 1500),
          mistakeBank: [...newMistake, ...existingMistakes].slice(0, 20),
          reviewItems: seededReview,
          chunkSeedV1: true
        };
        persistStudentToCloud(updated);
        return updated;
      })
    );
  };

  // --- Personal profile + My 20 Questions (end of every lesson) ---
  const openProfileModal = () => {
    setProfileDraft({ ...(activeStudent.profileAnswers || {}) });
    setShowProfileModal(true);
  };

  const saveProfileAnswers = () => {
    const cleaned = {};
    PROFILE_QUESTIONS.forEach((q) => {
      const v = String(profileDraft[q.id] || "").trim();
      if (v) cleaned[q.id] = v;
    });
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== activeStudent.id) return stu;
        const updated = { ...stu, profileAnswers: cleaned, profileUpdatedAt: new Date().toISOString() };
        persistStudentToCloud(updated).then((ok) => {
          setSaveToast(ok ? "✅ Profile saved! Your questions will be personal now." : "⚠️ Could not save — check connection and try again.");
          setTimeout(() => setSaveToast(null), 4000);
        });
        return updated;
      })
    );
    setShowProfileModal(false);
  };

  const getPersonalQuestions = (stu, lesson) =>
    ((stu.personalQuestions || {})[lesson.id] || {}).questions || null;

  const getPersonalQuestionsVersion = (stu, lesson) =>
    ((stu.personalQuestions || {})[lesson.id] || {}).version || 1;

  // Pre-generate question audio into the shared TTS cache (same voice/quality)
  // so every Play tap is instant. 20 short audios, generated once, cached
  // forever and shared across students/devices — a fraction of a cent total.
  const prefetchQuestionAudio = async (questions) => {
    for (const q of questions || []) {
      try { await fetchGeminiTtsUrl(q, selectedVoice); } catch (e) { /* play-on-demand still works */ }
    }
  };

  const ensurePersonalQuestions = async (lesson, forceRegenerate = false) => {
    if (!lesson || generatingPersonalFor) return;
    const existing = getPersonalQuestions(activeStudent, lesson);
    if (existing && existing.length === 20 && !forceRegenerate) return;
    if (!isProfileComplete(activeStudent.profileAnswers)) return;
    setGeneratingPersonalFor(lesson.id);
    try {
      const { questions, source } = await generatePersonalQuestions({
        generate: geminiGenerate,
        answers: activeStudent.profileAnswers,
        lesson,
        studentName: activeStudent.name
      });
      setStudents((prev) =>
        prev.map((stu) => {
          if (stu.id !== activeStudent.id) return stu;
          const updated = {
            ...stu,
            personalQuestions: {
              ...(stu.personalQuestions || {}),
              [lesson.id]: { questions, source, version: PERSONAL_QUESTIONS_VERSION, generatedAt: new Date().toISOString() }
            }
          };
          persistStudentToCloud(updated);
          return updated;
        })
      );
      prefetchQuestionAudio(questions);
    } finally {
      setGeneratingPersonalFor(null);
    }
  };

  // --- Fluency: Shadowing sentences (cached per student+lesson) ---
  const getShadowSentences = (stu, lesson) =>
    ((stu.shadowSentences || {})[lesson.id] || {}).sentences || null;

  const ensureShadowSentences = async (lesson, forceRegenerate = false) => {
    if (!lesson || generatingShadowFor) return;
    const existing = getShadowSentences(activeStudent, lesson);
    if (existing && existing.length >= 8 && !forceRegenerate) return;
    setGeneratingShadowFor(lesson.id);
    try {
      const { sentences, source } = await generateShadowSentences({
        generate: geminiGenerate,
        answers: activeStudent.profileAnswers || {},
        lesson,
        studentName: activeStudent.name
      });
      setStudents((prev) =>
        prev.map((stu) => {
          if (stu.id !== activeStudent.id) return stu;
          const updated = {
            ...stu,
            shadowSentences: {
              ...(stu.shadowSentences || {}),
              [lesson.id]: { sentences, source, generatedAt: new Date().toISOString() }
            }
          };
          persistStudentToCloud(updated);
          return updated;
        })
      );
      prefetchQuestionAudio(sentences);
    } finally {
      setGeneratingShadowFor(null);
    }
  };

  // --- Fluency: Mistake Repetition result (SRS scheduling) ---
  const handleReviewGraded = (item) => (submissionEntry) => {
    const score = Number(submissionEntry?.aiEvaluation?.score) || 0;
    const success = score >= REVIEW_SUCCESS_SCORE;
    const updatedItem = applyReviewResult(item, success, score);
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== activeStudent.id) return stu;
        const items = normalizeReviewItems(stu).map((i) =>
          i.id === item.id || i.corrected === item.corrected ? updatedItem : i
        );
        const updated = { ...stu, reviewItems: items };
        persistStudentToCloud(updated);
        return updated;
      })
    );
    setSaveToast(
      updatedItem.mastered
        ? "🏆 Correction mastered! It leaves your review queue."
        : success
        ? `✅ Pattern nailed! Next review in ${updatedItem.intervalDays} day${updatedItem.intervalDays === 1 ? "" : "s"}.`
        : "💪 Not yet — this one comes back tomorrow. Listen and shadow it once more!"
    );
    setTimeout(() => setSaveToast(null), 4500);
  };

  // Live AI Role-Play Voice Turn
  const handleStartRoleplayTurn = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      roleplayChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) roleplayChunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        const blob = new Blob(roleplayChunksRef.current, { type: mr.mimeType || "audio/webm" });
        stream.getTracks().forEach((t) => t.stop());
        setIsRoleplayThinking(true);
        const scenario = buildLessonRoleplayScenario(currentLesson);
        const aiTurn = await generateRoleplayReplyWithGemini(
          blob,
          scenario,
          roleplayHistory,
          currentLesson.level
        );
        setIsRoleplayThinking(false);
        setRoleplayHistory((prev) => [
          ...prev,
          { speaker: activeStudent.name, text: aiTurn.studentTranscript, isStudent: true },
          { speaker: scenario.partnerRole, text: aiTurn.partnerReply, coachTip: aiTurn.coachTip, isStudent: false }
        ]);
        awardStudentXp(20, "Live AI Role-Play Turn", {
          type: "roleplay",
          lessonId: currentLesson.id,
          title: `Role-Play: ${scenario.title}`,
          detail: `Student said: "${aiTurn.studentTranscript}"`
        });
        playNaturalVoice(aiTurn.partnerReply, `rp-${Date.now()}`);
      };
      roleplayRecorderRef.current = mr;
      mr.start();
      setIsRoleplayRecording(true);
      // 60s cap on student role-play turns too (focused answers, lower cost).
      setTimeout(() => {
        if (roleplayRecorderRef.current === mr && mr.state !== "inactive") {
          mr.stop();
          setIsRoleplayRecording(false);
        }
      }, 60000);
    } catch (e) {
      setIsRoleplayRecording(false);
    }
  };

  const handleStopRoleplayTurn = () => {
    if (roleplayRecorderRef.current && roleplayRecorderRef.current.state !== "inactive") {
      roleplayRecorderRef.current.stop();
    }
    setIsRoleplayRecording(false);
  };

  // Teacher Bruno Voice Feedback Recorder
  const handleStartTeacherReply = async (subId, targetStudentId = activeStudent.id) => {
    setReplyingSubId(subId);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      teacherChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) teacherChunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        const blob = new Blob(teacherChunksRef.current, { type: mr.mimeType || "audio/webm" });
        const wavBlob = await convertAudioBlobToUniversalWav(blob);
        const base64Audio = await blobToBase64(wavBlob);
        const dataUrl = `data:audio/wav;base64,${base64Audio}`;
        stream.getTracks().forEach((t) => t.stop());

        setStudents((prev) =>
          prev.map((stu) => {
            if (stu.id !== targetStudentId) return stu;
            const updatedSubs = (stu.submissions || []).map((sub) =>
              sub.id === subId
                ? {
                    ...sub,
                    teacherFeedback: {
                      audioDataUrl: dataUrl,
                      note: teacherNoteText.trim() || "Listen to Teacher Bruno's pronunciation & grammar tip!",
                      sentAt: new Date().toLocaleDateString(),
                      sentAtISO: new Date().toISOString(),
                      seenByStudent: false
                    }
                  }
                : sub
            );
            const updatedStu = { ...stu, submissions: updatedSubs };
            persistStudentToCloud(updatedStu).then((ok) => {
              setSaveToast(ok ? "✅ Voice reply sent to your student!" : "⚠️ Could not save — check connection and try again.");
              if (ok) sendPushToStudent(activeStudent, "Teacher Bruno replied! 🎧", "You have a new voice message waiting in the app.");
              setTimeout(() => setSaveToast(null), 5000);
            });
            return updatedStu;
          })
        );
        setTeacherNoteText("");
        setReplyingSubId(null);
      };
      teacherRecorderRef.current = mr;
      mr.start();
      setIsTeacherRecording(true);
    } catch (e) {
      setIsTeacherRecording(false);
    }
  };

  const handleStopTeacherReply = () => {
    if (teacherRecorderRef.current && teacherRecorderRef.current.state !== "inactive") {
      teacherRecorderRef.current.stop();
    }
    setIsTeacherRecording(false);
  };

  // Quick verdict / text-only feedback from Área do Professor (same
  // teacherFeedback the student already sees, with push).
  const sendTeacherTextFeedback = (subId, targetStudentId, note) => {
    setStudents((prev) => prev.map((stu) => {
      if (stu.id !== targetStudentId) return stu;
      const updatedStu = { ...stu, submissions: (stu.submissions || []).map((sub) =>
        sub.id === subId ? { ...sub, teacherFeedback: {
          ...(sub.teacherFeedback?.audioDataUrl ? { audioDataUrl: sub.teacherFeedback.audioDataUrl } : {}),
          note, sentAt: new Date().toLocaleDateString(),
          sentAtISO: new Date().toISOString(), seenByStudent: false } } : sub) };
      persistStudentToCloud(updatedStu).then((ok) => {
        setSaveToast(ok ? "✅ Feedback enviado ao aluno!" : "⚠️ Não salvou — confira a conexão e tente de novo.");
        if (ok) sendPushToStudent(updatedStu, "Teacher Bruno replied! 🎧", note);
        setTimeout(() => setSaveToast(null), 5000);
      });
      return updatedStu;
    }));
    setTeacherNoteText("");
  };

  // Teacher Bruno Voice Feedback Recorder for Any Question / Activity (Quiz, Draft, Roleplay)
  const handleStartTeacherActivityReply = async (activityId, targetStudentId = activeStudent.id) => {
    setReplyingActivityId(activityId);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      teacherActivityChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) teacherActivityChunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        const blob = new Blob(teacherActivityChunksRef.current, { type: mr.mimeType || "audio/webm" });
        const wavBlob = await convertAudioBlobToUniversalWav(blob);
        const base64Audio = await blobToBase64(wavBlob);
        const dataUrl = `data:audio/wav;base64,${base64Audio}`;
        stream.getTracks().forEach((t) => t.stop());

        setStudents((prev) =>
          prev.map((stu) => {
            if (stu.id !== targetStudentId) return stu;
            const updatedLogs = (stu.activityLog || []).map((act) =>
              act.id === activityId
                ? {
                    ...act,
                    teacherFeedback: {
                      audioDataUrl: dataUrl,
                      note:
                        teacherActivityNoteText.trim() ||
                        "Ouça o áudio do Teacher Bruno com dicas de melhoria para esta questão!",
                      sentAt: new Date().toLocaleDateString(),
                      sentAtISO: new Date().toISOString(),
                      seenByStudent: false
                    }
                  }
                : act
            );
            const updatedStu = { ...stu, activityLog: updatedLogs };
            persistStudentToCloud(updatedStu).then((ok) => {
              setSaveToast(ok ? "✅ Voice reply sent to your student!" : "⚠️ Could not save — check connection and try again.");
              if (ok) sendPushToStudent(activeStudent, "Teacher Bruno replied! 🎧", "You have a new voice message waiting in the app.");
              setTimeout(() => setSaveToast(null), 5000);
            });
            return updatedStu;
          })
        );
        setTeacherActivityNoteText("");
        setReplyingActivityId(null);
      };
      teacherActivityRecorderRef.current = mr;
      mr.start();
      setIsTeacherActivityRecording(true);
    } catch (e) {
      setIsTeacherActivityRecording(false);
    }
  };

  const handleStopTeacherActivityReply = () => {
    if (teacherActivityRecorderRef.current && teacherActivityRecorderRef.current.state !== "inactive") {
      teacherActivityRecorderRef.current.stop();
    }
    setIsTeacherActivityRecording(false);
  };


  // --- Teacher reply notifications ---
  const getUnreadTeacherReplies = (stu) => {
    if (!stu) return [];
    const fromSubs = (stu.submissions || [])
      .filter((s) => s.teacherFeedback && s.teacherFeedback.seenByStudent !== true)
      .map((s) => ({ kind: "submission", id: s.id, lessonTitle: s.lessonTitle || s.lessonId || "your lesson", note: s.teacherFeedback.note, sentAt: s.teacherFeedback.sentAt }));
    const fromActs = (stu.activityLog || [])
      .filter((a) => a.teacherFeedback && a.teacherFeedback.seenByStudent !== true)
      .map((a) => ({ kind: "activity", id: a.id, lessonTitle: a.lessonTitle || a.lessonId || "your activity", note: a.teacherFeedback.note, sentAt: a.teacherFeedback.sentAt }));
    return [...fromSubs, ...fromActs];
  };

  const getAllTeacherReplies = (stu) => {
    if (!stu) return [];
    const fromSubs = (stu.submissions || [])
      .filter((s) => s.teacherFeedback)
      .map((s) => ({ id: `sub-${s.id}`, itemId: s.id, kind: "submission", lessonId: s.lessonId, title: s.promptTitle || "Speaking recording", note: s.teacherFeedback.note, sentAt: s.teacherFeedback.sentAt, unread: s.teacherFeedback.seenByStudent !== true }));
    const fromActs = (stu.activityLog || [])
      .filter((a) => a.teacherFeedback)
      .map((a) => ({ id: `act-${a.id}`, itemId: a.id, kind: "activity", lessonId: a.lessonId, title: a.title || "Activity", note: a.teacherFeedback.note, sentAt: a.teacherFeedback.sentAt, unread: a.teacherFeedback.seenByStudent !== true }));
    return [...fromSubs, ...fromActs];
  };


  const openNotification = (n) => {
    setShowNotifications(false);
    const lesson = LESSONS.find((l) => l.id === n.lessonId);
    if (lesson) {
      setSelectedLevelFilter(lesson.level);
      setCurrentLessonId(lesson.id);
    }
    if (String(n.title || "").startsWith("My 20 Questions")) setActiveTab("personal");
    // mark only this one as read
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== activeStudent.id) return stu;
        const mark = (item) =>
          item.id === n.itemId && item.teacherFeedback
            ? { ...item, teacherFeedback: { ...item.teacherFeedback, seenByStudent: true } }
            : item;
        const updated = {
          ...stu,
          submissions: (stu.submissions || []).map(mark),
          activityLog: (stu.activityLog || []).map(mark)
        };
        persistStudentToCloud(updated);
        return updated;
      })
    );
    setTimeout(() => {
      const el = document.getElementById(`answer-${n.itemId}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 450);
  };

  const markTeacherRepliesSeen = () => {
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== activeStudent.id) return stu;
        const updated = {
          ...stu,
          submissions: (stu.submissions || []).map((s) =>
            s.teacherFeedback ? { ...s, teacherFeedback: { ...s.teacherFeedback, seenByStudent: true } } : s
          ),
          activityLog: (stu.activityLog || []).map((a) =>
            a.teacherFeedback ? { ...a, teacherFeedback: { ...a.teacherFeedback, seenByStudent: true } } : a
          )
        };
        persistStudentToCloud(updated);
        return updated;
      })
    );
  };


  // Teacher delete controls: remove anything a student did, or my own reply
  const deleteStudentItem = (kind, itemId, label) => {
    if (typeof window !== "undefined" && !window.confirm(`Delete ${label}? This cannot be undone.`)) return;
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== activeStudent.id) return stu;
        const updated = {
          ...stu,
          submissions: kind === "submission" ? (stu.submissions || []).filter((s) => s.id !== itemId) : stu.submissions,
          activityLog: kind === "activity" ? (stu.activityLog || []).filter((a) => a.id !== itemId) : stu.activityLog
        };
        persistStudentToCloud(updated).then((ok) => {
          setSaveToast(ok ? "Deleted." : "Could not delete — check connection.");
          setTimeout(() => setSaveToast(null), 4000);
        });
        return updated;
      })
    );
  };

  const deleteTeacherReply = (kind, itemId) => {
    if (typeof window !== "undefined" && !window.confirm("Delete your voice reply? The student will no longer see it.")) return;
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== activeStudent.id) return stu;
        const clear = (item) => {
          if (item.id !== itemId) return item;
          const next = { ...item };
          delete next.teacherFeedback;
          return next;
        };
        const updated = {
          ...stu,
          submissions: kind === "submission" ? (stu.submissions || []).map(clear) : stu.submissions,
          activityLog: kind === "activity" ? (stu.activityLog || []).map(clear) : stu.activityLog
        };
        persistStudentToCloud(updated).then((ok) => {
          setSaveToast(ok ? "Your reply was deleted." : "Could not delete — check connection.");
          setTimeout(() => setSaveToast(null), 4000);
        });
        return updated;
      })
    );
  };

  // Auth Handlers
  const handleStudentLogin = async (e) => {
    e.preventDefault();
    if (!loginStudentName.trim()) {
      setLoginError("Please enter your full name.");
      return;
    }
    setLoginError("Checking your name…");
    try {
      const { ok, status, data } = await platformApi("login", {
        name: loginStudentName.trim(),
        pin: loginStudentPin.trim()
      });
      if (!ok) {
        setLoginError(
          status === 404
            ? "Student name not found. Check your spelling or ask Teacher Bruno."
            : status === 401
              ? "Incorrect Student Password. Ask Teacher Bruno if you forgot your password."
              : status === 429
                ? "Too many tries. Wait a few minutes and try again."
                : "Could not connect. Check your internet and try again."
        );
        return;
      }
      platformAuth.sessionToken = data.sessionToken;
      platformAuth.studentId = data.student.id;
      try { sessionStorage.setItem("tb-student-session", data.sessionToken); } catch (err) {}
      setLoginError("");
      setSelectedStudentId(data.student.id);
      const activeLes = LESSONS.find((l) => l.id === data.student.activeLessonId) || LESSONS[0];
      setSelectedLevelFilter(activeLes.level);
      setCurrentLessonId(activeLes.id);
      applyStudentSync(data.student, data.league);
      setAuthSession("student");
    } catch (err) {
      setLoginError("Could not connect. Check your internet and try again.");
    }
  };

  const handleTeacherLogin = async (e) => {
    e.preventDefault();
    setLoginError("Checking…");
    const data = await teacherSignIn(loginTeacherEmail, loginTeacherPassword);
    if (!data) {
      setLoginError("Incorrect e-mail or password. Use the same login as your gestão.");
      return;
    }
    platformAuth.teacherIdToken = data.idToken;
    platformAuth.teacherRefreshToken = data.refreshToken;
    platformAuth.teacherEmail = data.email;
    try {
      sessionStorage.setItem("tb-teacher-session", JSON.stringify({ refreshToken: data.refreshToken, email: data.email }));
    } catch (err) {}
    setLoginError("");
    setAuthSession("teacher");
  };

  const handleLogout = () => {
    platformAuth.sessionToken = null;
    platformAuth.studentId = null;
    platformAuth.teacherIdToken = null;
    platformAuth.teacherRefreshToken = null;
    platformAuth.teacherEmail = null;
    try {
      sessionStorage.removeItem("tb-student-session");
      sessionStorage.removeItem("tb-teacher-session");
    } catch (err) {}
    setAuthSession(null);
    setLoginStudentName("");
    setLoginStudentPin("");
    setLoginTeacherPassword("");
    setLoginError("");
  };

  // ==========================================================================
  // FRONT PAGE: DUAL ROLE LOGIN + TEACHER BRUNO VISUAL BRAND IDENTITY
  // ==========================================================================
  if (!authSession) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden bg-[#0E234B] text-white relative flex flex-col justify-between">
        <TeacherBrunoBrandWaves />

        <header className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-5 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-16 sm:h-20 shrink-0 flex items-center">
              <TeacherBrunoLogo className="h-full" />
            </div>
            <span className="hidden sm:block text-sm text-[#FFC72C] font-extrabold leading-tight">
              English Conversation<br />Academy
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 bg-[#0E234B]/90 border border-white/20 px-3 py-1.5 rounded-full text-xs font-extrabold text-[#FFC72C] shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#FFC72C]" />
              <span>A1 • A2 • B1 • B2 • C1</span>
            </div>
            {installPrompt && (
              <button
                type="button"
                onClick={async () => { installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null); }}
                className="px-3.5 py-2 rounded-full bg-[#FFC72C] text-[#0E234B] text-xs font-black shadow-md hover:bg-amber-300 transition-colors"
              >
                📲 Install App
              </button>
            )}
          </div>
        </header>

      {authSession === "student" && getUnreadTeacherReplies(activeStudent).length > 0 && (
        <div className="bg-[#FFC72C] text-[#0E234B] px-4 py-3 shadow-md">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-extrabold flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0E234B] opacity-60"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#0E234B]"></span>
              </span>
              Teacher Bruno replied to you! {getUnreadTeacherReplies(activeStudent).length} new voice message{getUnreadTeacherReplies(activeStudent).length > 1 ? "s" : ""} waiting — open the Speaking Studio to listen.
            </p>
            <button
              onClick={markTeacherRepliesSeen}
              className="text-xs font-black bg-[#0E234B] text-[#FFC72C] px-3 py-1.5 rounded-xl hover:bg-[#0A1B3A] transition-colors"
            >
              Got it!
            </button>
          </div>
        </div>
      )}

        <main className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 bg-[#0E234B]/85 lg:bg-transparent p-5 sm:p-0 rounded-3xl border border-white/10 lg:border-none">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFC72C] text-[#0E234B] text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-sm">
              <Mic className="w-3.5 h-3.5" /> Interactive Speaking & Listening Platform
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white">
              Speak English with{" "}
              <span className="text-[#FFC72C] underline decoration-[#FFC72C]/60 underline-offset-8">
                Confidence
              </span>{" "}
              Every Single Week.
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-blue-100 max-w-xl leading-relaxed">
              Welcome to <strong className="text-white">Teacher Bruno's Conversation Portal</strong>.
              Practice real-life English across 60 guided lessons — 20 in A1 alone, from the
              coffee shop to the family WhatsApp group. Listen, speak, re-record with focused
              feedback, negotiate in live role plays, and review a little every day!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 max-w-2xl">
              <div className="bg-[#0A1B3A]/90 border border-white/15 rounded-2xl p-4">
                <div className="w-9 h-9 rounded-xl bg-[#FFC72C]/20 text-[#FFC72C] flex items-center justify-center mb-2">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-sm text-white">60 Structured Lessons</h3>
                <p className="text-xs text-blue-200 mt-1">
                  A1 to C1 roadmap — 20 everyday-life lessons in A1, unlocked weekly by Teacher Bruno.
                </p>
              </div>

              <div className="bg-[#0A1B3A]/90 border border-white/15 rounded-2xl p-4">
                <div className="w-9 h-9 rounded-xl bg-[#FFC72C]/20 text-[#FFC72C] flex items-center justify-center mb-2">
                  <Mic className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-sm text-white">Speak, Fix & Re-Record</h3>
                <p className="text-xs text-blue-200 mt-1">
                  Focused AI feedback, live role plays that negotiate with you, and voice replies from Teacher Bruno.
                </p>
              </div>

              <div className="bg-[#0A1B3A]/90 border border-white/15 rounded-2xl p-4">
                <div className="w-9 h-9 rounded-xl bg-[#FFC72C]/20 text-[#FFC72C] flex items-center justify-center mb-2">
                  <Trophy className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-sm text-white">Daily Review & XP</h3>
                <p className="text-xs text-blue-200 mt-1">
                  A few minutes of smart review every day, plus XP, ranks and streaks as you level up.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white text-slate-800 rounded-3xl shadow-2xl border-4 border-[#0E234B] p-5 sm:p-8 space-y-5">
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setLoginRoleTab("student");
                    setLoginError("");
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
                    loginRoleTab === "student"
                      ? "bg-[#0E234B] text-[#FFC72C] shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <UserCheck className="w-4 h-4" /> Student Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginRoleTab("teacher");
                    setLoginError("");
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
                    loginRoleTab === "teacher"
                      ? "bg-[#0E234B] text-[#FFC72C] shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <KeyRound className="w-4 h-4" /> Teacher Login
                </button>
              </div>

              {loginError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold px-3.5 py-2.5 rounded-xl">
                  {loginError}
                </div>
              )}

              {loginRoleTab === "student" ? (
                <form onSubmit={handleStudentLogin} className="space-y-4">
                  <div>
                    <h2 className="text-xl font-black text-[#0E234B]">Welcome Back, Student!</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Enter your name and personal student password to open your lessons.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Student Name
                    </label>
                    <input
                      type="text"
                      required
                      value={loginStudentName}
                      onChange={(e) => setLoginStudentName(e.target.value)}
                      placeholder="Enter your full name (e.g., Ana Clara)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#0E234B]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Student Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswordInput ? "text" : "password"}
                        required
                        value={loginStudentPin}
                        onChange={(e) => setLoginStudentPin(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E234B]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswordInput(!showPasswordInput)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      >
                        {showPasswordInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-xl bg-[#0E234B] hover:bg-[#14336B] text-[#FFC72C] font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Enter My Classroom</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleTeacherLogin} className="space-y-4">
                  <div>
                    <h2 className="text-xl font-black text-[#0E234B]">Teacher Bruno Login</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Manage students, open or lock lessons (A1–C1), and review student voice recordings.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Teacher E-mail (same as gestão)
                    </label>
                    <input
                      type="email"
                      required
                      value={loginTeacherEmail}
                      onChange={(e) => setLoginTeacherEmail(e.target.value)}
                      placeholder="srcutrim@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E234B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Teacher Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswordInput ? "text" : "password"}
                        required
                        value={loginTeacherPassword}
                        onChange={(e) => setLoginTeacherPassword(e.target.value)}
                        placeholder="Enter your gestão password"
                        className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E234B]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswordInput(!showPasswordInput)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      >
                        {showPasswordInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-xl bg-[#FFC72C] hover:bg-yellow-300 text-[#0E234B] font-black text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>Access Teacher Dashboard</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </main>

        <footer className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-bold">
          <span className="text-blue-200 bg-[#0E234B]/80 px-3 py-1 rounded-full">
            © {new Date().getFullYear()} Teacher Bruno • English Conversation Academy
          </span>
          <span className="text-[#0E234B] bg-[#FFC72C] px-3 py-1 rounded-full shadow-xs">
            Interactive Speaking & AI Coaching Platform
          </span>
        </footer>
      </div>
    );
  }

  // ==========================================================================
  // AUTHENTICATED STUDENT CLASSROOM & TEACHER BRUNO DASHBOARD
  // ==========================================================================
  const studentLevel = getLevel(activeStudent?.xp || 0);
  const studentRank = studentLevel.title;
  const streakState = getStreakState(activeStudent || {});

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-800 flex flex-col">
      {loadingAudioState && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-sm bg-[#0E234B] text-white border-2 border-[#FFC72C] px-4 py-3.5 rounded-2xl shadow-2xl space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-end gap-0.5 h-4">
                <span className="w-1 h-2 bg-[#FFC72C] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1 h-4 bg-[#FFC72C] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1 h-2.5 bg-[#FFC72C] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </span>
              <span className="text-xs font-extrabold text-white">Generating Gemini AI Voice...</span>
            </div>
            <span className="text-xs font-black text-[#FFC72C] tabular-nums">
              {loadingAudioState.percent}%
            </span>
          </div>
          <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#FFC72C] rounded-full transition-all duration-200 ease-out"
              style={{ width: `${loadingAudioState.percent}%` }}
            />
          </div>
        </div>
      )}
      {ttsWarning && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[92%] bg-rose-600 text-white border-2 border-[#FFC72C] px-4 py-3 rounded-2xl shadow-2xl flex items-start justify-between gap-3">
          <div className="text-xs font-bold leading-snug">{ttsWarning}</div>
          <button
            type="button"
            onClick={() => setTtsWarning(null)}
            className="text-xs font-black bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded-lg shrink-0"
          >
            ✕
          </button>
        </div>
      )}
      {saveToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[92%] bg-[#0E234B] text-white border-2 border-[#FFC72C] px-4 py-3 rounded-2xl shadow-2xl text-sm font-extrabold text-center">
          {saveToast}
        </div>
      )}
      {xpToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0E234B] text-[#FFC72C] border-2 border-[#FFC72C] px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 animate-bounce">
          <Zap className="w-5 h-5" />
          <div>
            <p className="text-xs font-black">+{xpToast.points} XP Earned!</p>
            <p className="text-[11px] text-white font-semibold">{xpToast.label}</p>
          </div>
        </div>
      )}

      <CelebrationOverlay celebration={celebration} onClose={() => setCelebration(null)} />

      {/* Branded Navy & Gold Top Header */}
      <header className="relative bg-[#0E234B] text-white shadow-md overflow-hidden">
        <TeacherBrunoBrandWaves />
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
          <div className="flex items-center gap-2.5 order-1">
            <div className="h-11 sm:h-14 shrink-0 flex items-center">
              <TeacherBrunoLogo className="h-full" />
            </div>
            <p className="hidden sm:block text-xs text-[#FFC72C] font-extrabold leading-tight">
              {authSession === "teacher" ? "Admin Portal" : activeStudent.name}
            </p>
          </div>

          {/* Center Controls */}
          <div className="grid grid-cols-3 sm:flex items-center gap-2 order-3 sm:order-2 w-full sm:w-auto">
            {authSession === "teacher" ? (
              <div className="flex items-center justify-center gap-1.5 bg-[#0E234B]/95 h-10 px-2.5 rounded-xl border border-white/25 shadow-sm min-w-0">
                <span className="text-[11px] font-medium text-blue-200 hidden md:inline">Student:</span>
                <select
                  value={selectedStudentId}
                  onChange={(e) => {
                    const stu = students.find((s) => s.id === e.target.value);
                    setSelectedStudentId(e.target.value);
                    if (stu) {
                      const activeLes = LESSONS.find((l) => l.id === stu.activeLessonId) || LESSONS[0];
                      setSelectedLevelFilter(activeLes.level);
                      setCurrentLessonId(activeLes.id);
                    }
                  }}
                  className="bg-transparent text-xs sm:text-sm font-bold text-white focus:outline-none cursor-pointer w-full sm:w-auto"
                >
                  {students.map((stu) => (
                    <option key={stu.id} value={stu.id} className="text-slate-900">
                      {stu.name} ({stu.xp || 0} XP)
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-1.5 bg-[#0E234B]/95 h-10 px-2.5 rounded-xl border border-white/25 shadow-sm min-w-0">
                <UserCheck className="w-3.5 h-3.5 text-[#FFC72C]" />
                <span className="text-xs font-bold text-white truncate max-w-[110px] sm:max-w-none">
                  {activeStudent.name}
                </span>
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 bg-[#0E234B]/95 h-10 px-2.5 rounded-xl border border-white/25 shadow-sm text-xs font-extrabold whitespace-nowrap">
              <span className="flex items-center gap-1 text-orange-400">
                <Flame className="w-3.5 h-3.5" /> {streakState.streak}d
                {streakState.freezes > 0 && (
                  <span className="flex items-center gap-0.5 text-sky-300" title="Streak Freezes">
                    <Snowflake className="w-3.5 h-3.5" />{streakState.freezes}
                  </span>
                )}
              </span>
              <span className="text-white/25">|</span>
              <span className="flex items-center gap-1 text-[#FFC72C]">
                <Zap className="w-3.5 h-3.5" /> {activeStudent.xp || 0} XP
              </span>
            </div>

            <div className="flex items-center justify-center gap-1.5 bg-[#0E234B]/95 h-10 px-2.5 rounded-xl border border-white/25 shadow-sm min-w-0">
              <Volume2 className="w-3.5 h-3.5 text-[#FFC72C] shrink-0" />
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer w-full min-w-0 truncate"
              >
                {TTS_VOICES.map((v) => (
                  <option key={v.id} value={v.id} className="text-slate-900">
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 order-2 sm:order-3 ml-auto sm:ml-0">
            {authSession === "student" && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifications((v) => !v)}
                  aria-label="Notifications"
                  className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-[#0E234B]/95 hover:bg-[#0A1B3A] border border-white/25 shadow-sm transition-colors"
                >
                  <Bell className="w-5 h-5 text-[#FFC72C]" />
                  {getUnreadTeacherReplies(activeStudent).length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-[#0E234B]">
                      {getUnreadTeacherReplies(activeStudent).length}
                    </span>
                  )}
                </button>
                {showNotifications && (
                  <div className="fixed right-3 top-[72px] z-[70] w-[86vw] max-w-sm bg-white text-[#0E234B] rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 bg-[#0E234B] text-white">
                      <p className="text-sm font-black flex items-center gap-2"><Bell className="w-4 h-4 text-[#FFC72C]" /> Notifications</p>
                      {!pushEnabled && (
                        <button
                          onClick={enablePushNotifications}
                          className="text-[11px] font-extrabold bg-[#FFC72C] text-[#0E234B] px-2.5 py-1 rounded-lg hover:bg-amber-300"
                        >
                          Enable phone notifications
                        </button>
                      )}
                      {getUnreadTeacherReplies(activeStudent).length > 0 && (
                        <button
                          onClick={markTeacherRepliesSeen}
                          className="text-[11px] font-extrabold text-[#FFC72C] hover:underline"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100">
                      {getAllTeacherReplies(activeStudent).length === 0 ? (
                        <p className="px-4 py-6 text-sm text-slate-500 text-center">
                          No notifications yet. When Teacher Bruno replies to your recordings, it will appear here.
                        </p>
                      ) : (
                        getAllTeacherReplies(activeStudent).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => openNotification(n)}
                            className={`w-full text-left px-4 py-3 flex gap-3 hover:bg-amber-100 transition-colors ${n.unread ? "bg-amber-50" : "bg-white"}`}
                          >
                            <span className="text-lg shrink-0">🎧</span>
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold">
                                Teacher Bruno replied to "{n.title}"
                                {n.unread && <span className="ml-2 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black align-middle">NEW</span>}
                              </p>
                              <p className="text-xs text-slate-600 mt-0.5">{n.note}</p>
                              <p className="text-[10px] text-slate-400 font-bold mt-1">{n.sentAt} • Tap to listen to Teacher Bruno's reply</p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {authSession === "teacher" && (
              <button
                onClick={() => {
                  setNewGeminiKeyDraft(customGeminiKey || "");
                  setShowChangePassModal(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#0E234B]/90 hover:bg-[#0A1B3A] text-[11px] sm:text-xs font-bold text-[#FFC72C] border border-white/20 transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin PIN & API</span>
                <span className="sm:hidden">API</span>
              </button>
            )}

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-[#0E234B]/95 hover:bg-[#0A1B3A] text-[#FFC72C] border border-white/25 text-sm font-extrabold shadow-sm transition-all"
            >
              <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>


      {/* Install app banner */}
      {!isStandaloneApp && !installDismissed && (
        <div className="bg-[#0E234B] border-t border-white/15 text-white px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-extrabold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FFC72C]" />
              {installPrompt
                ? "Install the Teacher Bruno app on your home screen!"
                : isIOSDevice
                ? "Install the app: tap the Share button below, then \"Add to Home Screen\""
                : "Install the app: tap the ⋮ menu in Chrome, then \"Install app\" / \"Add to Home screen\""}
            </p>
            <div className="flex items-center gap-2">
              {installPrompt && (
                <button
                  onClick={async () => { installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null); }}
                  className="text-xs font-black bg-[#FFC72C] text-[#0E234B] px-3.5 py-2 rounded-xl hover:bg-amber-300 transition-colors"
                >
                  Install App
                </button>
              )}
              <button
                onClick={() => { setInstallDismissed(true); try { localStorage.setItem("tb-install-dismissed", "1"); } catch (e) {} }}
                className="text-xs font-bold text-blue-200 hover:text-white px-2 py-2"
              >
                Not now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student progress + streak card */}
      {authSession === "student" && (() => {
        const level = activeStudent.level || "A1";
        const unitLessons = LESSONS.filter((l) => l.level === level);
        let answeredTotal = 0;
        let questionsTotal = 0;
        unitLessons.forEach((lesson) => {
          const p = getLessonCompletion(activeStudent, lesson);
          answeredTotal += p.answered;
          questionsTotal += p.total;
        });
        const pct = questionsTotal > 0 ? Math.round((answeredTotal / questionsTotal) * 100) : 0;
        const remaining = questionsTotal - answeredTotal;
        const practicedToday = streakState.practicedToday;
        const dailyGoal = getDailyGoal(activeStudent);
        return (
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-[#0E234B]">
                  {remaining === 0
                    ? `Unit ${level} complete — your certificate is unlocked!`
                    : `You're ${remaining} question${remaining === 1 ? "" : "s"} away from your Unit ${level} certificate`}
                </p>
                <div className="mt-2 h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0E234B] to-[#FFC72C] transition-all duration-700"
                    style={{ width: `${Math.max(pct, 2)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] font-bold text-slate-500">
                  {answeredTotal}/{questionsTotal} questions answered in Unit {level} (warm-ups + Final Tests) • {pct}%
                </p>
              </div>
              {!pushEnabled && (
                <button
                  onClick={enablePushNotifications}
                  className="shrink-0 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#0E234B] text-[#FFC72C] text-sm font-black hover:bg-[#14336B] transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  Turn on notifications
                </button>
              )}
              <div className="shrink-0 flex items-center gap-3">
                <DailyGoalRing count={dailyGoal.count} goal={dailyGoal.goal} />
                <div className="text-left leading-tight">
                  <p className="text-sm font-black text-[#0E234B]">
                    {dailyGoal.complete ? "Daily goal done!" : "Daily goal"}
                  </p>
                  <p className="text-[11px] font-bold text-slate-500">
                    {dailyGoal.complete ? "Amazing work today!" : `Answer ${dailyGoal.goal - dailyGoal.count} more question${dailyGoal.goal - dailyGoal.count === 1 ? "" : "s"}`}
                  </p>
                </div>
              </div>
              <div className={`shrink-0 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border ${practicedToday ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-amber-50 border-amber-200 text-amber-800"}`}>
                <Flame className={`w-5 h-5 ${practicedToday ? "text-emerald-500" : "text-orange-500"}`} />
                <div className="text-left leading-tight">
                  <p className="text-sm font-black">{streakState.streak}-day streak</p>
                  <p className="text-[11px] font-bold opacity-80">
                    {practicedToday ? "Practiced today. Great job!" : streakState.freezeWillProtect ? "Freeze protecting you — practice today!" : "Practice today to keep it alive!"}
                  </p>
                  <p className="text-[11px] font-bold opacity-80 flex items-center gap-1">
                    <Snowflake className="w-3 h-3" /> {streakState.freezes} freeze{streakState.freezes === 1 ? "" : "s"} • earn one every 7 days
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Mistake Repetition: corrections due today */}
      {authSession === "student" && (() => {
        const stats = reviewStats(activeStudent);
        if (stats.total === 0) return null;
        return (
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5">
            <div className="bg-[#0E234B] text-white rounded-3xl shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black flex items-center gap-2">
                  <RotateCcw className="w-5 h-5 text-[#FFC72C]" /> Daily review — speak from memory
                  {stats.due > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFC72C] text-[#0E234B] text-xs font-black">
                      {stats.due} due today
                    </span>
                  )}
                </p>
                <p className="text-[11px] font-bold text-blue-200 mt-1">
                  {stats.due > 0
                    ? "Corrections + expressions from past lessons, spaced until automatic. 5–10 minutes of speaking!"
                    : `All caught up! ${stats.upcoming} coming up • ${stats.mastered} mastered 🏆`}
                  {stats.topPatterns.length > 0 && ` • Focus: ${stats.topPatterns[0].pattern}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("speaking");
                  setStudioMode("fixit");
                  setTimeout(() => document.getElementById("speaking-studio")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
                }}
                className="shrink-0 px-4 py-2.5 rounded-2xl bg-[#FFC72C] text-[#0E234B] text-sm font-black hover:bg-amber-300 transition-colors"
              >
                {stats.due > 0 ? `Start review (${stats.due})` : "See my corrections"}
              </button>
            </div>
          </div>
        );
      })()}

      {/* Weekly League + Badges */}
      {authSession === "student" && (() => {
        const board = getWeeklyLeaderboard(
          authSession === "teacher"
            ? students
            : leagueStudents.map((s) => (s.id === activeStudent?.id ? { ...s, xp: activeStudent.xp, weekKey: activeStudent.weekKey, weeklyXp: activeStudent.weeklyXp } : s))
        );
        const badges = getBadges(activeStudent, LESSONS);
        const earnedCount = badges.filter((b) => b.earned).length;
        return (
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-5">
              <h3 className="font-black text-sm text-[#0E234B] flex items-center gap-2">
                <Medal className="w-5 h-5 text-[#FFC72C]" /> Weekly League
                <span className="text-[11px] font-bold text-slate-400">XP this week • resets Monday</span>
              </h3>
              <div className="mt-3 space-y-1.5">
                {board.length === 0 && <p className="text-xs text-slate-500 font-bold">No students yet.</p>}
                {board.map((row) => (
                  <div key={row.id} className={`flex items-center gap-3 px-3 py-2 rounded-2xl border ${row.id === activeStudent.id ? "bg-[#0E234B] text-white border-[#0E234B]" : "bg-slate-50 border-slate-200 text-slate-700"}`}>
                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${row.rank === 1 ? "bg-[#FFC72C] text-[#0E234B]" : row.id === activeStudent.id ? "bg-white/15 text-[#FFC72C]" : "bg-slate-200 text-slate-600"}`}>{row.rank}</span>
                    <span className="flex-1 min-w-0 truncate text-sm font-extrabold">
                      {row.firstName}{row.id === activeStudent.id ? " (you)" : ""}
                      <span className={`block text-[10px] font-bold ${row.id === activeStudent.id ? "text-blue-200" : "text-slate-400"}`}>Level {row.level.level} • {row.level.title}</span>
                    </span>
                    <span className={`text-sm font-black flex items-center gap-1 ${row.id === activeStudent.id ? "text-[#FFC72C]" : "text-[#0E234B]"}`}>
                      <Zap className="w-4 h-4" /> {row.weeklyXp} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-5">
              <h3 className="font-black text-sm text-[#0E234B] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#FFC72C]" /> My Badges
                <span className="text-[11px] font-bold text-slate-400">{earnedCount}/{badges.length} earned</span>
              </h3>
              <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
                {badges.map((badge) => {
                  const Icon = BADGE_ICONS[badge.icon] || Award;
                  return (
                    <div key={badge.id} title={badge.how} className={`rounded-2xl border p-2.5 text-center ${badge.earned ? "bg-[#0E234B] border-[#0E234B] text-white" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                      <div className={`mx-auto w-9 h-9 rounded-xl flex items-center justify-center ${badge.earned ? "bg-[#FFC72C] text-[#0E234B]" : "bg-slate-200 text-slate-400"}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className="mt-1.5 text-[10px] font-black leading-tight">{badge.name}</p>
                      <p className={`text-[9px] font-bold leading-tight mt-0.5 ${badge.earned ? "text-[#FFC72C]" : "text-slate-400"}`}>{badge.earned ? "Earned!" : badge.how}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Main Content Layout */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
        {authSession === "teacher" ? (
          /* ================================================================ */
          /* TEACHER BRUNO ADMIN DASHBOARD                                    */
          /* ================================================================ */
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0E234B] bg-[#FFC72C]/40 px-3 py-1 rounded-full mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Cloud Sync: {cloudSyncStatus === "synced" ? "Connected & Live" : "Active"}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0E234B]">
                  Teacher Bruno Control Center
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Manage your students, unlock weekly lessons, assign homework, and send voice feedback.
                </p>
              </div>

              <div className="flex overflow-x-auto pb-1 sm:pb-0 gap-2">
                {[
                  { id: "classroom", label: "🎓 Área do Professor" },
                  { id: "students", label: "Students & Info" },
                  { id: "progress", label: "Student Progress" },
                  { id: "lessons", label: "Unlock Lessons (A1–C1)" },
                  { id: "homework", label: "Assign Homework" },
                  { id: "submissions", label: `Voice Grading (${(activeStudent?.submissions || []).length})` }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTeacherSubTab(t.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 transition-all ${
                      teacherSubTab === t.id
                        ? "bg-[#0E234B] text-[#FFC72C] shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {teacherSubTab === "classroom" && (
              <TeacherClassroom
                students={students}
                activeStudent={activeStudent}
                onSelectStudent={setSelectedStudentId}
                lessons={LESSONS}
                onUpdateStudent={(updated) => {
                  setStudents((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
                  persistStudentToCloud(updated);
                }}
                onPlayVoice={playNaturalVoice}
                loadingAudioState={loadingAudioState}
                playingTextId={playingTextId}
                isAudioReady={isAudioReady}
                loadListeningAudio={(script) => fetchGeminiTtsUrl(script, selectedVoice)}
                teacherReply={{
                  isRecording: isTeacherRecording,
                  replyingSubId,
                  setReplyingSubId,
                  noteText: teacherNoteText,
                  setNoteText: setTeacherNoteText,
                  onStartReply: handleStartTeacherReply,
                  onStopReply: handleStopTeacherReply,
                  onQuickVerdict: sendTeacherTextFeedback
                }}
              />
            )}

            {teacherSubTab === "students" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                  <h3 className="font-black text-lg text-[#0E234B] flex items-center gap-2">
                    <Plus className="w-5 h-5" /> Add New Student
                  </h3>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newStudentName.trim()) return;
                      const firstLessonForLevel =
                        LESSONS.find((l) => l.level === newStudentLevel)?.id || "a1-l1";
                      const created = {
                        id: `stu-${Date.now()}`,
                        name: newStudentName.trim(),
                        level: newStudentLevel,
                        pin: newStudentPin.trim() || "1234",
                        activeLessonId: firstLessonForLevel,
                        unlockedLessons: ["a1-l1", firstLessonForLevel],
                        completedLessons: [],
                        lessonGrades: {},
                        homeworkLessons: [firstLessonForLevel],
                        xp: 50,
                        streak: 1,
                        submissions: [],
                        mistakeBank: []
                      };
                      setStudents((prev) => [...prev, created]);
                      setSelectedStudentId(created.id);
                      persistStudentToCloud(created);
                      setNewStudentName("");
                    }}
                    className="space-y-3"
                  >
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Student Full Name</label>
                      <input
                        type="text"
                        required
                        value={newStudentName}
                        onChange={(e) => setNewStudentName(e.target.value)}
                        placeholder="e.g., Mariana Oliveira"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Starting Level</label>
                        <select
                          value={newStudentLevel}
                          onChange={(e) => setNewStudentLevel(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                        >
                          {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">4-Digit Login PIN</label>
                        <input
                          type="text"
                          required
                          value={newStudentPin}
                          onChange={(e) => setNewStudentPin(e.target.value)}
                          placeholder="1234"
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-mono"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#0E234B] hover:bg-[#14336B] text-[#FFC72C] font-extrabold text-sm shadow-sm"
                    >
                      Save Student Profile
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                  <h3 className="font-black text-lg text-[#0E234B]">
                    Enrolled Students ({students.length})
                  </h3>
                  <div className="space-y-3">
                    {students.map((stu) => {
                      const isEditing = editingStudentId === stu.id;
                      const stuGrades = Object.values(stu.lessonGrades || {}).filter(
                        (g) => typeof g === "number"
                      );
                      const stuAvg =
                        stuGrades.length > 0
                          ? Math.round(
                              stuGrades.reduce((sum, val) => sum + val, 0) / stuGrades.length
                            )
                          : null;
                      const completedCount = (stu.completedLessons || []).length;

                      return (
                        <div
                          key={stu.id}
                          className={`p-4 rounded-2xl border space-y-3 transition-all ${
                            stu.id === selectedStudentId
                              ? "border-[#0E234B] bg-[#0E234B]/5"
                              : "border-slate-200 bg-slate-50"
                          }`}
                        >
                          {isEditing ? (
                            <div className="space-y-3 bg-white p-3.5 rounded-xl border border-slate-300">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-black uppercase text-[#0E234B]">
                                  Editing Student Profile
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setEditingStudentId(null)}
                                  className="text-xs font-bold text-slate-400 hover:text-slate-700"
                                >
                                  Cancel
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    Full Name
                                  </label>
                                  <input
                                    type="text"
                                    value={editStudentDraft.name}
                                    onChange={(e) =>
                                      setEditStudentDraft((d) => ({ ...d, name: e.target.value }))
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                      CEFR Level
                                    </label>
                                    <select
                                      value={editStudentDraft.level}
                                      onChange={(e) =>
                                        setEditStudentDraft((d) => ({ ...d, level: e.target.value }))
                                      }
                                      className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                                    >
                                      {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
                                        <option key={lvl} value={lvl}>
                                          {lvl}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                      Login PIN
                                    </label>
                                    <input
                                      type="text"
                                      value={editStudentDraft.pin}
                                      onChange={(e) =>
                                        setEditStudentDraft((d) => ({ ...d, pin: e.target.value }))
                                      }
                                      className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    Total XP
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    value={editStudentDraft.xp}
                                    onChange={(e) =>
                                      setEditStudentDraft((d) => ({
                                        ...d,
                                        xp: Number(e.target.value) || 0
                                      }))
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    Streak (Days)
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    value={editStudentDraft.streak}
                                    onChange={(e) =>
                                      setEditStudentDraft((d) => ({
                                        ...d,
                                        streak: Number(e.target.value) || 0
                                      }))
                                    }
                                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                                  />
                                </div>
                              </div>
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!editStudentDraft.name.trim()) return;
                                    setStudents((prev) =>
                                      prev.map((item) => {
                                        if (item.id !== stu.id) return item;
                                        const updated = {
                                          ...item,
                                          name: editStudentDraft.name.trim(),
                                          level: editStudentDraft.level,
                                          pin: editStudentDraft.pin.trim() || "1234",
                                          xp: Number(editStudentDraft.xp) || 0,
                                          streak: Number(editStudentDraft.streak) || 1
                                        };
                                        persistStudentToCloud(updated);
                                        return updated;
                                      })
                                    );
                                    setEditingStudentId(null);
                                  }}
                                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
                                >
                                  Save Changes
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-black text-slate-900">{stu.name}</span>
                                  <span className="px-2 py-0.5 rounded-md bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold">
                                    {stu.level}
                                  </span>
                                  <span className="text-xs font-mono text-slate-500">
                                    PIN: {stu.pin}
                                  </span>
                                  {stuAvg !== null && (
                                    <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-black">
                                      Avg Grade: {stuAvg}%
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500">
                                  {stu.xp || 0} XP (Level {getLevel(stu.xp).level} {getLevel(stu.xp).title}) • {currentWeeklyXp(stu)} XP this week •{" "}
                                  {getStreakState(stu).streak}d streak • {getStreakState(stu).freezes} freezes •{" "}
                                  {getBadges(stu, LESSONS).filter((b) => b.earned).length} badges •{" "}
                                  <strong>{completedCount}/{LESSONS.length}</strong> lessons completed •{" "}
                                  {(stu.unlockedLessons || []).length} unlocked •{" "}
                                  {(stu.submissions || []).length} voice recordings
                                </p>
                                <p className="text-xs text-slate-500">
                                  🔁 Reviews: {reviewStats(stu).due} due • {reviewStats(stu).upcoming} upcoming • {reviewStats(stu).mastered} mastered
                                  {reviewStats(stu).topPatterns.length > 0 &&
                                    ` • Top patterns: ${reviewStats(stu).topPatterns.map((t) => `${t.pattern} (${t.count})`).join(", ")}`}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedStudentId(stu.id);
                                    setProgressUnitFilter(stu.level || "A1");
                                    setTeacherSubTab("progress");
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold hover:bg-[#14336B]"
                                >
                                  View Progress
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedStudentId(stu.id);
                                    setEditingStudentId(stu.id);
                                    setEditStudentDraft({
                                      name: stu.name,
                                      level: stu.level || "A1",
                                      pin: String(stu.pin || "1234"),
                                      xp: Number(stu.xp) || 0,
                                      streak: Number(stu.streak) || 1
                                    });
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#0E234B] hover:bg-slate-100"
                                >
                                  Edit Info
                                </button>
                                {students.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setStudents((prev) => prev.filter((item) => item.id !== stu.id));
                                      removeStudentFromCloud(stu.id);
                                      if (selectedStudentId === stu.id) {
                                        const nextStu = students.find((item) => item.id !== stu.id);
                                        if (nextStu) setSelectedStudentId(nextStu.id);
                                      }
                                    }}
                                    className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100"
                                    title="Remove Student"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {teacherSubTab === "progress" && (() => {
              const unitLessons = LESSONS.filter((l) => l.level === progressUnitFilter);
              const gradesMap = activeStudent.lessonGrades || {};
              const completedSet = new Set(activeStudent.completedLessons || []);
              const unlockedSet = new Set(
                activeStudent.unlockedLessons ||
                  LESSONS.filter((l) => !l.defaultLocked).map((l) => l.id)
              );

              const allGrades = Object.values(gradesMap).filter((g) => typeof g === "number");
              const overallAvg =
                allGrades.length > 0
                  ? Math.round(allGrades.reduce((a, b) => a + b, 0) / allGrades.length)
                  : null;

              return (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-black text-lg text-[#0E234B]">
                        Academic Progression & Grades: {activeStudent.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Track completed lessons across every CEFR unit, review AI scores, or enter/adjust lesson grades directly.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCertificateLevel(progressUnitFilter);
                        setShowCertificateModal(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#FFC72C] hover:bg-yellow-300 text-[#0E234B] text-xs font-black inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <FileBadge className="w-4 h-4" /> Preview Unit {progressUnitFilter} Certificate
                    </button>
                  </div>

                  {/* Overview Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-extrabold uppercase text-slate-400">
                        Current Level & XP
                      </p>
                      <p className="text-lg font-black text-[#0E234B] mt-0.5">
                        {activeStudent.level} • {activeStudent.xp || 0} XP
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-extrabold uppercase text-slate-400">
                        Total Lessons Completed
                      </p>
                      <p className="text-lg font-black text-emerald-700 mt-0.5">
                        {completedSet.size} / {LESSONS.length} Lessons
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-extrabold uppercase text-slate-400">
                        Overall Average Grade
                      </p>
                      <p className="text-lg font-black text-[#0E234B] mt-0.5">
                        {overallAvg !== null ? `${overallAvg}%` : "No Grades Yet"}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-extrabold uppercase text-slate-400">
                        Voice Submissions
                      </p>
                      <p className="text-lg font-black text-[#0E234B] mt-0.5">
                        {(activeStudent.submissions || []).length} Recordings
                      </p>
                    </div>
                  </div>

                  {/* Unit Progress Bars (A1 - C1) */}
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                    {["A1", "A2", "B1", "B2", "C1"].map((lvl) => {
                      const lvlLessons = LESSONS.filter((l) => l.level === lvl);
                      const doneInLvl = lvlLessons.filter(
                        (l) => completedSet.has(l.id) && typeof gradesMap[l.id] === "number"
                      ).length;
                      const pct = Math.round((doneInLvl / lvlLessons.length) * 100);
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setProgressUnitFilter(lvl)}
                          className={`p-3 rounded-2xl border text-left transition-all space-y-1.5 ${
                            progressUnitFilter === lvl
                              ? "border-[#0E234B] bg-[#0E234B] text-white shadow-xs"
                              : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-black">
                            <span>Unit {lvl}</span>
                            <span className={progressUnitFilter === lvl ? "text-[#FFC72C]" : "text-slate-500"}>
                              {doneInLvl}/10
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-black/15 overflow-hidden">
                            <div
                              className="h-full bg-[#FFC72C] rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Lesson-by-Lesson Grade & Completion Manager */}
                  <div className="border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden">
                    {unitLessons.map((lesson) => {
                      const currentGrade =
                        typeof gradesMap[lesson.id] === "number" ? gradesMap[lesson.id] : "";
                      const isDone = completedSet.has(lesson.id) && currentGrade !== "";
                      const isOpen = unlockedSet.has(lesson.id);
                      const lessonSubs = (activeStudent.submissions || []).filter(
                        (s) => s.lessonId === lesson.id
                      );
                      const lessonActivities = (activeStudent.activityLog || []).filter(
                        (a) => a.lessonId === lesson.id
                      );
                      const isExpanded = expandedProgressLessonId === lesson.id;

                      return (
                        <div
                          key={lesson.id}
                          className="p-3.5 sm:p-4 space-y-3 bg-white hover:bg-slate-50/70"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="px-2 py-0.5 rounded bg-[#0E234B] text-[#FFC72C] text-[10px] font-black">
                                  L{lesson.number}
                                </span>
                                <span className="font-black text-sm text-slate-900">
                                  {lesson.title}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                    isOpen
                                      ? "bg-blue-50 text-blue-700"
                                      : "bg-slate-100 text-slate-500"
                                  }`}
                                >
                                  {isOpen ? "Unlocked" : "Locked"}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500">
                                <strong>{lessonSubs.length}</strong> voice{" "}
                                {lessonSubs.length === 1 ? "recording" : "recordings"} •{" "}
                                <strong>{lessonActivities.length}</strong> logged activities •{" "}
                                {lesson.objective}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedProgressLessonId(isExpanded ? null : lesson.id)
                                }
                                className="px-3 py-1.5 rounded-xl bg-[#0E234B]/10 hover:bg-[#0E234B]/20 text-[#0E234B] text-xs font-extrabold"
                              >
                                {isExpanded
                                  ? "Hide Student Work ▲"
                                  : `Inspect Work & Audio (${lessonSubs.length + lessonActivities.length}) ▼`}
                              </button>
                              <label className="text-[11px] font-bold text-slate-500">Grade:</label>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                placeholder="0-100"
                                value={currentGrade}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  setStudents((prev) =>
                                    prev.map((stu) => {
                                      if (stu.id !== activeStudent.id) return stu;
                                      const nextGrades = { ...(stu.lessonGrades || {}) };
                                      const nextCompleted = new Set(stu.completedLessons || []);
                                      if (raw === "") {
                                        delete nextGrades[lesson.id];
                                        nextCompleted.delete(lesson.id);
                                      } else {
                                        const clamped = Math.max(0, Math.min(100, Number(raw) || 0));
                                        nextGrades[lesson.id] = clamped;
                                        nextCompleted.add(lesson.id);
                                      }
                                      const updated = {
                                        ...stu,
                                        lessonGrades: nextGrades,
                                        completedLessons: Array.from(nextCompleted)
                                      };
                                      persistStudentToCloud(updated);
                                      return updated;
                                    })
                                  );
                                }}
                                className="w-20 px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-black text-center"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setStudents((prev) =>
                                    prev.map((stu) => {
                                      if (stu.id !== activeStudent.id) return stu;
                                      const nextGrades = { ...(stu.lessonGrades || {}) };
                                      const nextCompleted = new Set(stu.completedLessons || []);
                                      if (isDone) {
                                        delete nextGrades[lesson.id];
                                        nextCompleted.delete(lesson.id);
                                      } else {
                                        nextGrades[lesson.id] =
                                          typeof nextGrades[lesson.id] === "number"
                                            ? nextGrades[lesson.id]
                                            : 95;
                                        nextCompleted.add(lesson.id);
                                      }
                                      const updated = {
                                        ...stu,
                                        lessonGrades: nextGrades,
                                        completedLessons: Array.from(nextCompleted)
                                      };
                                      persistStudentToCloud(updated);
                                      return updated;
                                    })
                                  );
                                }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                                  isDone
                                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                    : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                                }`}
                              >
                                {isDone ? "✓ Graded" : "Mark Graded"}
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 sm:p-4 space-y-3">
                              <h5 className="text-xs font-black uppercase text-[#0E234B]">
                                Everything {activeStudent.name} Did in Lesson {lesson.number}
                              </h5>

                              {lessonSubs.length === 0 && lessonActivities.length === 0 ? (
                                <p className="text-xs text-slate-500">
                                  No recorded audio or completed tasks in this lesson yet.
                                </p>
                              ) : (
                                <div className="space-y-3">
                                  {lessonSubs.map((sub) => {
                                    const playableSrc = sub.audioDataUrl || sub.audioUrl;
                                    return (
                                      <div
                                        key={sub.id}
                                        className="bg-white p-3 rounded-xl border border-slate-200 space-y-2"
                                      >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <span className="text-xs font-black text-[#0E234B]">
                                            🎙️ {sub.promptTitle} • {sub.submittedAt}
                                          </span>
                                          {sub.aiEvaluation && (
                                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">
                                              AI Score: {sub.aiEvaluation.score}/100
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-[11px] text-slate-500">
                                          Prompt: "{sub.promptQuestion}"
                                        </p>
                                        <StudentAudioPlayer
                                          audioDataUrl={sub.audioDataUrl}
                                          audioUrl={sub.audioUrl}
                                          className="h-9 w-full max-w-md"
                                        />
                                        {sub.aiEvaluation && (
                                          <div className="text-xs space-y-1 pt-1 border-t border-slate-100">
                                            <p className="font-bold text-slate-700">
                                              Student Said:{" "}
                                              <span className="font-normal">
                                                "{sub.aiEvaluation.transcript}"
                                              </span>
                                            </p>
                                            <p className="text-slate-600">{sub.aiEvaluation.feedback}</p>
                                          </div>
                                        )}

                                        {sub.teacherFeedback && (
                                          <div className="bg-[#0E234B] text-white p-3 rounded-xl space-y-1.5">
                                            <p className="text-[11px] font-extrabold text-[#FFC72C]">
                                              🎧 Teacher Bruno's Improvement Audio ({sub.teacherFeedback.sentAt})
                                            </p>
                                            <p className="text-xs text-blue-100">{sub.teacherFeedback.note}</p>
                                            {sub.teacherFeedback.audioDataUrl && (
                                              <StudentAudioPlayer
                                                audioDataUrl={sub.teacherFeedback.audioDataUrl}
                                                className="h-8 w-full max-w-md"
                                              />
                                            )}
                                          </div>
                                        )}

                                        <div className="flex flex-wrap gap-2">
                                          {sub.teacherFeedback && (
                                            <button
                                              type="button"
                                              onClick={() => deleteTeacherReply("submission", sub.id)}
                                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-extrabold hover:bg-rose-100"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" /> Delete my reply
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() => deleteStudentItem("submission", sub.id, "this student recording")}
                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-extrabold hover:bg-rose-100"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" /> Delete student recording
                                          </button>
                                        </div>

                                        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                          <input
                                            type="text"
                                            value={replyingSubId === sub.id ? teacherNoteText : ""}
                                            onChange={(e) => {
                                              setReplyingSubId(sub.id);
                                              setTeacherNoteText(e.target.value);
                                            }}
                                            placeholder="Optional improvement tip note for this question..."
                                            className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-slate-50"
                                          />
                                          {isTeacherRecording && replyingSubId === sub.id ? (
                                            <button
                                              type="button"
                                              onClick={handleStopTeacherReply}
                                              className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 animate-pulse"
                                            >
                                              <Square className="w-3.5 h-3.5" /> Stop & Send Audio Tip
                                            </button>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() => handleStartTeacherReply(sub.id, activeStudent.id)}
                                              className="px-3.5 py-1.5 rounded-xl bg-[#0E234B] hover:bg-[#14336B] text-[#FFC72C] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                                            >
                                              <Mic className="w-3.5 h-3.5" />
                                              {sub.teacherFeedback
                                                ? "Re-record Improvement Audio"
                                                : "Send Improvement Audio"}
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}

                                  {lessonActivities.map((act) => (
                                    <div
                                      key={act.id}
                                      className="bg-white p-3 rounded-xl border border-slate-200 space-y-2.5 text-xs"
                                    >
                                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div className="space-y-0.5">
                                          <span className="font-black text-[#0E234B]">
                                            {act.type === "quiz"
                                              ? "✅ Listening Quiz"
                                              : act.type === "draft"
                                              ? "✍️ Written Draft"
                                              : act.type === "flashcard"
                                              ? "🗂️ Flashcard"
                                              : act.type === "roleplay"
                                              ? "🎭 AI Role-Play"
                                              : "🎙️ Speaking Activity"}
                                            : {act.title}
                                          </span>
                                          <p className="text-slate-600">{act.detail}</p>
                                        </div>
                                        <span className="text-[11px] font-bold text-slate-400 shrink-0">
                                          {act.timestamp} (+{act.xp} XP)
                                        </span>
                                      </div>

                                      {act.teacherFeedback && (
                                        <div className="bg-[#0E234B] text-white p-3 rounded-xl space-y-1.5">
                                          <p className="text-[11px] font-extrabold text-[#FFC72C]">
                                            🎧 Teacher Bruno's Improvement Audio ({act.teacherFeedback.sentAt})
                                          </p>
                                          <p className="text-xs text-blue-100">{act.teacherFeedback.note}</p>
                                          {act.teacherFeedback.audioDataUrl && (
                                            <StudentAudioPlayer
                                              audioDataUrl={act.teacherFeedback.audioDataUrl}
                                              className="h-8 w-full max-w-md"
                                            />
                                          )}
                                        </div>
                                      )}

                                      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                        <input
                                          type="text"
                                          value={replyingActivityId === act.id ? teacherActivityNoteText : ""}
                                          onChange={(e) => {
                                            setReplyingActivityId(act.id);
                                            setTeacherActivityNoteText(e.target.value);
                                          }}
                                          placeholder="Optional tip note for this question..."
                                          className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-slate-50"
                                        />
                                        {isTeacherActivityRecording && replyingActivityId === act.id ? (
                                          <button
                                            type="button"
                                            onClick={handleStopTeacherActivityReply}
                                            className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 animate-pulse"
                                          >
                                            <Square className="w-3.5 h-3.5" /> Stop & Send Audio Tip
                                          </button>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => handleStartTeacherActivityReply(act.id, activeStudent.id)}
                                            className="px-3.5 py-1.5 rounded-xl bg-[#0E234B] hover:bg-[#14336B] text-[#FFC72C] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                                          >
                                            <Mic className="w-3.5 h-3.5" />
                                            {act.teacherFeedback
                                              ? "Re-record Improvement Audio"
                                              : "Send Improvement Audio"}
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Full Chronological Activity Feed Across All Lessons */}
                  <div className="pt-2 space-y-2.5">
                    <h4 className="font-black text-sm text-[#0E234B]">
                      Recent Activity Timeline ({(activeStudent.activityLog || []).length} total actions)
                    </h4>
                    {(activeStudent.activityLog || []).length === 0 ? (
                      <p className="text-xs text-slate-500 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                        As {activeStudent.name} answers quizzes, writes drafts, or records audio, every action will appear here in real time.
                      </p>
                    ) : (
                      <div className="max-h-72 overflow-y-auto border border-slate-200 rounded-2xl divide-y divide-slate-100 bg-slate-50">
                        {(activeStudent.activityLog || []).map((act) => {
                          const les = LESSONS.find((l) => l.id === act.lessonId);
                          return (
                            <div
                              key={act.id}
                              className="p-3 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                            >
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  {les && (
                                    <span className="px-2 py-0.5 rounded bg-[#0E234B] text-[#FFC72C] text-[10px] font-black">
                                      {les.level} L{les.number}
                                    </span>
                                  )}
                                  <span className="font-black text-slate-800">{act.title}</span>
                                </div>
                                <p className="text-slate-600">{act.detail}</p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[11px] font-bold text-slate-400">
                                  {act.timestamp} • <span className="text-emerald-700">+{act.xp} XP</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => deleteStudentItem("activity", act.id, "this activity")}
                                  aria-label="Delete activity"
                                  className="p-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {teacherSubTab === "lessons" && (
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-black text-lg text-[#0E234B]">
                      Lesson Access for {activeStudent.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Click any lesson below (including Lesson 1 & 2) to Unlock or Lock it immediately on {activeStudent.name}'s account.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setSelectedLevelFilter(lvl)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black ${
                          selectedLevelFilter === lvl
                            ? "bg-[#0E234B] text-[#FFC72C]"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setStudents((prev) =>
                          prev.map((stu) => {
                            if (stu.id !== activeStudent.id) return stu;
                            const nextSet = getStudentUnlockedSet(stu);
                            filteredLessons.forEach((l) => nextSet.add(l.id));
                            const updated = {
                              ...stu,
                              unlockedLessons: Array.from(nextSet)
                            };
                            persistStudentToCloud(updated);
                            return updated;
                          })
                        );
                      }}
                      className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold"
                    >
                      Unlock All {selectedLevelFilter}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStudents((prev) =>
                          prev.map((stu) => {
                            if (stu.id !== activeStudent.id) return stu;
                            const nextSet = getStudentUnlockedSet(stu);
                            filteredLessons.forEach((l) => nextSet.delete(l.id));
                            const updated = {
                              ...stu,
                              unlockedLessons: Array.from(nextSet)
                            };
                            persistStudentToCloud(updated);
                            return updated;
                          })
                        );
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-extrabold"
                    >
                      Lock All {selectedLevelFilter}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredLessons.map((lesson) => {
                    const unlocked = getStudentUnlockedSet(activeStudent).has(lesson.id);
                    return (
                      <div
                        key={lesson.id}
                        className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                          unlocked ? "bg-emerald-50/60 border-emerald-200" : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="text-[11px] font-extrabold text-slate-400">
                            {lesson.level} • Lesson {lesson.number}
                          </span>
                          <p className="font-bold text-sm text-slate-800 truncate">{lesson.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setStudents((prev) =>
                              prev.map((stu) => {
                                if (stu.id !== activeStudent.id) return stu;
                                const currentList = getStudentUnlockedSet(stu);
                                const wasUnlocked = currentList.has(lesson.id);
                                if (wasUnlocked) {
                                  currentList.delete(lesson.id);
                                } else {
                                  currentList.add(lesson.id);
                                }
                                const updated = {
                                  ...stu,
                                  unlockedLessons: Array.from(currentList),
                                  activeLessonId: !wasUnlocked ? lesson.id : stu.activeLessonId
                                };
                                persistStudentToCloud(updated);
                                return updated;
                              })
                            );
                          }}
                          className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1 shrink-0 ${
                            unlocked
                              ? "bg-emerald-600 text-white hover:bg-emerald-700"
                              : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                          }`}
                        >
                          {unlocked ? (
                            <>
                              <Unlock className="w-3.5 h-3.5" /> Unlocked
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5" /> Locked
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {teacherSubTab === "homework" && (
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-black text-lg text-[#0E234B]">
                      Assign Weekly Homework for {activeStudent.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Pinned lessons appear in {activeStudent.name}'s "This Week's Homework" checklist.
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setSelectedLevelFilter(lvl)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black ${
                          selectedLevelFilter === lvl
                            ? "bg-[#0E234B] text-[#FFC72C]"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredLessons.map((lesson) => {
                    const isHw = (activeStudent.homeworkLessons || []).includes(lesson.id);
                    return (
                      <div
                        key={lesson.id}
                        className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                          isHw ? "bg-amber-50 border-[#FFC72C]" : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="text-[11px] font-extrabold text-slate-400">
                            {lesson.level} • Lesson {lesson.number}
                          </span>
                          <p className="font-bold text-sm text-slate-800 truncate">{lesson.title}</p>
                        </div>
                        <button
                          onClick={() => {
                            setStudents((prev) =>
                              prev.map((stu) => {
                                if (stu.id !== activeStudent.id) return stu;
                                const hwSet = new Set(stu.homeworkLessons || []);
                                if (hwSet.has(lesson.id)) {
                                  hwSet.delete(lesson.id);
                                } else {
                                  hwSet.add(lesson.id);
                                }
                                const updated = {
                                  ...stu,
                                  homeworkLessons: Array.from(hwSet)
                                };
                                persistStudentToCloud(updated);
                                return updated;
                              })
                            );
                          }}
                          className={`px-3 py-2 rounded-xl text-xs font-extrabold shrink-0 ${
                            isHw
                              ? "bg-[#0E234B] text-[#FFC72C]"
                              : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          {isHw ? "📌 Assigned" : "+ Assign"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {teacherSubTab === "submissions" && (() => {
              const displayedSubmissions =
                submissionsScope === "all"
                  ? students.flatMap((stu) =>
                      (stu.submissions || []).map((sub) => ({
                        ...sub,
                        studentId: stu.id,
                        studentName: stu.name,
                        studentLevel: stu.level
                      }))
                    )
                  : (activeStudent.submissions || []).map((sub) => ({
                      ...sub,
                      studentId: activeStudent.id,
                      studentName: activeStudent.name,
                      studentLevel: activeStudent.level
                    }));

              const awaitingPersonal = students.flatMap((stu) =>
                (stu.submissions || [])
                  .filter((sub) => String(sub.promptTitle || "").startsWith("My 20 Questions") && !sub.teacherFeedback)
                  .map((sub) => ({ ...sub, studentName: stu.name }))
              );
              return (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                  <div className="bg-[#0E234B]/5 border border-[#0E234B]/15 rounded-2xl p-4 space-y-2">
                    <h4 className="font-black text-sm text-[#0E234B] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#FFC72C]" /> {activeStudent.name}'s Profile
                      <span className="px-2 py-0.5 rounded-full bg-[#FFC72C] text-[#0E234B] text-[11px] font-black">
                        {awaitingPersonal.length} personal answer{awaitingPersonal.length === 1 ? "" : "s"} awaiting your reply
                      </span>
                    </h4>
                    {profileAnsweredCount(activeStudent.profileAnswers) === 0 ? (
                      <p className="text-xs text-slate-500">Profile not filled yet — their 20 questions unlock after they answer it.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                        {PROFILE_QUESTIONS.filter((q) => String((activeStudent.profileAnswers || {})[q.id] || "").trim()).map((q) => (
                          <p key={q.id} className="text-xs text-slate-600">
                            <strong className="text-[#0E234B]">{q.en}</strong>
                            <br />{activeStudent.profileAnswers[q.id]}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-black text-lg text-[#0E234B]">
                        Student Voice Recordings & Teacher Bruno Voice Feedback
                      </h3>
                      <p className="text-xs text-slate-500">
                        Listen to every spoken recording from your students and send back your own voice corrections.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setSubmissionsScope("selected")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                          submissionsScope === "selected"
                            ? "bg-[#0E234B] text-[#FFC72C]"
                            : "text-slate-600"
                        }`}
                      >
                        {activeStudent.name} ({(activeStudent.submissions || []).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubmissionsScope("all")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                          submissionsScope === "all"
                            ? "bg-[#0E234B] text-[#FFC72C]"
                            : "text-slate-600"
                        }`}
                      >
                        All Students (
                        {students.reduce((sum, s) => sum + (s.submissions || []).length, 0)})
                      </button>
                    </div>
                  </div>

                  {displayedSubmissions.length === 0 ? (
                    <p className="text-sm text-slate-500 bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center">
                      No voice submissions yet. Once a student records an answer in any lesson or the Speaking Studio, their audio will appear right here!
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {displayedSubmissions.map((sub) => {
                        const playableAudio = sub.audioDataUrl || sub.audioUrl;
                        const lesObj = LESSONS.find((l) => l.id === sub.lessonId);
                        return (
                          <div
                            key={sub.id}
                            className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="px-2.5 py-0.5 rounded-md bg-[#0E234B] text-[#FFC72C] text-xs font-black">
                                    {sub.studentName} ({sub.studentLevel})
                                  </span>
                                  {lesObj && (
                                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[11px] font-extrabold">
                                      {lesObj.level} Lesson {lesObj.number}
                                    </span>
                                  )}
                                  <span className="text-xs font-black text-[#0E234B] uppercase">
                                    {sub.promptTitle} • {sub.submittedAt}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600 mt-1">
                                  Prompt: "{sub.promptQuestion}"
                                </p>
                              </div>
                              {sub.aiEvaluation && (
                                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                                  AI Score: {sub.aiEvaluation.score}/100
                                </span>
                              )}
                            </div>

                            <StudentAudioPlayer
                              audioDataUrl={sub.audioDataUrl}
                              audioUrl={sub.audioUrl}
                              className="h-10 w-full max-w-md"
                            />

                            {sub.aiEvaluation && (
                              <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
                                <p className="font-bold text-slate-700">
                                  Transcript:{" "}
                                  <span className="font-normal">
                                    "{sub.aiEvaluation.transcript}"
                                  </span>
                                </p>
                                <p className="text-slate-600">{sub.aiEvaluation.feedback}</p>
                                {sub.aiEvaluation.correctedSentence && (
                                  <p className="text-emerald-700 font-bold">
                                    Natural Version: "{sub.aiEvaluation.correctedSentence}"
                                  </p>
                                )}
                              </div>
                            )}

                            {sub.teacherFeedback && (
                              <div className="bg-[#0E234B] text-white p-3.5 rounded-xl space-y-2">
                                <p className="text-xs font-extrabold text-[#FFC72C]">
                                  🎧 Teacher Bruno's Voice Reply Sent ({sub.teacherFeedback.sentAt})
                                </p>
                                <p className="text-xs text-blue-100">{sub.teacherFeedback.note}</p>
                                {sub.teacherFeedback.audioDataUrl && (
                                  <StudentAudioPlayer
                                    audioDataUrl={sub.teacherFeedback.audioDataUrl}
                                    className="h-8 w-full max-w-md"
                                  />
                                )}
                              </div>
                            )}

                            {/* Record Voice Feedback Control */}
                            <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                              <input
                                type="text"
                                value={replyingSubId === sub.id ? teacherNoteText : ""}
                                onChange={(e) => {
                                  setReplyingSubId(sub.id);
                                  setTeacherNoteText(e.target.value);
                                }}
                                placeholder="Optional quick written note for student..."
                                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                              />
                              {isTeacherRecording && replyingSubId === sub.id ? (
                                <button
                                  type="button"
                                  onClick={handleStopTeacherReply}
                                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 animate-pulse"
                                >
                                  <Square className="w-3.5 h-3.5" /> Stop & Send Voice Reply
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleStartTeacherReply(sub.id, sub.studentId)}
                                  className="px-4 py-2 rounded-xl bg-[#0E234B] hover:bg-[#14336B] text-[#FFC72C] text-xs font-extrabold flex items-center justify-center gap-1.5"
                                >
                                  <Mic className="w-3.5 h-3.5" /> Record Voice Correction
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        ) : (
          /* ================================================================ */
          /* STUDENT INTERACTIVE CLASSROOM                                    */
          /* ================================================================ */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar: Student Progress Card, Homework & Lesson Selector */}
            <aside className="lg:col-span-4 space-y-5">
              {/* Student Gamification & Rank Card */}
              <div className="bg-[#0E234B] text-white rounded-3xl p-5 shadow-md border-2 border-[#0E234B] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFC72C]">
                      Level {studentLevel.level}
                    </span>
                    <h2 className="text-lg font-black">{studentRank}</h2>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-[#FFC72C] text-[#0E234B] flex items-center justify-center font-black">
                    <Trophy className="w-6 h-6" />
                  </div>
                </div>
                <div className="w-full bg-white/15 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-[#FFC72C] h-full rounded-full transition-all"
                    style={{ width: `${Math.max(studentLevel.progress, 2)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <p className="text-xs text-blue-200">
                    {activeStudent.xp || 0} XP • {streakState.streak}d Streak
                    {studentLevel.nextTitle ? ` • ${studentLevel.xpToNext} XP to ${studentLevel.nextTitle}` : " • Max level!"}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCertificateLevel(selectedLevelFilter || activeStudent.level || "A1");
                      setShowCertificateModal(true);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-[#FFC72C] hover:bg-yellow-300 text-[#0E234B] text-[11px] font-black inline-flex items-center gap-1 transition-all"
                  >
                    <FileBadge className="w-3.5 h-3.5" /> Certificate
                  </button>
                </div>
              </div>

              {/* My Profile Card */}
              <div className="bg-white rounded-3xl border border-slate-200 p-4 space-y-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#0E234B] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FFC72C]" /> About Me
                </h3>
                <p className="text-xs text-slate-500">
                  {isProfileComplete(activeStudent.profileAnswers)
                    ? "Your profile is ready — your lesson questions are personal! Edit anytime."
                    : `Tell us about you (${profileAnsweredCount(activeStudent.profileAnswers)}/15) so your 20 questions are made just for you.`}
                </p>
                <button
                  type="button"
                  onClick={openProfileModal}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold active:scale-95 transition-all"
                >
                  {isProfileComplete(activeStudent.profileAnswers) ? "Edit My Profile" : "Answer My Profile Questions"}
                </button>
              </div>

              {/* This Week's Homework Checklist */}
              {(activeStudent.homeworkLessons || []).length > 0 && (
                <div className="bg-amber-50 border-2 border-[#FFC72C] rounded-3xl p-4 space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#0E234B] flex items-center gap-1.5">
                    <Pin className="w-4 h-4" /> This Week's Homework
                  </h3>
                  <div className="space-y-1.5">
                    {(activeStudent.homeworkLessons || []).map((hwId) => {
                      const hwLesson = LESSONS.find((l) => l.id === hwId);
                      if (!hwLesson) return null;
                      return (
                        <button
                          key={hwId}
                          onClick={() => {
                            setSelectedLevelFilter(hwLesson.level);
                            setCurrentLessonId(hwLesson.id);
                            setActiveTab("speaking");
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-[#FFC72C]/20 border border-amber-200 text-xs font-bold text-[#0E234B] flex items-center justify-between"
                        >
                          <span className="truncate">
                            {hwLesson.level} L{hwLesson.number}: {hwLesson.title}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* CEFR Level Filter & Lesson List */}
              <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-sm text-[#0E234B]">Curriculum (A1 – C1)</h3>
                  <span className="text-xs font-bold text-slate-400">{LESSONS.length} Lessons</span>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => {
                        setSelectedLevelFilter(lvl);
                        const firstInLvl = LESSONS.find((l) => l.level === lvl);
                        if (firstInLvl) setCurrentLessonId(firstInLvl.id);
                      }}
                      className={`py-2 rounded-xl text-xs font-black transition-all ${
                        selectedLevelFilter === lvl
                          ? "bg-[#0E234B] text-[#FFC72C] shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {filteredLessons.map((lesson) => {
                    const unlocked = isLessonUnlocked(lesson);
                    const isSelected = lesson.id === currentLesson.id;
                    const isHw = (activeStudent.homeworkLessons || []).includes(lesson.id);
                    const lessonGrade = (activeStudent.lessonGrades || {})[lesson.id];
                    const isCompleted =
                      (activeStudent.completedLessons || []).includes(lesson.id) ||
                      typeof lessonGrade === "number";
                    return (
                      <button
                        key={lesson.id}
                        disabled={!unlocked}
                        onClick={() => {
                          setCurrentLessonId(lesson.id);
                          setActiveTab("warmup");
                          setSelectedWarmupIdx(0);
                          setSelectedVocabIdx(0);
                          setSelectedExprIdx(0);
                        }}
                        className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                          isSelected
                            ? "bg-[#0E234B] text-white border-[#0E234B] shadow-sm"
                            : unlocked
                            ? "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                            : "bg-slate-100/80 border-slate-200 text-slate-400 cursor-not-allowed"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <LessonIcon name={lesson.iconName} className="text-lg shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-[10px] font-extrabold uppercase ${
                                  isSelected ? "text-[#FFC72C]" : "text-slate-400"
                                }`}
                              >
                                Lesson {lesson.number}
                              </span>
                              {isCompleted && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-black">
                                  ✓ {typeof lessonGrade === "number" ? `${lessonGrade}%` : "DONE"}
                                </span>
                              )}
                              {isHw && (
                                <span className="px-1.5 py-0.5 rounded bg-[#FFC72C] text-[#0E234B] text-[9px] font-black">
                                  HOMEWORK
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-bold truncate">{lesson.title}</p>
                            {getLessonStars(activeStudent, lesson.id).answered > 0 && (
                              <span className="flex items-center gap-1.5 mt-0.5">
                                <LessonStars stars={getLessonStars(activeStudent, lesson.id).stars} />
                                <span className={`text-[9px] font-extrabold ${isSelected ? "text-blue-200" : "text-slate-400"}`}>
                                  Final Test {getLessonStars(activeStudent, lesson.id).answered}/20
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                        {!unlocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* Right Main Stage: Active Lesson Content */}
            <section className="lg:col-span-8 space-y-5">
              {/* Lesson Header Card */}
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#0E234B] text-[#FFC72C] flex items-center justify-center text-2xl shrink-0">
                      <LessonIcon name={currentLesson.iconName} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FFC72C] text-[#0E234B] text-xs font-black">
                          Level {currentLesson.level} • Lesson {currentLesson.number}
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-2xl font-black text-[#0E234B] mt-1">
                        {currentLesson.title}
                      </h2>
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 mt-3">{currentLesson.objective}</p>

                {/* Step-by-Step Lesson Navigation Tabs */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap gap-2">
                  {[
                    { id: "warmup", label: "1. Warm-up & Vocab" },
                    { id: "expressions", label: "2. Expressions & Mini Practice" },
                    { id: "listening", label: "3. Listening Task" },
                    { id: "practice", label: "4. Interactive Practice" },
                    { id: "speaking", label: "5. Speaking Studio & AI Grader" },
                    { id: "personal", label: "6. Final Test: My 20 Questions 🎓" }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all ${
                        activeTab === tab.id
                          ? "bg-[#0E234B] text-[#FFC72C] shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* TAB 1: WARM-UP & VOCABULARY */}
              {activeTab === "warmup" && (
                <div className="space-y-5">
                  <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                    <h3 className="font-black text-base sm:text-lg text-[#0E234B] flex items-center gap-2">
                      <MessageSquare className="w-5 h-5" /> Warm-Up Conversation Questions
                    </h3>
                    <p className="text-xs text-slate-500">
                      Listen to each question in a natural Gemini AI voice, then record your spoken answer below for instant AI feedback!
                    </p>
                    <div className="space-y-3">
                      {currentLesson.warmupQuestions.map((q, idx) => (
                        <div
                          key={idx}
                          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                            selectedWarmupIdx === idx
                              ? "bg-[#0E234B]/5 border-[#0E234B]"
                              : "bg-slate-50 border-slate-200"
                          }`}
                        >
                          <p className="text-sm font-bold text-slate-800">{q}</p>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => playNaturalVoice(q, `wu-${idx}`)}
                              disabled={loadingAudioState?.id === `wu-${idx}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold disabled:opacity-80"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>
                                {loadingAudioState?.id === `wu-${idx}`
                                  ? `Loading ${loadingAudioState.percent}%`
                                  : playingTextId === `wu-${idx}`
                                  ? "Speaking..."
                                  : isAudioReady(q)
                                  ? "Listen (AI ⚡)"
                                  : "Listen (AI)"}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedWarmupIdx(idx);
                                warmupRecorderRef.current?.scrollIntoView({ behavior: "smooth" });
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold"
                            >
                              <Mic className="w-3.5 h-3.5" />
                              <span>Answer</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div ref={warmupRecorderRef} className="pt-2">
                      <SpeakingRecorderCard
                        promptTitle={`Warm-Up Question #${selectedWarmupIdx + 1}`}
                        promptQuestion={
                          currentLesson.warmupQuestions[selectedWarmupIdx] ||
                          currentLesson.warmupQuestions[0]
                        }
                        lessonId={currentLesson.id}
                        level={currentLesson.level}
                        onSaveSubmission={handleSaveStudentSubmission}
                        onPlayVoice={playNaturalVoice}
                        existingSubmissions={(activeStudent.submissions || []).filter((s) => s.lessonId === currentLesson.id)}
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                    <h3 className="font-black text-base sm:text-lg text-[#0E234B] flex items-center gap-2">
                      <BookOpen className="w-5 h-5" /> Key Vocabulary & Pronunciation
                    </h3>
                    <div className="grid grid-cols-1 gap-3">
                      {currentLesson.vocabulary.map((item, idx) => (
                        <div
                          key={idx}
                          className={`p-4 rounded-2xl border space-y-2 transition-all ${
                            selectedVocabIdx === idx
                              ? "border-[#0E234B] bg-[#0E234B]/5"
                              : "border-slate-200 bg-slate-50/70"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-black text-base text-[#0E234B]">{item.word}</span>
                              <span className="ml-2 text-xs font-mono text-slate-500">{item.phonetics}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => playNaturalVoice(`${item.word}. ${item.example}`, `voc-${idx}`)}
                                disabled={loadingAudioState?.id === `voc-${idx}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold disabled:opacity-80"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>
                                  {loadingAudioState?.id === `voc-${idx}`
                                    ? `Loading ${loadingAudioState.percent}%`
                                    : playingTextId === `voc-${idx}`
                                    ? "Playing..."
                                    : isAudioReady(`${item.word}. ${item.example}`)
                                    ? "Listen (AI ⚡)"
                                    : "Listen (AI)"}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedVocabIdx(idx);
                                  vocabRecorderRef.current?.scrollIntoView({ behavior: "smooth" });
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-extrabold"
                              >
                                <Mic className="w-3.5 h-3.5" /> Practice
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-slate-600">{item.meaning}</p>
                          <p className="text-xs font-semibold text-slate-800 bg-white px-3 py-2 rounded-xl border border-slate-200">
                            Example: "{item.example}"
                          </p>
                        </div>
                      ))}
                    </div>

                    <div ref={vocabRecorderRef} className="pt-3">
                      <SpeakingRecorderCard
                        promptTitle={`Vocabulary Pronunciation: ${
                          currentLesson.vocabulary[selectedVocabIdx]?.word || ""
                        }`}
                        promptQuestion={`Say "${
                          currentLesson.vocabulary[selectedVocabIdx]?.word ||
                          currentLesson.vocabulary[0]?.word
                        }" clearly and use it in your own sentence!`}
                        lessonId={currentLesson.id}
                        level={currentLesson.level}
                        onSaveSubmission={handleSaveStudentSubmission}
                        onPlayVoice={playNaturalVoice}
                        existingSubmissions={(activeStudent.submissions || []).filter((s) => s.lessonId === currentLesson.id)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: EXPRESSIONS & MINI PRACTICE */}
              {activeTab === "expressions" && (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                  <h3 className="font-black text-base sm:text-lg text-[#0E234B] flex items-center gap-2">
                    <Sparkles className="w-5 h-5" /> Natural Native Expressions
                  </h3>
                  <div className="space-y-3">
                    {currentLesson.expressions.map((exp, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-2xl border space-y-2 transition-all ${
                          selectedExprIdx === idx
                            ? "border-[#0E234B] bg-[#0E234B]/5"
                            : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-black text-base text-[#0E234B]">"{exp.phrase}"</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => playNaturalVoice(`${exp.phrase}. ${exp.example}`, `exp-${idx}`)}
                              disabled={loadingAudioState?.id === `exp-${idx}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold disabled:opacity-80"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>
                                {loadingAudioState?.id === `exp-${idx}`
                                  ? `Loading ${loadingAudioState.percent}%`
                                  : playingTextId === `exp-${idx}`
                                  ? "Playing..."
                                  : isAudioReady(`${exp.phrase}. ${exp.example}`)
                                  ? "Listen (AI ⚡)"
                                  : "Listen (AI)"}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedExprIdx(idx);
                                exprRecorderRef.current?.scrollIntoView({ behavior: "smooth" });
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-extrabold"
                            >
                              <Mic className="w-3.5 h-3.5" /> Practice
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600">{exp.meaning}</p>
                        <p className="text-xs font-semibold text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200">
                          In context: "{exp.example}"
                        </p>
                      </div>
                    ))}
                  </div>

                  <div ref={exprRecorderRef} className="pt-2">
                    <SpeakingRecorderCard
                      promptTitle={`Expression Practice: ${
                        currentLesson.expressions[selectedExprIdx]?.phrase || ""
                      }`}
                      promptQuestion={`Create a real-life spoken sentence using "${
                        currentLesson.expressions[selectedExprIdx]?.phrase ||
                        currentLesson.expressions[0]?.phrase
                      }"`}
                      lessonId={currentLesson.id}
                      level={currentLesson.level}
                      onSaveSubmission={handleSaveStudentSubmission}
                      onPlayVoice={playNaturalVoice}
                        existingSubmissions={(activeStudent.submissions || []).filter((s) => s.lessonId === currentLesson.id)}
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: LISTENING TASK */}
              {activeTab === "listening" && (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-black text-base sm:text-lg text-[#0E234B] flex items-center gap-2">
                        <Radio className="w-5 h-5" /> Active Listening Comprehension
                      </h3>
                      <p className="text-xs text-slate-500">
                        Play, pause, go back, tap the sound wave — white lines are the natural pauses. Turn on Shadowing to repeat sentence by sentence, then answer the questions.
                      </p>
                    </div>
                  </div>

                  <ListeningPlayer
                    key={currentLesson.id}
                    script={currentLesson.listeningScript}
                    loadAudio={() => fetchGeminiTtsUrl(currentLesson.listeningScript, selectedVoice)}
                  />

                  <div className="space-y-4">
                    {currentLesson.listeningQuestions.map((lq, qIdx) => {
                      const key = `${currentLesson.id}-q${qIdx}`;
                      const chosen = quizSelections[key];
                      const isCorrect = chosen === lq.answer;
                      return (
                        <div key={qIdx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                          <p className="font-bold text-sm text-slate-800">
                            {qIdx + 1}. {lq.q}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {lq.options.map((opt) => (
                              <button
                                key={opt}
                                onClick={() => {
                                  setQuizSelections((prev) => ({ ...prev, [key]: opt }));
                                  if (opt === lq.answer && chosen !== lq.answer) {
                                    awardStudentXp(15, "Listening Comprehension Correct!", {
                                      type: "quiz",
                                      lessonId: currentLesson.id,
                                      title: `Listening Question #${qIdx + 1}`,
                                      detail: `Answered "${opt}" correctly for "${lq.q}"`
                                    });
                                  } else if (opt !== lq.answer && chosen !== opt) {
                                    // Wrong attempt: log it (no XP) so Teacher
                                    // Bruno sees it live and can correct him.
                                    logStudentActivity({
                                      type: "quiz-attempt",
                                      lessonId: currentLesson.id,
                                      title: `Listening Question #${qIdx + 1}`,
                                      detail: `Chose "${opt}" (wrong) for "${lq.q}"`
                                    });
                                  }
                                }}
                                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                                  chosen === opt
                                    ? opt === lq.answer
                                      ? "bg-emerald-600 text-white border-emerald-600"
                                      : "bg-rose-600 text-white border-rose-600"
                                    : "bg-white hover:bg-slate-100 border-slate-200 text-slate-700"
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                          {chosen && (
                            <p
                              className={`text-xs font-extrabold ${
                                isCorrect ? "text-emerald-700" : "text-rose-600"
                              }`}
                            >
                              {isCorrect
                                ? " Spot on! +15 XP"
                                : "Not quite—listen once more and try again!"}
                            </p>
                          )}
                          {(() => {
                            const matchingQuizFeedback = (activeStudent.activityLog || []).find(
                              (a) =>
                                a.lessonId === currentLesson.id &&
                                a.type === "quiz" &&
                                a.title === `Listening Question #${qIdx + 1}` &&
                                a.teacherFeedback
                            )?.teacherFeedback;
                            if (!matchingQuizFeedback) return null;
                            return (
                              <div className="bg-[#0E234B] text-white p-3.5 rounded-xl space-y-1.5">
                                <p className="text-xs font-extrabold text-[#FFC72C]">
                                  🎧 Teacher Bruno's Improvement Audio for Question #{qIdx + 1} ({matchingQuizFeedback.sentAt})
                                </p>
                                <p className="text-xs text-blue-100">{matchingQuizFeedback.note}</p>
                                {matchingQuizFeedback.audioDataUrl && (
                                  <StudentAudioPlayer
                                    audioDataUrl={matchingQuizFeedback.audioDataUrl}
                                    className="h-8 w-full max-w-md"
                                  />
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })}
                  </div>

                  <details className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-xs">
                    <summary className="font-extrabold text-[#0E234B] cursor-pointer">
                      Show Audio Transcript (After Listening)
                    </summary>
                    <p className="mt-2 text-slate-700 leading-relaxed">"{currentLesson.listeningScript}"</p>
                  </details>

                  <div ref={preListeningRecorderRef} className="pt-2">
                    <SpeakingRecorderCard
                      promptTitle="Listening Retell & Pronunciation Echo"
                      promptQuestion={`Summarize the "${currentLesson.title}" listening in your own words, using this lesson's vocabulary, or read the passage aloud with natural rhythm!`}
                      lessonId={currentLesson.id}
                      level={currentLesson.level}
                      onSaveSubmission={handleSaveStudentSubmission}
                      onPlayVoice={playNaturalVoice}
                        existingSubmissions={(activeStudent.submissions || []).filter((s) => s.lessonId === currentLesson.id)}
                    />
                  </div>
                </div>
              )}

              {/* TAB 4: INTERACTIVE PRACTICE */}
              {activeTab === "practice" && (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-black text-base sm:text-lg text-[#0E234B]">
                        4. Interactive Sentence Builder & AI Coach
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600">
                        Listen to the question in AI voice, draft your answer (optional), and record your spoken response right below!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playNaturalVoice(currentLesson.speakingPrompt, "practice-prompt-tts")}
                      disabled={loadingAudioState?.id === "practice-prompt-tts"}
                      className="px-4 py-2 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 disabled:opacity-80"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>
                        {loadingAudioState?.id === "practice-prompt-tts"
                          ? `Loading ${loadingAudioState.percent}%`
                          : playingTextId === "practice-prompt-tts"
                          ? "Speaking..."
                          : isAudioReady(currentLesson.speakingPrompt)
                          ? "Hear Question (AI ⚡)"
                          : "Hear Question (AI)"}
                      </span>
                    </button>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                    <p className="text-xs font-extrabold text-[#0E234B]">
                      Speaking Challenge: "{currentLesson.speakingPrompt}"
                    </p>
                    <textarea
                      rows={4}
                      value={practiceInput}
                      onChange={(e) => {
                        setPracticeInput(e.target.value);
                        setPracticeCompleted(false);
                        setPracticeAiFeedback(null);
                      }}
                      placeholder="Write 2–4 natural sentences using today's vocabulary and expressions..."
                      className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E234B]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={isCheckingDraft || !practiceInput.trim()}
                        onClick={async () => {
                          if (!practiceInput.trim()) return;
                          setIsCheckingDraft(true);
                          const res = await evaluateWrittenDraftWithGemini(
                            practiceInput,
                            currentLesson.speakingPrompt,
                            currentLesson.level,
                            lessonContextForGrader(currentLesson)
                          );
                          setIsCheckingDraft(false);
                          setPracticeAiFeedback(res);
                          if (!practiceCompleted) {
                            setPracticeCompleted(true);
                            awardStudentXp(20, "AI Draft Review Completed!", {
                              type: "draft",
                              lessonId: currentLesson.id,
                              title: `Written Draft (${res.score}/100)`,
                              detail: `Student wrote: "${practiceInput.trim()}"`
                            });
                          }
                        }}
                        className="px-5 py-2.5 rounded-xl bg-[#0E234B] disabled:opacity-60 text-[#FFC72C] text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        {isCheckingDraft ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5" /> AI Reviewing Draft...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" /> Check Draft with AI (+20 XP)
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("speaking")}
                        className="px-5 py-2.5 rounded-xl bg-[#FFC72C] text-[#0E234B] text-xs font-black flex items-center gap-1.5"
                      >
                        <span>Open Full Speaking Studio</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                    {practiceAiFeedback && (
                      <div className="mt-3 p-4 rounded-2xl bg-white border border-emerald-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-emerald-700">
                            ✨ AI Writing & Fluency Score: {practiceAiFeedback.score}/100
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              playNaturalVoice(practiceAiFeedback.upgradedVersion, "draft-tts")
                            }
                            className="px-3 py-1 rounded-lg bg-[#0E234B] text-[#FFC72C] text-[11px] font-extrabold inline-flex items-center gap-1"
                          >
                            <Volume2 className="w-3 h-3" /> Hear Natural Version
                          </button>
                        </div>
                        <p className="text-xs text-slate-600">{practiceAiFeedback.feedback}</p>
                        <p className="text-xs font-bold text-[#0E234B] bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                          Native Upgrade: "{practiceAiFeedback.upgradedVersion}"
                        </p>
                      </div>
                    )}

                    {(() => {
                      const latestDraftFeedback = (activeStudent.activityLog || []).find(
                        (a) =>
                          a.lessonId === currentLesson.id &&
                          a.type === "draft" &&
                          a.teacherFeedback
                      )?.teacherFeedback;
                      if (!latestDraftFeedback) return null;
                      return (
                        <div className="mt-3 bg-[#0E234B] text-white p-4 rounded-2xl space-y-2">
                          <p className="text-xs font-extrabold text-[#FFC72C]">
                            🎧 Teacher Bruno's Improvement Audio on Your Written Answer ({latestDraftFeedback.sentAt})
                          </p>
                          <p className="text-xs text-blue-100">{latestDraftFeedback.note}</p>
                          {latestDraftFeedback.audioDataUrl && (
                            <StudentAudioPlayer
                              audioDataUrl={latestDraftFeedback.audioDataUrl}
                              className="h-8 w-full max-w-md"
                            />
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  <div ref={checkingRecorderRef} className="pt-2">
                    <SpeakingRecorderCard
                      promptTitle={`Lesson ${currentLesson.number} Guided Answer`}
                      promptQuestion={currentLesson.speakingPrompt}
                      lessonId={currentLesson.id}
                      level={currentLesson.level}
                      onSaveSubmission={handleSaveStudentSubmission}
                      onPlayVoice={playNaturalVoice}
                        existingSubmissions={(activeStudent.submissions || []).filter((s) => s.lessonId === currentLesson.id)}
                    />
                  </div>
                </div>
              )}

              {/* TAB 5: SPEAKING STUDIO & AI GRADER */}
              {activeTab === "speaking" && (
                <div className="space-y-5" id="speaking-studio">
                  <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-black text-lg sm:text-xl text-[#0E234B] flex items-center gap-2">
                          <Mic className="w-5 h-5 text-rose-600" /> 5. Speaking Studio & AI Grader
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500">
                          Listen to prompts in natural Gemini AI voice, speak into your mic, get instant AI evaluation, and hear Teacher Bruno's personal voice replies!
                        </p>
                      </div>
                    </div>

                    {/* Speaking Studio Mode Switcher */}
                    <div className="flex overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap gap-2 border-b border-slate-100 pb-4">
                      {[
                        { id: "recorder", label: "🎙️ Lesson AI Recorder" },
                        { id: "roleplay", label: "🎭 Live AI Role-Play" },
                        { id: "speed", label: "⚡ 15s Speed Challenge" },
                        { id: "shadowing", label: "🎵 Shadowing Lab" },
                        {
                          id: "fixit",
                          label: `🔁 Daily Review (${dailyReviewQueue(activeStudent).length} today)`
                        }
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setStudioMode(mode.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-all ${
                            studioMode === mode.id
                              ? "bg-[#0E234B] text-[#FFC72C] shadow-xs"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    {/* MODE 1: MAIN LESSON SPEAKING RECORDER */}
                    {studioMode === "recorder" && (
                      <div className="space-y-4">
                        <div className="p-4 rounded-2xl bg-[#0E234B] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <span className="text-[11px] font-black uppercase tracking-wider text-[#FFC72C]">
                              Main Lesson Speaking Challenge
                            </span>
                            <p className="text-sm sm:text-base font-bold mt-1">
                              "{currentLesson.speakingPrompt}"
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              playNaturalVoice(currentLesson.speakingPrompt, "studio-main-tts")
                            }
                            disabled={loadingAudioState?.id === "studio-main-tts"}
                            className="px-4 py-2.5 rounded-xl bg-[#FFC72C] text-[#0E234B] text-xs font-black inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center disabled:opacity-80"
                          >
                            <Volume2 className="w-4 h-4" />
                            <span>
                              {loadingAudioState?.id === "studio-main-tts"
                                ? `Loading ${loadingAudioState.percent}%`
                                : playingTextId === "studio-main-tts"
                                ? "Speaking..."
                                : isAudioReady(currentLesson.speakingPrompt)
                                ? "Listen to Question (AI ⚡)"
                                : "Listen to Question (AI)"}
                            </span>
                          </button>
                        </div>

                        <SpeakingRecorderCard
                          promptTitle={`Lesson ${currentLesson.number}: ${currentLesson.title}`}
                          promptQuestion={currentLesson.speakingPrompt}
                          lessonId={currentLesson.id}
                          level={currentLesson.level}
                          onSaveSubmission={handleSaveStudentSubmission}
                          onPlayVoice={playNaturalVoice}
                        existingSubmissions={(activeStudent.submissions || []).filter((s) => s.lessonId === currentLesson.id)}
                        />
                      </div>
                    )}

                    {/* MODE 2: LIVE AI ROLE-PLAY CONVERSATION PARTNER */}
                    {studioMode === "roleplay" && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                          <div className="space-y-1 flex-1 min-w-[200px]">
                            <span className="block text-[11px] font-black uppercase tracking-wider text-rose-600">
                              Lesson {currentLesson.number} Role-Play — based on this lesson
                            </span>
                            <p className="text-sm sm:text-base font-extrabold text-[#0E234B]">
                              {currentLesson.title} ({buildLessonRoleplayScenario(currentLesson).partnerRole})
                            </p>
                            <p className="text-xs text-slate-500">{currentLesson.speakingPrompt}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              const sc = buildLessonRoleplayScenario(currentLesson);
                              setRoleplayHistory([
                                { speaker: sc.partnerRole, text: sc.openingLine, isStudent: false }
                              ]);
                              playNaturalVoice(sc.openingLine, "rp-open");
                            }}
                            className="px-4 py-2.5 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold inline-flex items-center gap-1.5"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Start / Hear Opening Line</span>
                          </button>
                        </div>

                        {/* Chunk mission: use 3 expressions from THIS lesson */}
                        {(() => {
                          const exprs = buildLessonRoleplayScenario(currentLesson).expressions;
                          const said = roleplayHistory.filter((t) => t.isStudent).map((t) => t.text.toLowerCase()).join(" ");
                          const used = exprs.filter((e) => {
                            const core = e.toLowerCase().replace(/[^a-z' ]/g, "").split(" ").filter((w) => w.length > 2).slice(0, 3).join(" ");
                            return core && said.includes(core);
                          });
                          return (
                            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                              <p className="text-xs font-black text-[#0E234B]">
                                🎯 Mission: use at least 3 of these expressions in the conversation ({Math.min(used.length, 3)}/3{used.length >= 3 ? " — mission complete! 🏆" : ""})
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {exprs.map((e) => (
                                  <span key={e} className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${used.includes(e) ? "bg-emerald-600 text-white" : "bg-white border border-amber-300 text-slate-700"}`}>
                                    {used.includes(e) ? "✅ " : ""}{e}
                                  </span>
                                ))}
                              </div>
                              <p className="text-[11px] text-slate-500">Your partner will ask questions and clarify — ask back, repair, and keep the mission going. Stuck? They'll give you a hint first.</p>
                            </div>
                          );
                        })()}

                        {/* Conversation Chat History */}
                        <div className="space-y-3 max-h-80 overflow-y-auto p-3 rounded-2xl bg-slate-50 border border-slate-200">
                          {roleplayHistory.length === 0 ? (
                            <p className="text-xs text-slate-500 text-center py-6">
                              Click <strong>"Start / Hear Opening Line"</strong> above to hear your AI conversation partner speak first!
                            </p>
                          ) : (
                            roleplayHistory.map((turn, idx) => (
                              <div
                                key={idx}
                                className={`p-3.5 rounded-2xl text-xs space-y-1.5 ${
                                  turn.isStudent
                                    ? "bg-[#0E234B] text-white ml-6"
                                    : "bg-white border border-slate-200 text-slate-800 mr-6"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`font-black ${
                                      turn.isStudent ? "text-[#FFC72C]" : "text-[#0E234B]"
                                    }`}
                                  >
                                    {turn.speaker}
                                  </span>
                                  {!turn.isStudent && (
                                    <button
                                      type="button"
                                      onClick={() => playNaturalVoice(turn.text, `rp-turn-${idx}`)}
                                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0E234B] font-bold text-[11px] inline-flex items-center gap-1"
                                    >
                                      <Volume2 className="w-3 h-3" /> Replay AI Voice
                                    </button>
                                  )}
                                </div>
                                <p className="text-xs sm:text-sm leading-relaxed">{turn.text}</p>
                                {turn.coachTip && (
                                  <p className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg">
                                    💡 {turn.coachTip}
                                  </p>
                                )}
                              </div>
                            ))
                          )}
                        </div>

                        {/* Role-Play Mic Control */}
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                          {isRoleplayThinking ? (
                            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 text-[#0E234B] text-xs font-extrabold">
                              <Loader2 className="w-4 h-4" /> AI Partner is listening & replying...
                            </div>
                          ) : isRoleplayRecording ? (
                            <button
                              type="button"
                              onClick={handleStopRoleplayTurn}
                              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 text-white text-xs sm:text-sm font-extrabold animate-pulse shadow-md"
                            >
                              <Square className="w-4 h-4" /> Stop & Send Reply
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleStartRoleplayTurn}
                              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-extrabold shadow-md"
                            >
                              <Mic className="w-4 h-4" /> Speak Your Reply (+20 XP)
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* MODE 3: 15-SECOND "THINK IN ENGLISH" SPEED CHALLENGE */}
                    {studioMode === "speed" && (
                      <div className="space-y-4">
                        <div className="p-5 rounded-2xl bg-gradient-to-r from-[#0E234B] to-[#14336B] text-white space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black uppercase tracking-wider text-[#FFC72C] flex items-center gap-1.5">
                              <Clock className="w-4 h-4" /> Think in English • 15-Second Reflex Drill
                            </span>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-black ${
                                speedTimer <= 5
                                  ? "bg-rose-600 text-white animate-pulse"
                                  : "bg-[#FFC72C] text-[#0E234B]"
                              }`}
                            >
                              00:{String(speedTimer).padStart(2, "0")}
                            </span>
                          </div>
                          <p className="text-base sm:text-lg font-extrabold">
                            "{buildLessonSpeedPrompts(currentLesson)[speedPromptIdx % buildLessonSpeedPrompts(currentLesson).length]}"
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                const prompt = buildLessonSpeedPrompts(currentLesson)[speedPromptIdx % buildLessonSpeedPrompts(currentLesson).length];
                                setSpeedTimer(15);
                                setIsSpeedRunning(true);
                                playNaturalVoice(prompt, "speed-tts");
                              }}
                              className="px-4 py-2 rounded-xl bg-[#FFC72C] text-[#0E234B] text-xs font-black inline-flex items-center gap-1.5"
                            >
                              <Play className="w-3.5 h-3.5" /> Hear Prompt & Start 15s Timer
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsSpeedRunning(false);
                                setSpeedTimer(15);
                                setSpeedPromptIdx((prev) => (prev + 1) % buildLessonSpeedPrompts(currentLesson).length);
                              }}
                              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
                            >
                              Next Random Prompt →
                            </button>
                          </div>
                        </div>

                        <SpeakingRecorderCard
                          promptTitle={`15-Second Speed Challenge • Lesson ${currentLesson.number}: ${currentLesson.title}`}
                          promptQuestion={buildLessonSpeedPrompts(currentLesson)[speedPromptIdx % buildLessonSpeedPrompts(currentLesson).length]}
                          lessonId={currentLesson.id}
                          level={currentLesson.level}
                          onSaveSubmission={handleSaveStudentSubmission}
                          onPlayVoice={playNaturalVoice}
                        existingSubmissions={(activeStudent.submissions || []).filter((s) => s.lessonId === currentLesson.id)}
                        />
                      </div>
                    )}

                    {/* MODE 4: SHADOWING LAB — personal sentences, listen → echo → AI rhythm grade */}
                    {studioMode === "shadowing" && (() => {
                      const sentences = getShadowSentences(activeStudent, currentLesson);
                      return (
                      <div className="space-y-4">
                        <div className="p-4 rounded-2xl bg-[#0E234B] text-white space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-black uppercase tracking-wider text-[#FFC72C]">
                              🎵 Shadowing Lab — Lesson {currentLesson.number}
                            </span>
                            <div className="flex items-center gap-2">
                              {[0.8, 1.0].map((r) => (
                                <button key={r} type="button" onClick={() => setShadowingRate(r)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${shadowingRate === r ? "bg-[#FFC72C] text-[#0E234B]" : "bg-white/10 text-white"}`}>
                                  {r === 0.8 ? "🐢 0.8x" : "⚡ 1.0x"}
                                </button>
                              ))}
                              <button type="button" onClick={() => setShowShadowText(!showShadowText)}
                                className="px-3 py-1.5 rounded-xl bg-white/10 text-white text-xs font-extrabold inline-flex items-center gap-1">
                                {showShadowText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                {showShadowText ? "Hide text" : "Show text"}
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-blue-100">
                            Listen to the melody, then shadow it — speak <strong>with</strong> the voice, copying rhythm and intonation.
                            Sentences mix this lesson with your life. Hide the text to train your ear! (+15 XP each)
                          </p>
                          {!sentences && (
                            <button type="button" disabled={generatingShadowFor === currentLesson.id}
                              onClick={() => ensureShadowSentences(currentLesson)}
                              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-[#FFC72C] text-[#0E234B] text-sm font-black disabled:opacity-60">
                              {generatingShadowFor === currentLesson.id ? "Creating your sentences…" : "✨ Create My Shadowing Sentences"}
                            </button>
                          )}
                        </div>
                        {sentences && sentences.map((sentence, idx) => {
                          const expanded = shadowExpandedIdx === idx;
                          const done = (activeStudent.submissions || []).some(
                            (sub) => sub.promptTitle === `Shadowing • Lesson ${currentLesson.number} #${idx + 1}`
                          );
                          return (
                            <div key={idx} className={`rounded-2xl border overflow-hidden ${expanded ? "border-[#0E234B] bg-white" : "border-slate-200 bg-slate-50"}`}>
                              <div className="flex items-center gap-3 p-3.5">
                                <button type="button" aria-expanded={expanded}
                                  onClick={() => setShadowExpandedIdx(expanded ? -1 : idx)}
                                  className="flex-1 min-w-0 flex items-center gap-3 text-left">
                                  <span className="w-8 h-8 rounded-full bg-[#0E234B] text-[#FFC72C] text-xs font-black flex items-center justify-center shrink-0">{idx + 1}</span>
                                  <span className="flex-1 min-w-0">
                                    <span className="block text-sm font-bold text-slate-800">
                                      {showShadowText ? `"${sentence}"` : "🎧 Listen first — text hidden"}
                                    </span>
                                    <span className="text-[11px] font-extrabold text-[#0E234B]">
                                      {done ? "✅ Shadowed — tap to do it again" : expanded ? "Close" : "Tap to shadow"}
                                    </span>
                                  </span>
                                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`} />
                                </button>
                                <button type="button"
                                  onClick={() => playNaturalVoice(sentence, `shadow-${currentLesson.id}-${idx}`, shadowingRate)}
                                  className="px-3.5 py-2 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0">
                                  <Volume2 className="w-3.5 h-3.5" /> Listen
                                </button>
                              </div>
                              {expanded && (
                                <div className="px-3.5 pb-3.5">
                                  <SpeakingRecorderCard
                                    promptTitle={`Shadowing • Lesson ${currentLesson.number} #${idx + 1}`}
                                    promptQuestion={sentence}
                                    lessonId={currentLesson.id}
                                    level={currentLesson.level}
                                    onSaveSubmission={handleSaveStudentSubmission}
                                    onPlayVoice={playNaturalVoice}
                                    existingSubmissions={(activeStudent.submissions || []).filter((sub) => sub.lessonId === currentLesson.id)}
                                    hideGuidance
                                    hidePrompt
                                    evaluationMode="shadow"
                                    xpReward={15}
                                    submissionKind="shadow"
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      );
                    })()}

                    {/* MODE 5: MISTAKE REPETITION — spaced repetition of AI corrections */}
                    {studioMode === "fixit" && (() => {
                      const stats = reviewStats(activeStudent);
                      const dueAll = dueReviewItems(activeStudent);
                      const due = dailyReviewQueue(activeStudent);
                      const all = normalizeReviewItems(activeStudent);
                      const upcoming = all.filter((i) => !i.mastered && !dueAll.some((d) => d.id === i.id));
                      const mastered = all.filter((i) => i.mastered);
                      return (
                      <div className="space-y-4">
                        <div className="p-4 rounded-2xl bg-[#0E234B] text-white space-y-1.5">
                          <p className="text-sm font-black">🔁 Daily review — 5 to 10 minutes of speaking</p>
                          <p className="text-xs text-blue-100">
                            Corrections and expressions from past lessons come back on a spaced schedule —
                            1, 3, 7, 14, 30 and 60 days — until they're automatic. Today's queue is capped at {DAILY_REVIEW_CAP}.
                            Speak from memory, no script. Score {REVIEW_SUCCESS_SCORE}+ to move forward. (+15 XP each)
                          </p>
                          <p className="text-[11px] font-extrabold text-[#FFC72C]">
                            {due.length} in today's queue{dueAll.length > due.length ? ` (${dueAll.length - due.length} wait for tomorrow)` : ""} • {stats.upcoming} upcoming • {stats.mastered} mastered
                            {stats.topPatterns.length > 0 && ` • Focus: ${stats.topPatterns.map((t) => t.pattern).join(" · ")}`}
                          </p>
                        </div>
                        {all.length === 0 && (
                          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                            No corrections yet! Record answers in any lesson — whenever AI suggests a smoother phrase, it will appear here for review.
                          </div>
                        )}
                        {all.length > 0 && due.length === 0 && (
                          <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-sm font-black text-emerald-800">
                            🎉 All caught up! Next reviews arrive on schedule.
                          </div>
                        )}
                        {due.map((item) => {
                          const ex = buildReviewPrompt(item, activeStudent.profileAnswers, activeStudent.name);
                          const expanded = reviewExpandedId === item.id;
                          return (
                            <div key={item.id} className={`rounded-2xl border overflow-hidden ${expanded ? "border-[#0E234B] bg-white" : "border-amber-200 bg-amber-50/60"}`}>
                              <div className="p-4 space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFC72C] text-[#0E234B] text-[11px] font-black">{item.pattern}</span>
                                  <span className="text-[11px] font-bold text-slate-500">
                                    Review #{(item.reps || 0) + 1} • next gap {SRS_INTERVALS[Math.min((item.stage || 0) + 1, SRS_INTERVALS.length - 1)]}d
                                  </span>
                                </div>
                                {item.kind === "chunk" ? (
                                  <>
                                    <p className="text-sm font-black text-[#0E234B]">🧠 From memory: say an expression meaning “{item.cue || item.lessonTitle}”</p>
                                    <p className="text-xs text-slate-600">From {item.lessonTitle || "a past lesson"} — don't look it up, pull it from memory and use it in your own true sentence.</p>
                                  </>
                                ) : (
                                  <>
                                    {item.original && <p className="text-xs text-slate-500">You said: <span className="line-through">{item.original}</span></p>}
                                    <p className="text-sm font-black text-[#0E234B]">Natural English: "{item.corrected}"</p>
                                    {item.tip && <p className="text-xs text-slate-600">{item.tip}</p>}
                                  </>
                                )}
                                <div className="flex flex-wrap gap-2 pt-1">
                                  <button type="button" onClick={() => playNaturalVoice(ex.speakText, `rev-${item.id}`)}
                                    className="px-3.5 py-2 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold inline-flex items-center gap-1.5">
                                    <Volume2 className="w-3.5 h-3.5" /> Listen
                                  </button>
                                  <button type="button" aria-expanded={expanded}
                                    onClick={() => setReviewExpandedId(expanded ? null : item.id)}
                                    className="px-3.5 py-2 rounded-xl bg-[#FFC72C] text-[#0E234B] text-xs font-black">
                                    {expanded ? "Close" : ex.kind === "chunk" ? "🧠 Say it from memory" : ex.kind === "shadow" ? "🎵 Shadow it" : "🗣️ Use it in my life"}
                                  </button>
                                </div>
                              </div>
                              {expanded && (
                                <div className="px-4 pb-4 space-y-2">
                                  <p className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3">{ex.prompt}</p>
                                  <SpeakingRecorderCard
                                    promptTitle={`Review • ${item.pattern}`}
                                    promptQuestion={ex.prompt}
                                    lessonId={item.lessonId || currentLesson.id}
                                    level={activeStudent.level || currentLesson.level}
                                    onSaveSubmission={handleSaveStudentSubmission}
                                    onPlayVoice={playNaturalVoice}
                                    existingSubmissions={[]}
                                    hideGuidance
                                    hidePrompt
                                    evaluationMode="review"
                                    xpReward={15}
                                    submissionKind="review"
                                    reviewItemId={item.id}
                                    onGraded={handleReviewGraded(item)}
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {upcoming.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-black text-slate-500 uppercase tracking-wide">Coming up</p>
                            {upcoming.map((item) => (
                              <div key={item.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-bold text-slate-700 min-w-0">
                                  {item.kind === "chunk" ? `🧠 Expression: “${item.cue || item.lessonTitle}”` : `"${item.corrected}"`} <span className="text-slate-400">• {item.pattern}</span>
                                </p>
                                <span className="text-[11px] font-extrabold text-[#0E234B] shrink-0">Due {item.dueDay}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {mastered.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-black text-emerald-700 uppercase tracking-wide">🏆 Mastered ({mastered.length})</p>
                            {mastered.map((item) => (
                              <div key={item.id} className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/70">
                                <p className="text-xs font-bold text-emerald-900">"{item.corrected}" <span className="text-emerald-600">• {item.pattern}</span></p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      );
                    })()}

                  </div>

                  {/* STUDENT'S RECENT AI EVALUATIONS & TEACHER BRUNO'S VOICE REPLIES */}
                  {(activeStudent.submissions || []).length > 0 && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                      <h4 className="font-black text-base text-[#0E234B] flex items-center gap-2">
                        <Award className="w-5 h-5 text-emerald-600" /> Your AI Evaluations & Teacher Bruno's Voice Feedback
                      </h4>
                      <div className="space-y-3">
                        {(activeStudent.submissions || []).slice(0, 6).map((sub) => (
                          <div
                            key={sub.id}
                            className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-black text-[#0E234B]">
                                {sub.promptTitle} • {sub.submittedAt}
                              </span>
                              {sub.aiEvaluation && (
                                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                                  AI Score: {sub.aiEvaluation.score}/100
                                </span>
                              )}
                            </div>

                            <StudentAudioPlayer
                              audioDataUrl={sub.audioDataUrl}
                              audioUrl={sub.audioUrl}
                              className="h-8 w-full max-w-md"
                            />

                            {sub.aiEvaluation && (
                              <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                                <p className="font-bold text-slate-700">
                                  What AI Heard: <span className="font-normal">"{sub.aiEvaluation.transcript}"</span>
                                </p>
                                <p className="text-slate-600">{sub.aiEvaluation.feedback}</p>
                                {sub.aiEvaluation.correctedSentence && (
                                  <p className="text-emerald-700 font-bold">
                                    Natural Version: "{sub.aiEvaluation.correctedSentence}"
                                  </p>
                                )}
                              </div>
                            )}

                            {sub.teacherFeedback && (
                              <div className="bg-[#0E234B] text-white p-3.5 rounded-xl space-y-2">
                                <p className="text-xs font-extrabold text-[#FFC72C]">
                                  🎧 Teacher Bruno's Voice Reply ({sub.teacherFeedback.sentAt})
                                </p>
                                <p className="text-xs text-blue-100">{sub.teacherFeedback.note}</p>
                                {sub.teacherFeedback.audioDataUrl && (
                                  <StudentAudioPlayer
                                    audioDataUrl={sub.teacherFeedback.audioDataUrl}
                                    className="h-8 w-full max-w-md"
                                  />
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {/* TAB 6: MY 20 PERSONAL QUESTIONS */}
              {activeTab === "personal" && (() => {
                const profileDone = isProfileComplete(activeStudent.profileAnswers);
                const rawPersonalQs = getPersonalQuestions(activeStudent, currentLesson);
                const personalVersion = getPersonalQuestionsVersion(activeStudent, currentLesson);
                const personalSubs = (activeStudent.submissions || []).filter(
                  (sub) => sub.lessonId === currentLesson.id && String(sub.promptTitle || "").startsWith("My 20 Questions")
                );
                const answeredCount = rawPersonalQs
                  ? rawPersonalQs.filter((q, i) =>
                      personalSubs.some((sub) => sub.promptQuestion === q || sub.promptTitle === `My 20 Questions • ${currentLesson.title} #${i + 1}`)
                    ).length
                  : 0;
                // Improved generation rules: an old set with NO answers yet is
                // replaced by a fresh one; a set with saved answers is kept
                // forever so answers always match their questions.
                const staleUnanswered = rawPersonalQs && personalVersion < PERSONAL_QUESTIONS_VERSION && answeredCount === 0;
                const personalQs = staleUnanswered ? null : rawPersonalQs;
                return (
                  <div className="space-y-5">
                    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-black text-lg sm:text-xl text-[#0E234B] flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-[#FFC72C]" /> 6. Final Test: My 20 Questions 🎓
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-500">
                            This is the <strong>final test</strong> of this lesson — it counts toward your certificate! 🏆 20 questions about <strong>your life</strong>, using this lesson's English. Answer each one with your voice — the AI grades you instantly and Teacher Bruno replies too!
                          </p>
                        </div>
                        {personalQs && (
                          <span className="px-3 py-1.5 rounded-full bg-[#0E234B] text-[#FFC72C] text-xs font-black">
                            {answeredCount}/20 answered
                          </span>
                        )}
                      </div>

                      {!profileDone ? (
                        <div className="bg-amber-50 border-2 border-[#FFC72C] rounded-2xl p-5 space-y-3 text-center">
                          <p className="font-black text-[#0E234B]">First, tell us about you! 🙋</p>
                          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                            Answer a few quick questions about your life ({profileAnsweredCount(activeStudent.profileAnswers)}/15 done) and your 20 questions will be made just for you. You can write in English — a little Portuguese is OK when you're stuck!
                          </p>
                          <button
                            type="button"
                            onClick={openProfileModal}
                            className="px-6 py-3 rounded-2xl bg-[#0E234B] text-[#FFC72C] font-extrabold text-sm shadow-md active:scale-95 transition-all"
                          >
                            Answer My Profile Questions
                          </button>
                        </div>
                      ) : !personalQs ? (
                        <div className="bg-[#0E234B]/5 border border-[#0E234B]/15 rounded-2xl p-5 space-y-3 text-center">
                          <p className="font-black text-[#0E234B]">Your profile is ready! 🎉</p>
                          <p className="text-xs sm:text-sm text-slate-600">
                            {staleUnanswered
                              ? `Your questions for "${currentLesson.title}" got an upgrade — create the new version!`
                              : `Generate your 20 personal questions for "${currentLesson.title}".`}
                          </p>
                          <button
                            type="button"
                            disabled={generatingPersonalFor === currentLesson.id}
                            onClick={() => ensurePersonalQuestions(currentLesson, !!staleUnanswered)}
                            className="px-6 py-3 rounded-2xl bg-[#0E234B] text-[#FFC72C] font-extrabold text-sm shadow-md active:scale-95 transition-all disabled:opacity-60"
                          >
                            {generatingPersonalFor === currentLesson.id ? "Creating your questions…" : staleUnanswered ? "Create My Updated 20 Questions ✨" : "Create My 20 Questions ✨"}
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#0E234B] to-[#FFC72C] transition-all"
                              style={{ width: `${(answeredCount / 20) * 100}%` }}
                            />
                          </div>
                          {answeredCount === 20 && (
                            <p className="text-sm font-black text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center">
                              🏆 Final Test complete — all 20 answered! This lesson now counts toward your certificate. Teacher Bruno will listen and reply.
                            </p>
                          )}
                          <p className="text-xs font-extrabold text-slate-500">👆 Tap any question to open it and record your answer. Use Listen to hear it first.</p>
                          <div className="space-y-2.5">
                            {personalQs.map((q, i) => {
                              const title = `My 20 Questions • ${currentLesson.title} #${i + 1}`;
                              const mySub = personalSubs.find((sub) => sub.promptQuestion === q || sub.promptTitle === title);
                              const expanded = personalExpandedIdx === i;
                              return (
                                <div key={`${currentLesson.id}-pq-${i}`} className={`rounded-2xl border ${mySub ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200 bg-white"}`}>
                                  <div className="flex items-stretch gap-2 p-2">
                                    <button
                                      type="button"
                                      aria-expanded={expanded}
                                      aria-label={expanded ? `Close question ${i + 1}` : `Answer question ${i + 1}`}
                                      onClick={() => setPersonalExpandedIdx(expanded ? -1 : i)}
                                      className="flex-1 min-w-0 text-left p-2 flex items-start gap-3 rounded-xl active:bg-[#0E234B]/5 transition-colors"
                                    >
                                      <span className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${mySub ? "bg-emerald-500 text-white" : "bg-[#0E234B] text-[#FFC72C]"}`}>
                                        {mySub ? "✓" : i + 1}
                                      </span>
                                      <span className="flex-1 min-w-0 space-y-1.5">
                                        <span className="block text-sm font-bold text-[#0E234B]">{q}</span>
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFC72C] text-[#0E234B] text-[11px] font-black">
                                          <Mic className="w-3 h-3" /> {expanded ? "Close" : mySub ? "Answer Again" : "Tap to Answer"}
                                          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-180" : ""}`} />
                                        </span>
                                        {mySub?.aiEvaluation && (
                                          <span className="inline-flex ml-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">
                                            {mySub.aiEvaluation.score}/100
                                          </span>
                                        )}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      aria-label="Listen to this question"
                                      onClick={() => playNaturalVoice(q, `pq-${currentLesson.id}-${i}`)}
                                      className="shrink-0 self-start inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold active:scale-95 transition-all"
                                    >
                                      <Play className="w-4 h-4" />
                                      {loadingAudioState?.id === `pq-${currentLesson.id}-${i}`
                                        ? `Loading ${loadingAudioState.percent}%`
                                        : playingTextId === `pq-${currentLesson.id}-${i}`
                                        ? "Speaking..."
                                        : "Listen"}
                                    </button>
                                  </div>
                                  {expanded && (
                                    <div className="px-4 pb-4 space-y-3">
                                      <button
                                        type="button"
                                        onClick={() => playNaturalVoice(q, `pq-${currentLesson.id}-${i}`)}
                                        disabled={loadingAudioState?.id === `pq-${currentLesson.id}-${i}`}
                                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#FFC72C] text-[#0E234B] font-extrabold text-sm shadow-md active:scale-95 transition-all disabled:opacity-80"
                                      >
                                        <Play className="w-5 h-5" />
                                        {loadingAudioState?.id === `pq-${currentLesson.id}-${i}`
                                          ? `Loading question audio ${loadingAudioState.percent}%`
                                          : playingTextId === `pq-${currentLesson.id}-${i}`
                                          ? "Speaking..."
                                          : "▶ Listen to the Question"}
                                      </button>
                                      <SpeakingRecorderCard
                                        promptTitle={title}
                                        promptQuestion={q}
                                        lessonId={currentLesson.id}
                                        level={currentLesson.level}
                                        onSaveSubmission={handleSaveStudentSubmission}
                                        onPlayVoice={playNaturalVoice}
                                        hideGuidance
                                        existingSubmissions={(activeStudent.submissions || []).filter((sub) => sub.lessonId === currentLesson.id)}
                                      />
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          {answeredCount === 0 && (
                            <button
                              type="button"
                              disabled={generatingPersonalFor === currentLesson.id}
                              onClick={() => ensurePersonalQuestions(currentLesson, true)}
                              className="text-xs font-bold text-slate-400 hover:text-[#0E234B] underline disabled:opacity-60"
                            >
                              {generatingPersonalFor === currentLesson.id ? "Creating new questions…" : "Create different questions"}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}
            </section>
          </div>
        )}
      </div>

      {/* Student Profile Questionnaire Modal */}
      {showProfileModal && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setShowProfileModal(false); }}
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-7 shadow-2xl border-4 border-[#0E234B] relative space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-black text-lg sm:text-xl text-[#0E234B]">🙋 About You</h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Answer in English if you can — a little Portuguese is OK when you're stuck. Teacher Bruno uses this to make your questions personal. You can change your answers anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-black shrink-0"
                aria-label="Close profile"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3.5">
              {PROFILE_QUESTIONS.map((q, i) => (
                <div key={q.id}>
                  <label className="block text-sm font-extrabold text-[#0E234B]">
                    {i + 1}. {q.en}
                  </label>
                  <p className="text-[11px] font-bold text-slate-400">{q.pt}</p>
                  <input
                    type="text"
                    value={profileDraft[q.id] || ""}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, [q.id]: e.target.value }))}
                    placeholder={q.placeholder}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm font-medium focus:outline-none focus:border-[#0E234B]"
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <span className="text-xs font-extrabold text-slate-500">
                {profileAnsweredCount(profileDraft)}/15 answered
                {profileAnsweredCount(profileDraft) < 10 ? " — answer at least 10 to unlock your questions" : " — ready! 🎉"}
              </span>
              <button
                type="button"
                onClick={saveProfileAnswers}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#0E234B] text-[#FFC72C] font-extrabold text-sm shadow-md active:scale-95 transition-all"
              >
                Save My Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Achievement Certificate Modal */}
      {showCertificateModal && (authSession === "student" || authSession === "teacher") && (() => {
        const unitLessons = LESSONS.filter((l) => l.level === certificateLevel);
        const gradesMap = activeStudent.lessonGrades || {};
        const completedSet = new Set(activeStudent.completedLessons || []);
        const unitRows = unitLessons.map((lesson) => {
          const lessonSubs = (activeStudent.submissions || []).filter(
            (s) => s.lessonId === lesson.id
          );
          const bestSubScore = lessonSubs.reduce(
            (max, s) => Math.max(max, Number(s.aiEvaluation?.score) || 0),
            0
          );
          const recordedGrade =
            typeof gradesMap[lesson.id] === "number"
              ? gradesMap[lesson.id]
              : bestSubScore > 0
              ? bestSubScore
              : null;
          const completion = getLessonCompletion(activeStudent, lesson);
          const isCompleted = completion.isComplete && recordedGrade !== null;
          return {
            lesson,
            isCompleted,
            grade: recordedGrade,
            attemptsCount: lessonSubs.length,
            questionsAnswered: completion.answered,
            questionsTotal: completion.total,
            warmup: completion.warmup,
            finalTest: completion.finalTest,
            grandfathered: completion.grandfathered
          };
        });

        const completedCount = unitRows.filter((r) => r.isCompleted).length;
        const totalUnitLessons = unitRows.length;
        const isUnitFullyCompleted =
          totalUnitLessons > 0 && completedCount === totalUnitLessons;
        const gradedRows = unitRows.filter((r) => typeof r.grade === "number");
        const unitAverageGrade =
          gradedRows.length > 0
            ? Math.round(
                gradedRows.reduce((sum, r) => sum + r.grade, 0) / gradedRows.length
              )
            : 0;
        const totalUnitSubmissions = unitRows.reduce((sum, r) => sum + r.attemptsCount, 0);

        return (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowCertificateModal(false);
            }}
            className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          >
            <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-7 shadow-2xl border-4 border-[#0E234B] relative space-y-4">
              {/* Unit Level Selector Bar + Top Exit Button */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 print:hidden">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-black text-[#0E234B] mr-1">Select Unit:</span>
                  {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCertificateLevel(lvl)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                        certificateLevel === lvl
                          ? "bg-[#0E234B] text-[#FFC72C]"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      Unit {lvl}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black ${
                      isUnitFullyCompleted
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {completedCount} / {totalUnitLessons} Unit {certificateLevel} Lessons Graded
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCertificateModal(false)}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black inline-flex items-center gap-1 shadow-xs"
                    aria-label="Exit Certificate"
                  >
                    ✕ Exit
                  </button>
                </div>
              </div>

              {/* Printable Official Certificate Sheet */}
              <div className="border-4 border-double border-[#0E234B] rounded-2xl p-5 sm:p-7 bg-gradient-to-b from-slate-50 via-white to-amber-50/30 space-y-5 text-center">
                <div className="flex flex-col items-center space-y-2">
                  <div className="h-24 flex items-center justify-center">
                    <TeacherBrunoLogo className="h-full" variant="blue" />
                  </div>
                  <p className="text-[11px] font-black uppercase tracking-widest text-[#0E234B]">
                    Teacher Bruno • English Conversation Academy
                  </p>
                  <h3 className="text-xl sm:text-3xl font-black text-[#0E234B]">
                    Official Unit {certificateLevel} Academic Transcript & Certificate
                  </h3>
                  <p className="text-xs text-slate-500">This certifies that</p>
                  <p className="text-2xl sm:text-3xl font-black text-[#0E234B] underline decoration-[#FFC72C] decoration-4 underline-offset-4">
                    {activeStudent.name}
                  </p>
                </div>

                {/* Summary Academic Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
                  <div className="bg-white border border-slate-200 rounded-xl p-3">
                    <p className="text-[10px] font-extrabold uppercase text-slate-400">CEFR Unit</p>
                    <p className="text-sm sm:text-base font-black text-[#0E234B]">
                      Level {certificateLevel} ({completedCount}/{totalUnitLessons})
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3">
                    <p className="text-[10px] font-extrabold uppercase text-slate-400">Unit Final Score</p>
                    {isUnitFullyCompleted ? (
                      <p className="text-sm sm:text-base font-black text-emerald-700">
                        {unitAverageGrade}% (Passed)
                      </p>
                    ) : (
                      <p className="text-xs font-extrabold text-amber-700 mt-0.5">
                        🔒 Available after all {totalUnitLessons} lessons
                      </p>
                    )}
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3">
                    <p className="text-[10px] font-extrabold uppercase text-slate-400">Current Rank & XP</p>
                    <p className="text-sm sm:text-base font-black text-[#0E234B]">
                      Level {studentLevel.level} {studentRank} ({activeStudent.xp || 0} XP)
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-3">
                    <p className="text-[10px] font-extrabold uppercase text-slate-400">Speaking Drills</p>
                    <p className="text-sm sm:text-base font-black text-[#0E234B]">
                      {totalUnitSubmissions} Recorded • {streakState.streak}d Streak
                    </p>
                  </div>
                </div>

                {/* Detailed Lesson-by-Lesson Breakdown Table */}
                <div className="text-left space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#0E234B]">
                    Unit {certificateLevel} Curriculum & Lesson Performance Record
                  </h4>
                  <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white divide-y divide-slate-200">
                    {unitRows.map(({ lesson, isCompleted, grade, attemptsCount, questionsAnswered, questionsTotal, warmup, finalTest, grandfathered }) => (
                      <div
                        key={lesson.id}
                        className={`p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                          isCompleted ? "bg-white" : "bg-slate-50/80"
                        }`}
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded bg-[#0E234B] text-[#FFC72C] text-[10px] font-black">
                              Lesson {lesson.number}
                            </span>
                            <span className="font-black text-xs sm:text-sm text-slate-900">
                              {lesson.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600">
                            <strong>Objective:</strong> {lesson.objective}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            <strong>Key Vocabulary & Expressions:</strong>{" "}
                            {[
                              ...(lesson.vocabulary || []).map((v) => v.word),
                              ...(lesson.expressions || []).map((e) => e.phrase)
                            ].join(" • ")}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Speaking Task: "{lesson.speakingPrompt}" ({attemptsCount}{" "}
                            {attemptsCount === 1 ? "submission" : "submissions"})
                          </p>
                        </div>

                        <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-1">
                          {isCompleted ? (
                            <>
                              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                                Grade: {grade}/100
                              </span>
                              <span className="text-[10px] font-extrabold text-emerald-600">
                                ✓ Completed{grandfathered && finalTest.answered < 20 ? "" : ` • Final Test ${finalTest.answered}/20`}
                              </span>
                              <LessonStars stars={getLessonStars(activeStudent, lesson.id).stars} className="w-4 h-4" />
                            </>
                          ) : (
                            <>
                              <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-600 text-xs font-bold">
                                Grade: —
                              </span>
                              <span className="text-[10px] font-bold text-amber-700">
                                Incomplete — warm-up {warmup.answered}/{warmup.total} • Final Test {finalTest.answered}/20
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Official Footer Signature */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-[11px] font-bold text-slate-500 border-t border-slate-200">
                  <span>Issued on: {new Date().toLocaleDateString()}</span>
                  <span>Verification ID: TB-{activeStudent.id.toUpperCase()}-{certificateLevel}</span>
                  <span className="text-[#0E234B] font-black">Signed: Teacher Bruno</span>
                </div>
              </div>

              {/* Unit Completion Requirement Banner */}
              {!isUnitFullyCompleted && (
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3.5 text-left flex items-start gap-2.5 print:hidden">
                  <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-900 space-y-0.5">
                    <p className="font-black">
                      PDF Certificate Locked ({completedCount}/{totalUnitLessons} lessons completed in Unit {certificateLevel})
                    </p>
                    <p>
                      Complete the warm-ups + Final Test (My 20 Questions) and receive an AI grade on all {totalUnitLessons} lessons in Unit{" "}
                      <strong>{certificateLevel}</strong> to unlock your official printable PDF certificate.
                    </p>
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex flex-wrap items-center justify-center gap-2 print:hidden">
                <button
                  type="button"
                  disabled={!isUnitFullyCompleted}
                  onClick={() => window.print()}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 transition-all ${
                    isUnitFullyCompleted
                      ? "bg-[#0E234B] hover:bg-[#14336B] text-[#FFC72C] shadow-md cursor-pointer"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  {isUnitFullyCompleted ? (
                    <>🖨️ Print / Save Unit {certificateLevel} PDF Certificate</>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" /> Complete All {totalUnitLessons} Unit {certificateLevel} Lessons to Export PDF
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCertificateModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Gemini API Key Modal (teacher only; key stays server-side) */}
      {showChangePassModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-2 border-[#0E234B] space-y-4">
            <h3 className="text-lg font-black text-[#0E234B] flex items-center gap-2">
              <KeyRound className="w-5 h-5" /> Gemini API Settings
            </h3>
            <p className="text-xs text-slate-500">
              Your Google Gemini API key powers the natural AI voices and speech grading.
              It is stored privately and used only by the server — students never see it.
              Your teacher login is your gestão e-mail and password.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Google Gemini API Key (Voices & AI Speech Grader)
                </label>
                <input
                  type="password"
                  value={newGeminiKeyDraft}
                  onChange={(e) => setNewGeminiKeyDraft(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowChangePassModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const cleanKey = newGeminiKeyDraft.trim();
                  setCustomGeminiKey(cleanKey);
                  saveAdminSettingsToCloud(cleanKey);
                  setShowChangePassModal(false);
                }}
                className="px-5 py-2 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold"
              >
                Save & Sync Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
