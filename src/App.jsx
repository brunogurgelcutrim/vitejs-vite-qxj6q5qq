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
  Sun: "☀️",
  Landmark: "🏦",
  Car: "🚗",
  WifiOff: "📴",
  Dumbbell: "🏋️",
  Map: "🗺️",
  RefreshCcw: "🔄",
  Stethoscope: "🦷",
  Building2: "🏙️",
  Gift: "🎁",
  Wallet: "👛",
  GraduationCap: "🎓",
  Volume2: "🔊",
  Laptop: "💻",
  Baby: "👶",
  PiggyBank: "🐷",
  Truck: "🚚",
  Newspaper: "📰",
  TrendingUp: "📈",
  CalendarClock: "🗓️",
  Shirt: "👕",
  Smartphone: "📱",
  Store: "🏪",
  ThermometerSun: "🌡️",
  ShieldCheck: "🛡️",
  Bike: "🚲",
  Scale: "⚖️",
  Hand: "✋",
  Drama: "🎭",
  History: "🕰️",
  Sparkles: "✨",
  GitFork: "🔀",
  BookOpen: "📖",
  HeartHandshake: "🤝",
  Trophy: "🏆",
  Award: "🏅",
  Calendar: "📅",
  MapPin: "📍",
  Mic: "🎙️",
  RotateCcw: "↩️",
  Star: "⭐",
  Users: "👥"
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
      src={variant === "horizontal" ? "/teacher-bruno-logo-horizontal-white.png" : variant === "blue" ? "/teacher-bruno-logo-blue.png" : "/teacher-bruno-logo-full.png"}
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
// Collision-proof local ids: Date.now() alone collides when two items
// are created in the same millisecond (merge/delete/audio keys break).
const uniqueLocalId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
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
    const bytes = base64ToUint8Array(data.data);
    // Never cache a poisoned/invalid shared entry: require RIFF/WAVE.
    if (bytes.length < 44 || String.fromCharCode(...bytes.slice(0, 4)) !== "RIFF" ||
        String.fromCharCode(...bytes.slice(8, 12)) !== "WAVE") return null;
    const blob = new Blob([bytes], { type: "audio/wav" });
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
    if (!wavBlob || wavBlob.size > 5300000) return; // 12 chunks x 600k b64; B2/C1 listening is ~4-5MB
    const id = await ttsCacheDocId(cacheKey);
    const b64 = await blobToBase64(wavBlob);
    const chunks = [];
    for (let i = 0; i < b64.length; i += TTS_CHUNK_CHARS) chunks.push(b64.slice(i, i + TTS_CHUNK_CHARS));
    // One chunk per request: all chunks in a single JSON body exceeded
    // Vercel's ~4.5MB function limit for long B2/C1 listening audio.
    const uploadId = Math.random().toString(36).slice(2, 10);
    for (let i = 0; i < chunks.length; i++) {
      const r = await platformApi("tts-cache-put-chunk", {
        cacheId: id, uploadId, chunkIndex: i, totalChunks: chunks.length, chunk: chunks[i]
      });
      if (!r.ok) return;
    }
    await platformApi("tts-cache-put-commit", { cacheId: id, uploadId, totalChunks: chunks.length });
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
const convertAudioBlobToUniversalWav = async (audioBlob, targetRate = 16000) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return audioBlob;
    const arrBuf = await audioBlob.arrayBuffer();
    const ctx = new AudioCtx();
    let decoded;
    try {
      decoded = await ctx.decodeAudioData(arrBuf);
    } catch (e) {
      try { await ctx.close(); } catch (err) {}
      throw e;
    }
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

  // Register the in-flight promise BEFORE any await: two concurrent
  // calls for the same text used to both pass the cache checks and
  // each pay for a Gemini TTS generation.
  if (GEMINI_TTS_INFLIGHT.has(cacheKey)) {
    return GEMINI_TTS_INFLIGHT.get(cacheKey);
  }

  const requestPromise = (async () => {
    const diskUrl = await readPersistentTtsCache(cacheKey);
    if (diskUrl) return { url: diskUrl, error: null };
    const sharedUrl = await readSharedTtsCache(cacheKey);
    if (sharedUrl) return { url: sharedUrl, error: null };
    const key = resolveGeminiApiKey();
    if (!key) return { url: null, error: "MISSING_KEY" };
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


// Score 0 is a real score and stays 0; a MISSING score (null/undefined/"")
// is null — never invented, never silently turned into 0 (Number(null)===0).
const clampScore = (v) => {
  if (v === null || v === undefined || v === "" || typeof v === "boolean") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : null;
};
// Random student PIN (never a fixed default like 1234): 4 digits, no
// repeats/sequences, from crypto randomness when available.
const generateRandomPin = () => {
  const isWeak = (pin) => {
    const d = pin.split("").map(Number);
    if (new Set(d).size <= 2) return true; // 1111, 1212, 1122...
    const asc = d.every((v, i) => i === 0 || v === d[i - 1] + 1);
    const desc = d.every((v, i) => i === 0 || v === d[i - 1] - 1);
    return asc || desc; // 1234, 2345, 4321, 9876...
  };
  for (;;) {
    let n;
    try {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      n = 1000 + (buf[0] % 9000);
    } catch (e) { n = 1000 + Math.floor(Math.random() * 9000); }
    const pin = String(n);
    if (!isWeak(pin)) return pin;
  }
};
const graderError = () => ({
  error: true, score: null, transcript: "", focusCorrections: [], correctedSentence: "",
  whatWentWell: "",
  feedback: "The AI grader could not evaluate this recording right now — no score was invented. Please tap Submit again to re-grade the same recording."
});
const evaluateStudentAudioWithGemini = async (audioBlob, promptQuestion, level = "A1", mode = "answer", lessonContext = null, referenceText = null) => {
  const key = resolveGeminiApiKey();
  if (!key) return graderError();
  try {
    let wavBlob = await convertAudioBlobToUniversalWav(audioBlob);
    // 120s at 16kHz is ~5.1M base64 chars — over Vercel's request-body
    // limit, so long answers never reached the grader. An 8kHz copy is
    // half the size and plenty for speech grading; stored audio stays 16kHz.
    if (wavBlob.size > 2600000) wavBlob = await convertAudioBlobToUniversalWav(wavBlob, 8000);
    const base64Audio = await blobToBase64(wavBlob);
    const mimeType = wavBlob.type || "audio/wav";
    const lessonLine = lessonContext
      ? `\nLESSON BACKGROUND (context ONLY — never a grading requirement): "${lessonContext.title}" (${lessonContext.level}). The lesson also covers: ${(lessonContext.vocabulary || []).join(", ")}. This background must NEVER lower the score: the student is NOT required to use this vocabulary, these expressions, the lesson objective, or the speaking mission unless the exact question above asks for them.`
      : "";
    const systemPrompt = mode === "shadow"
      ? `The ${level} student is SHADOWING this exact sentence: "${promptQuestion}". Grade how accurately and naturally they repeated it: exact words, rhythm, linking, intonation, fluency.
CALIBRATION: a correct, natural repetition of the target sentence scores 90-100 (a light accent alone never drops it below 90). NEVER invent a correction for a correct repetition: feedback then praises the rhythm/melody, focusCorrections is empty, and correctedSentence is the target sentence exactly.
Return ONLY JSON:
- "score": 0-100 (word accuracy + rhythm/intonation match)
- "transcript": exact words spoken
- "whatWentWell": 1 short encouraging sentence about their rhythm/pronunciation
- "feedback": 1-2 short sentences: praise if correct; otherwise the main rhythm/pronunciation fix and how to copy the native melody
- "focusCorrections": array of AT MOST 2 short corrections for REAL differences from the target; empty array if the repetition was correct
- "correctedSentence": the target sentence again, exactly`
      : mode === "review"
      ? `The ${level} student is REVIEWING a past correction. Exercise: "${promptQuestion}". Grade whether they used the corrected pattern correctly and naturally in their own speech.
CALIBRATION: using the target pattern/expression correctly and naturally scores 90-100, even in a short sentence and even if their sentence differs from any example. NEVER invent a correction for a correct execution: feedback then praises it, focusCorrections is empty, and correctedSentence echoes their own sentence (tiny polish at most).
Return ONLY JSON:
- "score": 0-100 (pattern used correctly + clarity/grammar)
- "transcript": exact words spoken
- "whatWentWell": 1 short encouraging sentence, specific
- "feedback": 1-2 short sentences: praise if the pattern landed; otherwise the main fix
- "focusCorrections": array of AT MOST 2 short corrections for REAL errors; empty array if already correct
- "correctedSentence": natural version of THEIR OWN sentence, same meaning`
      : mode === "retell"
      ? `The ${level} student listened to a passage and was asked: "${promptQuestion}". Judge FIDELITY to the passage below: a faithful summary in their own words (main idea + key details, paraphrasing is great) OR an accurate reading aloud of the passage both count as correct execution and score 90-100. Do not require every detail, exact wording, or lesson vocabulary. Lower the score only for invented/contradicting facts, missing the main idea, or English errors that block meaning. NEVER invent a correction for a faithful retell.
PASSAGE THE STUDENT HEARD (reference only — grade against this):
"""${String(referenceText || "").slice(0, 4000)}"""
Return ONLY JSON:
- "score": 0-100 (fidelity to the passage + clarity/grammar)
- "transcript": exact words spoken
- "whatWentWell": 1 short encouraging sentence, specific
- "feedback": 1-2 short sentences: praise a faithful retell; if they drifted from the passage, say plainly which part did not match what they heard
- "focusCorrections": array of AT MOST 2 short corrections for REAL errors; empty array if faithful and natural
- "correctedSentence": a natural version of THEIR OWN retell (same content), or their sentence as-is if already natural`
      : `Grade this ${level} student's spoken English answer to this EXACT question/prompt: "${promptQuestion}".${lessonLine}
QUESTION LOCK — the single most important rule:
- Judge ONLY whether the student answered THIS exact question, and how correct, clear and natural their English was in THAT answer.
- NEVER require content from another part of the lesson (mission, objective, target vocabulary/expressions, ordering, prices, role-play) unless this exact question asks for it. Missing lesson content is NOT an error and must never lower the score or appear as a correction.
- A correct, natural answer to the question scores 90-100, even if it is short ("Yes, I do.") and even if it uses none of the lesson vocabulary.
- Calibration example: question "Do you like coffee shops?" + answer "I love coffee shops. I think they're great." = CORRECT, score 95-100, NO correction. It is WRONG to correct it into "I'd like a coffee, please. How much is it?" — that answers a different question the student was never asked.
- Correct ONLY real English errors or intelligibility problems inside the answer the student actually gave. Never invent a correction for a correct answer.
- Only if the answer truly does not address the question at all may relevance lower the score — and then feedback MUST include a plain sentence saying their answer did not answer the question that was asked (quote that question) and invite them to answer that exact question; never point them to the lesson mission instead.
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
              maxOutputTokens: 1600,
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
      let parsed;
      try { parsed = JSON.parse(rawText); } catch (e) { continue; }
      const score = clampScore(parsed.score);
      if (score === null) continue; // unusable grade: try next model, never invent one
      const txt = (v) => (typeof v === "string" ? v : "");
      return {
        score,
        transcript: txt(parsed.transcript) || "Spoken response captured.",
        whatWentWell:
          txt(parsed.whatWentWell) || "Great effort speaking clearly and expressing your idea!",
        feedback:
          txt(parsed.feedback) ||
          (score >= 90
            ? "That was correct and natural — great job answering exactly what was asked!"
            : "Good effort! Listen to the native version below, compare it with yours, and re-record fixing one thing."),
        focusCorrections: (Array.isArray(parsed.focusCorrections)
          ? parsed.focusCorrections.filter((x) => typeof x === "string") : []).slice(0, 2),
        correctedSentence:
          txt(parsed.correctedSentence) || txt(parsed.transcript) || ""
      };
    }
    throw new Error("All Gemini evaluation models unavailable");
  } catch (e) {
    return graderError();
  }
};

const evaluateWrittenDraftWithGemini = async (draftText, promptQuestion, level = "A1", lessonContext = null) => {
  const key = resolveGeminiApiKey();
  if (!key) return { error: true, score: null, feedback: "The AI coach is unavailable right now — no score was invented. Please tap Check Draft again.", upgradedVersion: draftText };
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
          generationConfig: { maxOutputTokens: 1200, responseMimeType: "application/json" }
        });
    if (!res || !res.ok) throw new Error("Draft API error");
    const data = await res.json();
    const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
    const score = clampScore(parsed.score);
    if (score === null) throw new Error("unusable draft grade");
    return {
      score,
      feedback: typeof parsed.feedback === "string" && parsed.feedback
        ? parsed.feedback : "Great structure and vocabulary! Now practice speaking it aloud.",
      upgradedVersion: typeof parsed.upgradedVersion === "string" && parsed.upgradedVersion
        ? parsed.upgradedVersion : draftText
    };
  } catch (e) {
    return { error: true, score: null, feedback: "The AI coach could not check this draft right now — no score was invented. Please tap Check Draft again.", upgradedVersion: draftText };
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
    let wavBlob = await convertAudioBlobToUniversalWav(audioBlob);
    if (wavBlob.size > 2600000) wavBlob = await convertAudioBlobToUniversalWav(wavBlob, 8000);
    const base64Audio = await blobToBase64(wavBlob);
    const mimeType = wavBlob.type || "audio/wav";
    const historySummary = history.slice(-12)
      .map((h) => `${h.speaker}: ${String(h.text || "").slice(0, 500)}`)
      .join("\n");
    const prompt = `You are playing the role of ${scenario.partnerRole} in a realistic English role-play ("${scenario.title}") with a ${level} student.
LESSON LOCK: This conversation is ONLY about the student's current lesson "${scenario.title}". Objective: ${scenario.objective || ""} Student mission: ${scenario.mission || ""} Target vocabulary: ${(scenario.vocabulary || []).join(", ")}. Target expressions: ${(scenario.expressions || []).join(" | ")}. Never switch to another topic or lesson; if the student drifts, gently bring them back to this lesson's mission.
NEGOTIATE MEANING (this is how speaking actually grows):
- Hold a real information gap: you know one detail the student needs (a price, a time, an option, a problem) and only reveal it when they ask or clarify. The mission cannot finish without questions.
- At least once every few turns, ask a genuine clarification question ("Do you mean Tuesday or Thursday?", "Sorry, can you say that again?") so the student must repair and reformulate.
- If the student is stuck or makes a meaning-blocking mistake, give a HINT first (first word, or "Try starting with 'I'd like...'") and let them self-correct — do not just give the full answer. Escalate hint → model only if they stay stuck.
- Correct only what blocks meaning or is this lesson's target; let small errors pass to keep fluency.
CHUNK MISSION: the student should use at least 3 of the target expressions above during this conversation. If they have not yet, YOUR partnerReply naturally creates an opening for one (a situation/question where that expression fits) — never name or demand the expression in coachTip; coachTip judges only the turn they just took.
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
    const txt = (v, fb) => (typeof v === "string" && v ? v : fb);
    return {
      studentTranscript: txt(parsed.studentTranscript, "Spoken reply captured."),
      partnerReply: txt(parsed.partnerReply, "Wonderful! What else can I help you with?"),
      coachTip: txt(parsed.coachTip,
        "How to be better: Keep your sentences complete and add polite details!")
    };
  } catch (e) {
    return {
      error: true,
      studentTranscript: "Spoken reply captured.",
      partnerReply: "Got it! Let's keep going—what would you say next?",
      coachTip: "The AI partner could not evaluate this turn — no score or XP was invented. Keep going!"
    };
  }
};

// ============================================================================
// CURRICULUM DATA: 100 LESSONS ACROSS A1, A2, B1, B2 & C1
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
  // Speed = warm-up questions ONLY. The full speaking mission is far too
  // long for a 15-second reflex drill and must never appear here.
  const prompts = (safe.warmupQuestions || []).filter(Boolean).map((q) => `Quick! ${q}`);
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
      { phrase: "This weekend, I want to relax.", meaning: "Say your plan for Saturday and Sunday", example: "After a busy week, I want a slow Saturday at home with my family." },
      { phrase: "On Saturday morning, I want to sleep more.", meaning: "Say your Saturday morning plan", example: "No alarm clock tomorrow — breakfast can wait until ten." },
      { phrase: "I want to go to the park.", meaning: "Say a place you want to visit", example: "The trees near my house are beautiful in the morning." },
      { phrase: "I want to meet my friend.", meaning: "Say you want to see a friend", example: "We can drink coffee and talk about the game." },
      { phrase: "On Sunday, I want to visit my family.", meaning: "Say your Sunday plan", example: "My mother makes lunch and everybody talks a lot." }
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
  // A2 (10 book lessons, full A1 standard)
{ id: "a2-l1", level: "A2", number: 21, title: "My Daily Routine", iconName: "Sun", objective: "Talk about a daily routine, use routine vocabulary and time expressions, answer questions about habits and activities, and compare daily routines.",
    warmupQuestions: ["What time do you usually wake up?", "What do you usually have for breakfast?", "What do you do in the afternoon?", "What do you do before bed?"],
    vocabulary: [
      { word: "Wake up", phonetics: "/weɪk ʌp/", meaning: "To stop sleeping and start the day", example: "I usually wake up at seven o'clock." },
      { word: "Get out of bed", phonetics: "/ɡet aʊt əv bed/", meaning: "To leave your bed", example: "First, I check my phone and get out of bed." },
      { word: "Have breakfast", phonetics: "/hæv ˈbrek.fəst/", meaning: "To eat in the morning", example: "I usually have coffee, bread, and fruit for breakfast." },
      { word: "Take a short break", phonetics: "/teɪk ə ʃɔːrt breɪk/", meaning: "To rest for a little time", example: "In the afternoon, I have lunch and take a short break." },
      { word: "Go for a walk", phonetics: "/ɡoʊ fɔːr ə wɔːk/", meaning: "To walk outside for exercise or fresh air", example: "Sometimes I go for a walk or listen to music." },
      { word: "Have dinner", phonetics: "/hæv ˈdɪn.ər/", meaning: "To eat the evening meal", example: "In the evening, I have dinner with my family." },
      { word: "Watch a series", phonetics: "/wɑːtʃ ə ˈsɪr.iːz/", meaning: "To watch episodes of a TV show", example: "After dinner, I watch a series or read a book." },
      { word: "Organized", phonetics: "/ˈɔːr.ɡə.naɪzd/", meaning: "Neat and with a plan", example: "My routine helps me feel organized during the day." }
    ],
    expressions: [
      { phrase: "I usually wake up at seven o'clock.", meaning: "Say the time you normally stop sleeping", example: "I usually wake up at seven o'clock in the morning." },
      { phrase: "In the afternoon, I...", meaning: "Introduce an afternoon activity", example: "In the afternoon, I have lunch and take a short break." },
      { phrase: "After dinner, I...", meaning: "Introduce an activity after the evening meal", example: "After dinner, I watch a series, read a book, or talk to my friends." },
      { phrase: "I usually go to bed at around eleven o'clock.", meaning: "Say your normal bedtime", example: "I usually go to bed at around eleven o'clock." },
      { phrase: "My routine is simple, but I like it.", meaning: "Give a positive opinion about your routine", example: "My routine is simple, but I like it. It helps me feel organized." }
    ],
    listeningScript: "Hello! My name is Anna, and today I want to talk about my daily routine. I usually wake up at seven o'clock in the morning. First, I check my phone and get out of bed. Then, I take a shower and have breakfast. For breakfast, I usually have coffee, bread, and fruit. After breakfast, I start working or studying. In the afternoon, I have lunch and take a short break. Sometimes I go for a walk or listen to music. In the evening, I have dinner with my family. After dinner, I watch a series, read a book, or talk to my friends. I usually go to bed at around eleven o'clock. My routine is simple, but I like it. It helps me feel organized during the day.",
    listeningQuestions: [
      { q: "What time does Anna usually wake up?", options: ["At six o'clock", "At seven o'clock", "At eight o'clock"], answer: "At seven o'clock" },
      { q: "What does Anna usually have for breakfast?", options: ["Coffee, bread, and fruit", "Eggs, bacon, and juice", "Cereal, milk, and a banana"], answer: "Coffee, bread, and fruit" },
      { q: "What does Anna do in the afternoon?", options: ["She goes to the gym", "She has lunch and takes a short break", "She goes to work"], answer: "She has lunch and takes a short break" }
    ],
    speakingPrompt: "Imagine a friend wants to know about your day. Describe your real daily routine from morning to night: when you wake up, what you have for breakfast, what you do in the afternoon, what you do after dinner, and when you go to bed. Example: I usually wake up at six thirty. For breakfast, I have coffee and bread. In the afternoon, I work and take a short break. After dinner, I watch a series. I go to bed at around eleven o'clock."
  },
  { id: "a2-l2", level: "A2", number: 22, title: "Talking About Food and Drinks", iconName: "Utensils", objective: "Talk about food and drinks, use food and beverage vocabulary, identify main ideas and specific details, and talk about personal preferences and healthy choices.",
    warmupQuestions: ["What is your favorite food?", "What do you usually drink for breakfast?", "Do you like vegetables?", "What do you usually eat for lunch?"],
    vocabulary: [
      { word: "Pasta", phonetics: "/ˈpɑː.stə/", meaning: "Noodles made from wheat", example: "My favorite food is pasta because it is easy to make." },
      { word: "Bread with cheese", phonetics: "/bred wɪð tʃiːz/", meaning: "Bread and cheese together", example: "For breakfast, I usually eat bread with cheese." },
      { word: "Yogurt", phonetics: "/ˈjoʊ.ɡərt/", meaning: "A milk food, usually sweet or plain", example: "Sometimes I eat fruit or yogurt." },
      { word: "Rice and beans", phonetics: "/raɪs ənd biːnz/", meaning: "White grains and small seeds we cook and eat", example: "For lunch, I like rice, beans, chicken, and salad." },
      { word: "Vegetables", phonetics: "/ˈvedʒ.tə.bəlz/", meaning: "Plants we eat, like carrots and salad leaves", example: "I try to eat vegetables every day." },
      { word: "Orange juice", phonetics: "/ˈɔːr.ɪndʒ dʒuːs/", meaning: "Juice made from oranges", example: "My favorite drink is orange juice." },
      { word: "Soda", phonetics: "/ˈsoʊ.də/", meaning: "A fizzy soft drink", example: "I don't drink soda every day because it has too much sugar." },
      { word: "Share", phonetics: "/ʃer/", meaning: "To give a part to others", example: "We usually order different dishes and share them." }
    ],
    expressions: [
      { phrase: "My favorite food is... because...", meaning: "Say your favorite food and give a reason", example: "My favorite food is pasta because it is easy to make and very delicious." },
      { phrase: "For breakfast, I usually...", meaning: "Talk about your normal morning meal", example: "For breakfast, I usually drink coffee and eat bread with cheese." },
      { phrase: "I try to eat... every day.", meaning: "Talk about a healthy habit", example: "I try to eat vegetables every day." },
      { phrase: "My favorite drink is..., but I also drink...", meaning: "Talk about drink preferences", example: "My favorite drink is orange juice, but I also drink a lot of water." },
      { phrase: "On weekends, I like... with my friends.", meaning: "Talk about weekend food habits", example: "On weekends, I like going to restaurants with my friends." }
    ],
    listeningScript: "Hi. Today I want to talk about food and drinks. I like many different kinds of food. My favorite food is pasta because it is easy to make and very delicious. For breakfast, I usually drink coffee and eat bread with cheese. Sometimes I eat fruit or yogurt. For lunch, I like rice, beans, chicken, and salad. I try to eat vegetables every day, but I also like pizza and hamburgers. My favorite drink is orange juice, but I also drink a lot of water. I don't drink soda every day because it has too much sugar. On weekends, I like going to restaurants with my friends. We usually order different dishes and share them. Food is important, but it is also a good way to spend time with people.",
    listeningQuestions: [
      { q: "What is the speaker's favorite food?", options: ["Pizza", "Pasta", "Chicken"], answer: "Pasta" },
      { q: "What does the speaker usually have for breakfast?", options: ["Rice and beans", "Coffee and bread with cheese", "Salad and chicken"], answer: "Coffee and bread with cheese" },
      { q: "Why doesn't the speaker drink soda every day?", options: ["It is too expensive", "It has too much sugar", "It doesn't taste good"], answer: "It has too much sugar" }
    ],
    speakingPrompt: "Imagine you are making a healthy menu for your week and explaining it to a friend. Say your favorite food and why, what you usually have for breakfast and lunch, one healthy food you try to eat every day, and your favorite drink. Example: My favorite food is pasta because it is delicious. For breakfast, I usually drink coffee and eat bread with cheese. I try to eat vegetables every day. My favorite drink is orange juice, but I also drink a lot of water."
  },
  { id: "a2-l3", level: "A2", number: 23, title: "Free Time and Hobbies", iconName: "Music", objective: "Talk about free time and hobbies, use vocabulary for leisure activities, answer questions about habits and preferences, and talk about relaxing activities and weekends.",
    warmupQuestions: ["What do you like doing in your free time?", "Do you usually stay home or go out on weekends?", "Do you like reading or watching movies more?", "What simple activities help you feel relaxed?"],
    vocabulary: [
      { word: "Free time", phonetics: "/friː taɪm/", meaning: "Time when you are not working or studying", example: "In my free time, I like listening to music." },
      { word: "Hobbies", phonetics: "/ˈhɑː.biz/", meaning: "Activities you enjoy doing regularly", example: "One of my favorite hobbies is cooking." },
      { word: "Watch movies", phonetics: "/wɑːtʃ ˈmuː.viz/", meaning: "To see films for fun", example: "In my free time, I like watching movies." },
      { word: "Go out with friends", phonetics: "/ɡoʊ aʊt wɪð frendz/", meaning: "To spend time outside with friends", example: "I like going out with my friends." },
      { word: "Go to the park", phonetics: "/ɡoʊ tə ðə pɑːrk/", meaning: "To visit a park", example: "On weekends, I like going to the park." },
      { word: "Cooking", phonetics: "/ˈkʊk.ɪŋ/", meaning: "Preparing food", example: "I like trying new recipes and making simple dishes at home." },
      { word: "Relaxed", phonetics: "/rɪˈlækst/", meaning: "Calm and comfortable", example: "I prefer simple activities that make me feel relaxed." },
      { word: "Expensive", phonetics: "/ɪkˈspen.sɪv/", meaning: "Costing a lot of money", example: "I don't like very expensive hobbies." }
    ],
    expressions: [
      { phrase: "In my free time, I like...", meaning: "Talk about leisure activities", example: "In my free time, I like watching movies and listening to music." },
      { phrase: "On weekends, I usually...", meaning: "Talk about weekend habits", example: "On weekends, I usually have more free time." },
      { phrase: "One of my favorite hobbies is...", meaning: "Introduce a favorite hobby", example: "One of my favorite hobbies is cooking." },
      { phrase: "I prefer simple activities.", meaning: "Express a preference for simple hobbies", example: "I prefer simple activities that make me feel relaxed." },
      { phrase: "Free time is important because...", meaning: "Explain why free time matters", example: "Free time is important because we need to rest and do things we enjoy." }
    ],
    listeningScript: "Hello. Let's talk about free time and hobbies. In my free time, I like watching movies, listening to music, and going out with my friends. I also like reading, but I don't read every day. Sometimes, I read a book before bed. On weekends, I usually have more free time. I like going to the park, walking outside, or having lunch with my family. One of my favorite hobbies is cooking. I like trying new recipes and making simple dishes at home. I don't like very expensive hobbies. I prefer simple activities that make me feel relaxed. Free time is important because we need to rest and do things we enjoy. What about you? What do you like doing in your free time?",
    listeningQuestions: [
      { q: "What does the speaker like doing in free time?", options: ["Studying and sleeping", "Watching movies, listening to music, and going out with friends", "Playing sports every day"], answer: "Watching movies, listening to music, and going out with friends" },
      { q: "Does the speaker read every day?", options: ["Yes, every day", "No, only on weekends", "No, not every day"], answer: "No, not every day" },
      { q: "What does the speaker like doing on weekends?", options: ["Going to the park, walking outside, and having lunch with family", "Working all weekend", "Staying at school"], answer: "Going to the park, walking outside, and having lunch with family" }
    ],
    speakingPrompt: "Imagine you are planning a relaxing weekend and telling a friend your ideas. Talk about what you like doing in your free time, one favorite hobby, what you usually do on weekends, and why free time is important to you. Example: In my free time, I like watching movies and listening to music. One of my favorite hobbies is cooking. On weekends, I usually go to the park and have lunch with my family. Free time is important because I need to rest."
  },
  { id: "a2-l4", level: "A2", number: 24, title: "Describing People and Personality", iconName: "Users", objective: "Describe people and personality, use vocabulary for appearance and personality, answer questions about people, and talk about kindness and respect.",
    warmupQuestions: ["How do you describe your best friend?", "Are you more quiet or outgoing?", "What qualities are important in a good friend?", "Do you know someone patient and organized?"],
    vocabulary: [
      { word: "Tall", phonetics: "/tɔːl/", meaning: "Having a greater height", example: "Julia is tall and has brown hair." },
      { word: "Glasses", phonetics: "/ˈɡlæs.ɪz/", meaning: "A tool for seeing better, worn on the eyes", example: "She has brown hair and wears glasses." },
      { word: "Friendly", phonetics: "/ˈfrend.li/", meaning: "Kind and pleasant", example: "Julia is very friendly and funny." },
      { word: "Funny", phonetics: "/ˈfʌn.i/", meaning: "Making people laugh", example: "Some people are serious, and some people are funny." },
      { word: "Helpful", phonetics: "/ˈhelp.fəl/", meaning: "Willing to help others", example: "She is also very helpful when I have a problem." },
      { word: "Quiet", phonetics: "/ˈkwaɪ.ət/", meaning: "Not talking much", example: "My brother is quiet and a little shy." },
      { word: "Patient", phonetics: "/ˈpeɪ.ʃənt/", meaning: "Able to wait calmly", example: "My teacher is patient and organized." },
      { word: "Outgoing", phonetics: "/ˈaʊt.ɡoʊ.ɪŋ/", meaning: "Enjoying being with people", example: "Some people are outgoing, and some people are quiet." }
    ],
    expressions: [
      { phrase: "My best friend is called...", meaning: "Introduce your best friend", example: "My best friend is called Julia." },
      { phrase: "She has... and wears...", meaning: "Describe a person's appearance", example: "She has brown hair and wears glasses." },
      { phrase: "He is quiet and a little shy.", meaning: "Describe a quiet personality", example: "He doesn't talk a lot, but he is very kind." },
      { phrase: "My teacher is patient and organized.", meaning: "Describe a teacher's qualities", example: "My teacher is patient and organized. She explains things clearly." },
      { phrase: "The most important thing is to be respectful and kind.", meaning: "Say what matters most with people", example: "People can be very different. The most important thing is to be respectful and kind." }
    ],
    listeningScript: "Hi. Today I want to describe some people in my life. My best friend is called Julia. She is tall, has brown hair, and wears glasses. She is very friendly and funny. Julia likes talking to people and making new friends. She is also very helpful. When I have a problem, she listens to me. My brother is different. He is quiet and a little shy. He doesn't talk a lot, but he is very kind. My teacher is patient and organized. She explains things clearly and helps students when they don't understand. I think people can be very different, and that is interesting. Some people are outgoing, some people are quiet, some people are serious, and some people are funny. The most important thing is to be respectful and kind.",
    listeningQuestions: [
      { q: "What does Julia look like?", options: ["She is tall, has brown hair, and wears glasses", "She is short and has blonde hair", "She is shy and serious"], answer: "She is tall, has brown hair, and wears glasses" },
      { q: "How is the speaker's brother?", options: ["Outgoing and loud", "Quiet and a little shy", "Funny and organized"], answer: "Quiet and a little shy" },
      { q: "How is the teacher?", options: ["Patient and organized", "Quiet and funny", "Tall and serious"], answer: "Patient and organized" }
    ],
    speakingPrompt: "Imagine a new student wants to know people in your life. Describe your best friend, one family member, and a teacher: appearance, personality, and what makes each person special. Say if you are more quiet or outgoing. Example: My best friend is called Ana. She is friendly and funny, and she likes talking to people. My brother is quiet and a little shy, but he is very kind. I am more outgoing. The most important thing is to be respectful and kind."
  },
  { id: "a2-l5", level: "A2", number: 25, title: "Shopping and Prices", iconName: "ShoppingBag", objective: "Talk about shopping, use shopping vocabulary, ask and answer questions about price, and discuss and compare buying choices.",
    warmupQuestions: ["Do you like shopping? Why or why not?", "What kinds of clothes do you usually buy?", "Do you prefer buying shoes in stores or online? Why?", "Do you compare prices before you buy something? Why?"],
    vocabulary: [
      { word: "Shopping", phonetics: "/ˈʃɑː.pɪŋ/", meaning: "The activity of buying things", example: "Today I am going shopping." },
      { word: "Clothes store", phonetics: "/kloʊðz stɔːr/", meaning: "A store where you buy clothes", example: "First, I go to a clothes store." },
      { word: "T-shirt", phonetics: "/ˈtiː.ʃɜːrt/", meaning: "A short-sleeved top", example: "I see a blue t-shirt. It is simple and comfortable." },
      { word: "Shoes", phonetics: "/ʃuːz/", meaning: "Things you wear on your feet", example: "Then, I look for shoes, but they are very expensive." },
      { word: "Gift", phonetics: "/ɡɪft/", meaning: "Something you give to someone", example: "I need to buy a gift for my sister." },
      { word: "Shop assistant", phonetics: "/ʃɑːp əˈsɪs.tənt/", meaning: "A person who works in a store and helps you", example: "I ask the shop assistant, 'How much is this t-shirt?'" },
      { word: "Price", phonetics: "/praɪs/", meaning: "How much something costs", example: "I think the price is good, so I buy it." },
      { word: "Compare prices", phonetics: "/kəmˈper praɪ.sɪz/", meaning: "To look at prices to see which is better", example: "I always try to compare prices before I buy something." }
    ],
    expressions: [
      { phrase: "How much is this...?", meaning: "Ask about the price of something", example: "Excuse me, how much is this t-shirt?" },
      { phrase: "It is fifteen dollars.", meaning: "Say a price", example: "She says, 'It is fifteen dollars.'" },
      { phrase: "I think the price is good, so I buy it.", meaning: "Explain a buying decision", example: "The t-shirt is simple and comfortable. I think the price is good, so I buy it." },
      { phrase: "That is too much for me.", meaning: "Say something is too expensive", example: "One pair of shoes is eighty dollars. That is too much for me." },
      { phrase: "I always try to compare prices before I buy something.", meaning: "Talk about careful shopping", example: "Shopping can be fun, but I always try to compare prices before I buy something." }
    ],
    listeningScript: "Hello. Today I am going shopping. I need to buy a new t-shirt, a pair of shoes, and a gift for my sister. First, I go to a clothes store. I see a blue t-shirt. I like it because it is simple and comfortable. I ask the shop assistant, 'How much is this t-shirt?' She says, 'It is fifteen dollars.' I think the price is good, so I buy it. Then, I look for shoes, but they are very expensive. One pair is eighty dollars. That is too much for me. After that, I buy a small bag for my sister. It is beautiful and not very expensive. Shopping can be fun, but I always try to compare prices before I buy something.",
    listeningQuestions: [
      { q: "What does the speaker need to buy?", options: ["A hat", "A t-shirt, a pair of shoes, and a gift", "A jacket and a bag"], answer: "A t-shirt, a pair of shoes, and a gift" },
      { q: "How much is the t-shirt?", options: ["Ten dollars", "Fifteen dollars", "Twenty dollars"], answer: "Fifteen dollars" },
      { q: "What does the speaker buy for her sister?", options: ["Shoes", "A t-shirt", "A small bag"], answer: "A small bag" }
    ],
    speakingPrompt: "Imagine you are shopping for clothes and a gift, and you have to decide what to buy. Say what you need, ask the price, say if the price is good or too much, and explain why you compare prices. Example: Today I am going shopping. I need a new t-shirt and a gift for my sister. Excuse me, how much is this t-shirt? It is fifteen dollars. I think the price is good, so I buy it. The shoes are eighty dollars. That is too much for me."
  },
  { id: "a2-l6", level: "A2", number: 26, title: "Going to Restaurants and Cafés", iconName: "Coffee", objective: "Talk about going to a café, use vocabulary for food, drinks, and service, order politely, and talk about cafés and personal preferences.",
    warmupQuestions: ["What do you usually order at a café?", "Do you prefer coffee, tea, or juice?", "Do you like eating cake or sandwiches at cafés?", "What makes a café comfortable and relaxing?"],
    vocabulary: [
      { word: "Café", phonetics: "/kæˈfeɪ/", meaning: "A place for drinks and light food", example: "Today I am going to a café with my friend." },
      { word: "Waiter", phonetics: "/ˈweɪ.tər/", meaning: "A person who serves customers", example: "The waiter gives us the menu." },
      { word: "Menu", phonetics: "/ˈmen.juː/", meaning: "A list of food and drinks", example: "We look at the menu before we order." },
      { word: "Cappuccino", phonetics: "/ˌkæp.əˈtʃiː.noʊ/", meaning: "Coffee with milk foam", example: "I'd like a cappuccino, please." },
      { word: "Chocolate cake", phonetics: "/ˈtʃɑːk.lət keɪk/", meaning: "A sweet chocolate dessert", example: "I want a cappuccino and a piece of chocolate cake." },
      { word: "Cheese sandwich", phonetics: "/tʃiːz ˈsæn.wɪtʃ/", meaning: "Bread filled with cheese", example: "My friend orders tea and a cheese sandwich." },
      { word: "Bill", phonetics: "/bɪl/", meaning: "Paper showing the amount to pay", example: "At the end, we ask for the bill." },
      { word: "Service", phonetics: "/ˈsɜːr.vɪs/", meaning: "Help given to customers", example: "The café is not expensive, and the service is very good." }
    ],
    expressions: [
      { phrase: "Are you ready to order?", meaning: "Ask if someone is prepared to choose food or drinks", example: "The waiter says, 'Are you ready to order?'" },
      { phrase: "I'd like a cappuccino, please.", meaning: "Order a drink politely", example: "Yes, I'd like a cappuccino and chocolate cake, please." },
      { phrase: "I'd like a cheese sandwich, please.", meaning: "Order food politely", example: "My friend says, 'I'd like a tea and a cheese sandwich, please.'" },
      { phrase: "Can we have the bill, please?", meaning: "Ask to pay at the end", example: "At the end, we ask, 'Can we have the bill, please?'" },
      { phrase: "The service is very good.", meaning: "Give a positive opinion about the service", example: "The food is very good, and the service is very good." }
    ],
    listeningScript: "Hi. Today I am going to a café with my friend. We arrive at the café at three o'clock. It is small, but very nice and comfortable. The waiter gives us the menu. I look at the drinks first. I want a cappuccino and a piece of chocolate cake. My friend orders tea and a sandwich. The waiter says, 'Are you ready to order?' I say, 'Yes, I'd like a cappuccino and chocolate cake, please.' My friend says, 'I'd like a tea and a cheese sandwich, please.' The food is very good. We talk, laugh, and enjoy the afternoon. At the end, we ask for the bill. The café is not expensive, and the service is very good. I like going to cafés because they are relaxing places.",
    listeningQuestions: [
      { q: "What time do they arrive at the café?", options: ["At two o'clock", "At three o'clock", "At four o'clock"], answer: "At three o'clock" },
      { q: "What does the speaker order?", options: ["Tea and a sandwich", "A cappuccino and chocolate cake", "Juice and salad"], answer: "A cappuccino and chocolate cake" },
      { q: "What does the friend order?", options: ["Tea and a cheese sandwich", "Coffee and cake", "Juice and a sandwich"], answer: "Tea and a cheese sandwich" }
    ],
    speakingPrompt: "Imagine you are at a café with a friend and the waiter is ready to take your order. Order a drink and food politely for you and your friend, describe the café, and ask for the bill at the end. Example: We arrive at the café at three o'clock. It is small, but very nice and comfortable. I'd like a cappuccino and chocolate cake, please. My friend would like tea and a cheese sandwich. The service is very good. Can we have the bill, please?"
  },
  { id: "a2-l7", level: "A2", number: 27, title: "Travel and Transportation", iconName: "Plane", objective: "Talk about travel and transportation, use vocabulary for different ways of traveling, describe travel habits and preferences, and talk about airports and visiting new places.",
    warmupQuestions: ["What is your favorite way to travel in the city?", "Do you often take the bus or the subway? Why or why not?", "Have you ever been to an airport? What did you do there?", "Would you rather travel by plane or by train? Why?"],
    vocabulary: [
      { word: "Bus", phonetics: "/bʌs/", meaning: "A large vehicle that carries people", example: "When I travel in my city, I usually take the bus or the subway." },
      { word: "Subway", phonetics: "/ˈsʌb.weɪ/", meaning: "An underground train in the city", example: "The subway is faster, but sometimes it is very crowded." },
      { word: "Crowded", phonetics: "/ˈkraʊ.dɪd/", meaning: "With many people in a small space", example: "The subway is sometimes very crowded." },
      { word: "Public transportation", phonetics: "/ˈpʌb.lɪk ˌtræn.spərˈteɪ.ʃən/", meaning: "Buses, trains, or subways for everyone", example: "I don't have a car, so public transportation is important for me." },
      { word: "Airport", phonetics: "/ˈer.pɔːrt/", meaning: "A place where planes take off and land", example: "At the airport, I need to check in and show my passport." },
      { word: "Check in", phonetics: "/tʃek ɪn/", meaning: "To register before a flight", example: "You should check in online before your flight." },
      { word: "Passport", phonetics: "/ˈpæs.pɔːrt/", meaning: "An official document for travel", example: "I need my passport to travel to another country." },
      { word: "Flight", phonetics: "/flaɪt/", meaning: "A trip on an airplane", example: "At the airport, I wait for my flight." }
    ],
    expressions: [
      { phrase: "I usually take the bus or the subway.", meaning: "Talk about your normal city transportation", example: "When I travel in my city, I usually take the bus or the subway." },
      { phrase: "I go by bus or by plane.", meaning: "Say how you travel to another city", example: "When I travel to another city, I usually go by bus or by plane." },
      { phrase: "I prefer to travel by plane because it is faster.", meaning: "Express a travel preference with a reason", example: "If the city is far, I prefer to travel by plane because it is faster." },
      { phrase: "At the airport, I need to check in.", meaning: "Talk about airport actions", example: "At the airport, I need to check in, show my passport, and wait for my flight." },
      { phrase: "Traveling can be tiring, but it is also exciting.", meaning: "Give two opinions about traveling", example: "Walking is a good way to see the city. Traveling can be tiring, but it is also exciting." }
    ],
    listeningScript: "Hello. Today I want to talk about travel and transportation. When I travel in my city, I usually take the bus or the subway. The subway is faster, but sometimes it is very crowded. I don't have a car, so public transportation is important for me. When I travel to another city, I usually go by bus or by plane. If the city is far, I prefer to travel by plane because it is faster. At the airport, I need to check in, show my passport, and wait for my flight. I like traveling, but I don't like waiting for a long time. When I visit a new place, I usually walk a lot. Walking is a good way to see the city. Traveling can be tiring, but it is also exciting.",
    listeningQuestions: [
      { q: "How does the speaker usually travel in the city?", options: ["By car", "By bus or subway", "By taxi"], answer: "By bus or subway" },
      { q: "Why does the speaker prefer to travel by plane when the city is far?", options: ["Because it is cheaper", "Because it is faster", "Because it is more comfortable"], answer: "Because it is faster" },
      { q: "What does the speaker need to do at the airport?", options: ["Buy a ticket", "Check in, show a passport, and wait for the flight", "Rent a car"], answer: "Check in, show a passport, and wait for the flight" }
    ],
    speakingPrompt: "Imagine you are planning a trip to another city and explaining your choices to a friend. Say how you usually travel in your city, how you travel to a far city and why, what you need to do at the airport, and what you like to do in a new place. Example: In my city, I usually take the bus or the subway. If the city is far, I prefer to travel by plane because it is faster. At the airport, I need to check in and show my passport. In a new place, I usually walk a lot."
  },
  { id: "a2-l8", level: "A2", number: 28, title: "Talking About the Past Weekend", iconName: "Calendar", objective: "Talk about past weekend activities, use regular and irregular verbs in the past, answer questions about past events, and speak in full sentences about past experiences.",
    warmupQuestions: ["Did you wake up late last weekend?", "Who did you meet last weekend?", "Did you watch a movie or a series?", "Did you visit anyone in your family?"],
    vocabulary: [
      { word: "Woke up late", phonetics: "/woʊk ʌp leɪt/", meaning: "Stopped sleeping later than usual (past of wake up)", example: "On Saturday morning, I woke up late because I was very tired." },
      { word: "Had breakfast", phonetics: "/hæd ˈbrek.fəst/", meaning: "Ate in the morning (past of have breakfast)", example: "Then, I had breakfast and cleaned my room." },
      { word: "Cleaned my room", phonetics: "/kliːnd maɪ ruːm/", meaning: "Made my room clean (past)", example: "After breakfast, I cleaned my room." },
      { word: "Met my friends", phonetics: "/met maɪ frendz/", meaning: "Saw and spent time with my friends (past of meet)", example: "In the afternoon, I met my friends at a shopping mall." },
      { word: "Watched a movie", phonetics: "/wɑːtʃt ə ˈmuː.vi/", meaning: "Saw a film (past)", example: "We had lunch together and watched a movie." },
      { word: "Stayed home", phonetics: "/steɪd hoʊm/", meaning: "Did not go out (past)", example: "On Saturday night, I stayed home and watched TV." },
      { word: "Visited my grandmother", phonetics: "/ˈvɪz.ɪ.tɪd maɪ ˈɡræn.mʌð.ər/", meaning: "Went to see my grandmother (past)", example: "On Sunday, I visited my grandmother." },
      { word: "Delicious", phonetics: "/dɪˈlɪʃ.əs/", meaning: "Very good to eat", example: "She cooked lunch for us, and the food was delicious." }
    ],
    expressions: [
      { phrase: "On Saturday morning, I...", meaning: "Introduce a past Saturday activity", example: "On Saturday morning, I woke up late because I was very tired." },
      { phrase: "In the afternoon, I met my friends.", meaning: "Talk about a past afternoon activity", example: "In the afternoon, I met my friends at a shopping mall." },
      { phrase: "The movie was funny, and I liked it a lot.", meaning: "Give an opinion about a past movie", example: "We watched a movie. The movie was funny, and I liked it a lot." },
      { phrase: "On Sunday, I visited my grandmother.", meaning: "Talk about a past Sunday activity", example: "On Sunday, I visited my grandmother. She cooked lunch for us." },
      { phrase: "My weekend was simple, but it was very nice.", meaning: "Give a final opinion about your weekend", example: "My weekend was simple, but it was very nice. I had time to rest." }
    ],
    listeningScript: "Hi. Today I want to talk about my past weekend. On Saturday morning, I woke up late because I was very tired. Then, I had breakfast and cleaned my room. In the afternoon, I met my friends at a shopping mall. We had lunch together and watched a movie. The movie was funny, and I liked it a lot. On Saturday night, I stayed home. I watched TV and talked to my family. On Sunday, I visited my grandmother. She cooked lunch for us, and the food was delicious. After lunch, we talked and looked at old photos. My weekend was simple, but it was very nice. I had time to rest and see people I love.",
    listeningQuestions: [
      { q: "Why did the speaker wake up late on Saturday morning?", options: ["She was excited", "She was very tired", "She had a party"], answer: "She was very tired" },
      { q: "What did the speaker do in the afternoon on Saturday?", options: ["She visited her grandmother", "She went to the shopping mall with friends", "She stayed home"], answer: "She went to the shopping mall with friends" },
      { q: "Who did the speaker visit on Sunday?", options: ["Her friends", "Her grandmother", "Her teacher"], answer: "Her grandmother" }
    ],
    speakingPrompt: "Imagine a friend asks, 'How was your weekend?' Tell the story of your last weekend in the past: Saturday morning, Saturday afternoon and night, and Sunday. Say who you spent time with and your favorite part. Example: On Saturday morning, I woke up late because I was tired. In the afternoon, I met my friends and we watched a movie. On Sunday, I visited my grandmother. My weekend was simple, but it was very nice."
  },
  { id: "a2-l9", level: "A2", number: 29, title: "Making Plans and Invitations", iconName: "Star", objective: "Make and respond to invitations, use time expressions to talk about weekend plans, talk about preferred activities, and ask and answer questions about time and place.",
    warmupQuestions: ["Do you usually go out on weekends?", "Do you often make plans with your friends?", "What are your favorite things to do on the weekend?", "Do you like inviting your friends to go out?"],
    vocabulary: [
      { word: "Make plans", phonetics: "/meɪk plænz/", meaning: "To decide what to do together", example: "Today I want to make plans with my friend." },
      { word: "Go out", phonetics: "/ɡoʊ aʊt/", meaning: "To leave home to have fun", example: "Do you want to go out this weekend?" },
      { word: "Weekend", phonetics: "/ˈwiːk.end/", meaning: "Saturday and Sunday", example: "Saturday and Sunday are the weekend." },
      { word: "Cinema", phonetics: "/ˈsɪn.ə.mə/", meaning: "A place to watch movies", example: "Maybe we can go to the cinema on Saturday." },
      { word: "Great idea", phonetics: "/ɡreɪt aɪˈdiː.ə/", meaning: "A very good suggestion", example: "She says, 'Great idea. What time?'" },
      { word: "Meet", phonetics: "/miːt/", meaning: "To come together at a time and place", example: "Let's meet at the cinema at six thirty." },
      { word: "Restaurant", phonetics: "/ˈres.tə.rɑːnt/", meaning: "A place to eat food", example: "After the movie, we can go to a restaurant." },
      { word: "Walk and talk", phonetics: "/wɔːk ənd tɔːk/", meaning: "To walk with someone and talk", example: "Sometimes we just walk and talk." }
    ],
    expressions: [
      { phrase: "Do you want to go out this weekend?", meaning: "Invite someone to go out", example: "Hi, do you want to go out this weekend?" },
      { phrase: "What do you want to do?", meaning: "Ask about a preferred activity", example: "Yes, that sounds good. What do you want to do?" },
      { phrase: "How about seven o'clock?", meaning: "Suggest a time", example: "How about seven o'clock? — Perfect." },
      { phrase: "Let's meet at the cinema at six thirty.", meaning: "Agree on a meeting time and place", example: "Let's meet at the cinema at six thirty. See you there." },
      { phrase: "That sounds great!", meaning: "Accept an invitation happily", example: "Do you want to go to the cinema on Saturday? — That sounds great!" }
    ],
    listeningScript: "Hello. Today I want to make plans with my friend. I call my friend and say, 'Hi, do you want to go out this weekend?' My friend says, 'Yes, that sounds good. What do you want to do?' I say, 'Maybe we can go to the cinema on Saturday.' She says, 'Great idea. What time?' I say, 'How about seven o'clock?' She says, 'Perfect. Let's meet at the cinema at six thirty.' I say, 'Okay, see you there.' Making plans is easy when both people have time. Sometimes we go to the cinema, sometimes we go to a restaurant, and sometimes we just walk and talk. I like making plans with friends because it makes the weekend more fun.",
    listeningQuestions: [
      { q: "Who does the speaker call?", options: ["A family member", "A friend", "A teacher"], answer: "A friend" },
      { q: "What do they plan to do on Saturday?", options: ["Go to a restaurant", "Go to the cinema", "Go shopping"], answer: "Go to the cinema" },
      { q: "Where do they decide to meet?", options: ["At a restaurant", "At the cinema", "At home"], answer: "At the cinema" }
    ],
    speakingPrompt: "Imagine you are calling a friend to make weekend plans. Invite your friend to go out, suggest an activity and a time, agree on where to meet, and say what you can do after. Example: Hi, do you want to go out this weekend? Maybe we can go to the cinema on Saturday. How about seven o'clock? Let's meet at the cinema at six thirty. After the movie, we can go to a restaurant. See you there!"
  },
  { id: "a2-l10", level: "A2", number: 30, title: "Health, Feelings and Simple Advice", iconName: "Heart", objective: "Talk about health and feelings, use vocabulary for symptoms, emotions, and advice, use should to give simple advice, and talk about healthy habits and balance.",
    warmupQuestions: ["How do you feel today?", "What do you usually do when you have a headache?", "What advice do you give to a tired friend?", "What helps you relax when you feel stressed?"],
    vocabulary: [
      { word: "Headache", phonetics: "/ˈhed.eɪk/", meaning: "Pain in your head", example: "Today I have a headache, and I feel tired." },
      { word: "Tired", phonetics: "/taɪərd/", meaning: "Needing rest or sleep", example: "If you are tired, take a break." },
      { word: "Rest", phonetics: "/rest/", meaning: "To stop and relax", example: "When we feel sick, we should rest." },
      { word: "Advice", phonetics: "/ədˈvaɪs/", meaning: "A helpful suggestion", example: "Simple advice can help a lot." },
      { word: "Sick", phonetics: "/sɪk/", meaning: "Not feeling well", example: "When we feel sick, we should listen to our body." },
      { word: "Stressed", phonetics: "/strest/", meaning: "Worried or under pressure", example: "If you are stressed, breathe slowly and relax." },
      { word: "Healthy food", phonetics: "/ˈhel.θi fuːd/", meaning: "Food that is good for you", example: "If you are hungry, eat something healthy." },
      { word: "Balance", phonetics: "/ˈbæl.əns/", meaning: "A healthy mix of body and mind", example: "Health is also about feelings and balance." }
    ],
    expressions: [
      { phrase: "You should drink some water and sleep early.", meaning: "Give simple health advice with should", example: "My friend says, 'You should drink some water and sleep early.'" },
      { phrase: "We should listen to our body.", meaning: "Say it is important to notice what your body needs", example: "When we feel sick, we should listen to our body." },
      { phrase: "If you are tired, take a break.", meaning: "Give advice for a tired person", example: "If you are tired, take a break and rest." },
      { phrase: "If you are hungry, eat something healthy.", meaning: "Give advice for a hungry person", example: "If you are hungry, eat something healthy and drink water." },
      { phrase: "If you are stressed, breathe slowly and relax.", meaning: "Give advice for a stressed person", example: "If you are stressed, breathe slowly and relax. Talk to someone." }
    ],
    listeningScript: "Hi. Today I am not feeling very well. I have a headache, and I feel tired. I think I need to rest. My friend says, 'You should drink some water and sleep early.' I think that is good advice. When we feel sick, we should listen to our body. We should rest, drink water, and eat healthy food. Sometimes, people feel stressed or sad. In this situation, it is important to talk to someone. Simple advice can help a lot. If you are tired, take a break. If you are hungry, eat something healthy. If you are stressed, breathe slowly and relax. Health is not only about the body. It is also about feelings and balance.",
    listeningQuestions: [
      { q: "How is the speaker feeling?", options: ["Happy and energetic", "Tired, with a headache", "Hungry"], answer: "Tired, with a headache" },
      { q: "What advice does the friend give?", options: ["Drink water and sleep early", "Go for a run", "Work more"], answer: "Drink water and sleep early" },
      { q: "What should we do when we feel sick?", options: ["Ignore the problem", "Rest, drink water, and eat healthy food", "Work more"], answer: "Rest, drink water, and eat healthy food" }
    ],
    speakingPrompt: "Imagine a friend tells you they feel tired, stressed, and have a headache, and asks for your help. Give simple, kind advice with should and if: talk about rest, water, healthy food, breathing slowly, and talking to someone. Example: You should drink some water and sleep early. If you are tired, take a break. If you are stressed, breathe slowly and relax. Health is not only about the body. It is also about feelings and balance."
  },
  // B1 (10 book lessons, full A1 standard)
{
  "id": "a2-l11",
  "level": "A2",
  "number": 31,
  "title": "At the Bank",
  "iconName": "Landmark",
  "objective": "Open an account, ask about fees and cards, and solve a simple bank problem in English.",
  "warmupQuestions": [
    "Do you use a bank app or go to the bank?",
    "What do you usually pay with: card, cash, or Pix?",
    "Have you ever lost your bank card?",
    "What is hard about banks for you?"
  ],
  "vocabulary": [
    {
      "word": "account",
      "phonetics": "/əˈkaʊnt/",
      "meaning": "a place at a bank where you keep money",
      "example": "I want to open an account today."
    },
    {
      "word": "fee",
      "phonetics": "/fiː/",
      "meaning": "money you pay for a service",
      "example": "Is there a monthly fee?"
    },
    {
      "word": "balance",
      "phonetics": "/ˈbæləns/",
      "meaning": "the money in your account",
      "example": "My balance is two hundred reais."
    },
    {
      "word": "withdraw",
      "phonetics": "/wɪðˈdrɔː/",
      "meaning": "take money out of your account",
      "example": "I need to withdraw some cash."
    },
    {
      "word": "deposit",
      "phonetics": "/dɪˈpɑːzɪt/",
      "meaning": "put money into your account",
      "example": "She made a deposit this morning."
    },
    {
      "word": "branch",
      "phonetics": "/bræntʃ/",
      "meaning": "a local bank office",
      "example": "The branch closes at four."
    },
    {
      "word": "password",
      "phonetics": "/ˈpæswɜːrd/",
      "meaning": "a secret word or number to enter",
      "example": "I forgot my password."
    },
    {
      "word": "statement",
      "phonetics": "/ˈsteɪtmənt/",
      "meaning": "a list of money in and out",
      "example": "Please check your statement."
    }
  ],
  "expressions": [
    {
      "phrase": "I'd like to open an account.",
      "meaning": "I want to start a new bank account.",
      "example": "Hello, I'd like to open an account."
    },
    {
      "phrase": "Is there a monthly fee?",
      "meaning": "Do I pay every month?",
      "example": "Is there a monthly fee for this account?"
    },
    {
      "phrase": "My card isn't working.",
      "meaning": "My card has a problem.",
      "example": "Excuse me, my card isn't working."
    },
    {
      "phrase": "Can you check my balance?",
      "meaning": "Please tell me how much money I have.",
      "example": "Can you check my balance, please?"
    },
    {
      "phrase": "I need to change my password.",
      "meaning": "I want a new secret number.",
      "example": "I need to change my password today."
    }
  ],
  "listeningScript": "Good morning. I need some help with my account. I live in Mossoró and I usually use the bank app, but today my card is not working at the supermarket. I tried three times, and the machine said, “Try again later.” I have money in my account because my salary arrived yesterday. Can you check my balance, please? Also, I want to know about the monthly fee. Last month, the bank took fifteen reais, and I do not understand why. Is that normal? I also need a new password for the app because I changed my phone last week. I have my ID and my CPF here. How long does it take to fix everything? I need to pay my electricity bill today, so I am a little worried. Thank you for your patience, because I know the branch is very busy today.",
  "listeningQuestions": [
    {
      "q": "Why did the person go to the bank?",
      "options": [
        "The card is not working",
        "To buy a house",
        "To travel abroad"
      ],
      "answer": "The card is not working"
    },
    {
      "q": "When did the salary arrive?",
      "options": [
        "Last week",
        "Yesterday",
        "Next month"
      ],
      "answer": "Yesterday"
    },
    {
      "q": "What does the person need to pay today?",
      "options": [
        "The electricity bill",
        "A car",
        "School books"
      ],
      "answer": "The electricity bill"
    }
  ],
  "speakingPrompt": "Mission: You are at a bank in Brazil and your card is not working. Explain the problem, ask about your balance and a fee, and ask for a new password. Do not read a script. Record yourself, listen, then record again fixing ONE thing, like a word, a verb, or your speed."
},
{
  "id": "a2-l12",
  "level": "A2",
  "number": 32,
  "title": "Renting a Car",
  "iconName": "Car",
  "objective": "Rent a car, ask about price, insurance and return time, and check the car before leaving.",
  "warmupQuestions": [
    "Have you ever rented a car?",
    "Do you prefer a small car or a big car?",
    "Where do you want to drive on vacation?",
    "What documents do you need to rent a car?"
  ],
  "vocabulary": [
    {
      "word": "rent",
      "phonetics": "/rent/",
      "meaning": "pay to use something for a time",
      "example": "We want to rent a car for three days."
    },
    {
      "word": "insurance",
      "phonetics": "/ɪnˈʃʊrəns/",
      "meaning": "protection if something bad happens",
      "example": "Does the price include insurance?"
    },
    {
      "word": "license",
      "phonetics": "/ˈlaɪsns/",
      "meaning": "official card that says you can drive",
      "example": "Here is my driver's license."
    },
    {
      "word": "fuel",
      "phonetics": "/ˈfjuːəl/",
      "meaning": "gasoline or ethanol for a car",
      "example": "The car needs fuel."
    },
    {
      "word": "return",
      "phonetics": "/rɪˈtɜːrn/",
      "meaning": "bring something back",
      "example": "Return the car on Monday."
    },
    {
      "word": "damage",
      "phonetics": "/ˈdæmɪdʒ/",
      "meaning": "harm or a broken part",
      "example": "There is small damage on the door."
    },
    {
      "word": "automatic",
      "phonetics": "/ˌɔːtəˈmætɪk/",
      "meaning": "a car that changes gears by itself",
      "example": "I prefer an automatic car."
    },
    {
      "word": "pick up",
      "phonetics": "/pɪk ʌp/",
      "meaning": "go and get something",
      "example": "We pick up the car at nine."
    }
  ],
  "expressions": [
    {
      "phrase": "I'd like to rent a car for three days.",
      "meaning": "I want a car for three days.",
      "example": "I'd like to rent a car for three days, please."
    },
    {
      "phrase": "Does that include insurance?",
      "meaning": "Is insurance in the price?",
      "example": "Does that include insurance and taxes?"
    },
    {
      "phrase": "When do I need to return it?",
      "meaning": "What is the last time to bring it back?",
      "example": "When do I need to return it on Sunday?"
    },
    {
      "phrase": "Can I pay at pick-up?",
      "meaning": "Can I pay when I get the car?",
      "example": "Can I pay at pick-up with my card?"
    },
    {
      "phrase": "There is a scratch here.",
      "meaning": "I see a small mark on the car.",
      "example": "Look, there is a scratch here on the door."
    }
  ],
  "listeningScript": "Hello, I have a reservation to rent a car for the weekend. My name is on the list, and here is my driver's license and credit card. I asked for a small automatic car because we are driving to the beach with my family. Does the price include insurance, taxes, and car washing? I do not want surprises later. Also, what about protection for tires and glass? The roads near the beach are not always good. We plan to pick up the car today at nine and return it on Monday at nine. Is that okay? Before we leave, can we walk around the car together and take photos? I see a small scratch on the back door, and I want you to write it down, please. After that, we can start our trip calmly and enjoy the weekend with no stress.",
  "listeningQuestions": [
    {
      "q": "Where is the family driving?",
      "options": [
        "To the beach",
        "To work",
        "To the airport"
      ],
      "answer": "To the beach"
    },
    {
      "q": "What kind of car did the person ask for?",
      "options": [
        "A big truck",
        "A small automatic car",
        "A motorcycle"
      ],
      "answer": "A small automatic car"
    },
    {
      "q": "Why take photos before leaving?",
      "options": [
        "For Instagram",
        "To show a scratch",
        "To sell the car"
      ],
      "answer": "To show a scratch"
    }
  ],
  "speakingPrompt": "Mission: Rent a car for a weekend trip. Ask about the total price, insurance, fuel, and return time, and point out one scratch. Do not read a script. Record yourself, listen, then record again fixing ONE thing, like a question form or a clear price."
},
{
  "id": "a2-l13",
  "level": "A2",
  "number": 33,
  "title": "The Internet Is Down",
  "iconName": "WifiOff",
  "objective": "Explain an internet problem, answer support questions, and ask for a technician or a discount.",
  "warmupQuestions": [
    "What do you do when the internet stops?",
    "Do you work or study online?",
    "How many people use Wi-Fi at your home?",
    "Is your internet fast or slow?"
  ],
  "vocabulary": [
    {
      "word": "down",
      "phonetics": "/daʊn/",
      "meaning": "not working",
      "example": "The internet is down again."
    },
    {
      "word": "router",
      "phonetics": "/ˈruːtər/",
      "meaning": "the box that gives Wi-Fi at home",
      "example": "Restart the router, please."
    },
    {
      "word": "connection",
      "phonetics": "/kəˈnekʃn/",
      "meaning": "the link to the internet",
      "example": "My connection is very slow."
    },
    {
      "word": "restart",
      "phonetics": "/ˌriːˈstɑːrt/",
      "meaning": "turn off and on again",
      "example": "I restarted the router twice."
    },
    {
      "word": "technician",
      "phonetics": "/tekˈnɪʃn/",
      "meaning": "a person who fixes technical problems",
      "example": "A technician will come tomorrow."
    },
    {
      "word": "signal",
      "phonetics": "/ˈsɪɡnəl/",
      "meaning": "the strength of Wi-Fi or phone service",
      "example": "The signal is weak in my bedroom."
    },
    {
      "word": "bill",
      "phonetics": "/bɪl/",
      "meaning": "paper or message asking for payment",
      "example": "My internet bill is due tomorrow."
    },
    {
      "word": "urgent",
      "phonetics": "/ˈɜːrdʒənt/",
      "meaning": "very important and needs help now",
      "example": "This is urgent because I work online."
    }
  ],
  "expressions": [
    {
      "phrase": "The internet is down.",
      "meaning": "The internet is not working.",
      "example": "Hello, the internet is down at my house."
    },
    {
      "phrase": "I already restarted the router.",
      "meaning": "I turned it off and on before calling.",
      "example": "I already restarted the router twice."
    },
    {
      "phrase": "There is a red light.",
      "meaning": "I see a red light on the box.",
      "example": "There is a red light on the router."
    },
    {
      "phrase": "When can a technician come?",
      "meaning": "What day and time can help arrive?",
      "example": "When can a technician come to my house?"
    },
    {
      "phrase": "Can I get a discount?",
      "meaning": "Can I pay less because of the problem?",
      "example": "We had no internet for two days. Can I get a discount?"
    }
  ],
  "listeningScript": "Hello, I am calling because the internet is down at my apartment. It stopped yesterday at seven in the evening, right in the middle of my online English class. I already restarted the router two times, and I checked all the cables. There is a red light on the box, and my phone says “no connection.” My neighbors in the building have the same problem, so I think it is not only my house. I work from home, and tomorrow I have an important meeting at nine. This is urgent for me. When can a technician come? Also, my bill is due this week. Can I get a discount for the days without internet? Please send me a protocol number before we finish this call. Thank you for checking the problem in my area and for your help today.",
  "listeningQuestions": [
    {
      "q": "When did the internet stop?",
      "options": [
        "Yesterday at seven",
        "This morning",
        "Last week"
      ],
      "answer": "Yesterday at seven"
    },
    {
      "q": "What color is the light on the router?",
      "options": [
        "Green",
        "Blue",
        "Red"
      ],
      "answer": "Red"
    },
    {
      "q": "What does the person ask for at the end?",
      "options": [
        "A new phone",
        "A protocol number",
        "A free computer"
      ],
      "answer": "A protocol number"
    }
  ],
  "speakingPrompt": "Mission: Call internet support. Explain when the problem started, what you already tried, why it is urgent, and ask for a technician and a discount. Do not read a script. Record yourself, listen, then record again fixing ONE thing, like past tense verbs or clear times."
},
{
  "id": "a2-l14",
  "level": "A2",
  "number": 34,
  "title": "A Job Interview (First Steps)",
  "iconName": "Briefcase",
  "objective": "Introduce yourself, talk about experience and skills, and ask simple questions in a first interview.",
  "warmupQuestions": [
    "What job do you want in the future?",
    "What are you good at?",
    "Do you like working with people?",
    "What time do you like to start work?"
  ],
  "vocabulary": [
    {
      "word": "experience",
      "phonetics": "/ɪkˈspɪriəns/",
      "meaning": "work or practice you have done",
      "example": "I have two years of experience."
    },
    {
      "word": "skill",
      "phonetics": "/skɪl/",
      "meaning": "something you can do well",
      "example": "Speaking English is a useful skill."
    },
    {
      "word": "team",
      "phonetics": "/tiːm/",
      "meaning": "people who work together",
      "example": "I like working in a team."
    },
    {
      "word": "schedule",
      "phonetics": "/ˈskedʒuːl/",
      "meaning": "times for work or activities",
      "example": "What is the work schedule?"
    },
    {
      "word": "salary",
      "phonetics": "/ˈsæləri/",
      "meaning": "money you get for your job",
      "example": "They pay the salary every month."
    },
    {
      "word": "responsible",
      "phonetics": "/rɪˈspɑːnsəbl/",
      "meaning": "careful and trusted to do work",
      "example": "I am responsible and organized."
    },
    {
      "word": "strength",
      "phonetics": "/streŋθ/",
      "meaning": "a good quality or skill",
      "example": "My strength is communication."
    },
    {
      "word": "available",
      "phonetics": "/əˈveɪləbl/",
      "meaning": "free to work or start",
      "example": "I am available next Monday."
    }
  ],
  "expressions": [
    {
      "phrase": "Thank you for this opportunity.",
      "meaning": "Thanks for the chance to talk.",
      "example": "Thank you for this opportunity to meet you."
    },
    {
      "phrase": "I have experience with customers.",
      "meaning": "I worked with customers before.",
      "example": "I have experience with customers and sales."
    },
    {
      "phrase": "I am good at working in a team.",
      "meaning": "I work well with other people.",
      "example": "I am good at working in a team."
    },
    {
      "phrase": "Could you tell me about the schedule?",
      "meaning": "Please explain the work times.",
      "example": "Could you tell me about the schedule?"
    },
    {
      "phrase": "I can start next week.",
      "meaning": "I am ready to begin next week.",
      "example": "If you choose me, I can start next week."
    }
  ],
  "listeningScript": "Good morning, and thank you for this opportunity. My name is Ana, and I live here in Mossoró. I worked in a clothing store for two years, so I have experience with customers, sales, and the cash register. I am responsible, organized, and I like working in a team. Now I am studying English because I want to help more customers and grow in my career. My strength is communication. I listen carefully and I stay calm when the store is busy. I am available to work in the morning or afternoon, and I can start next week. Could you tell me about the schedule and the training? Also, when will you decide about the job? I am very interested, and I would love to work here. Thank you again for your time, and I hope to hear from you soon.",
  "listeningQuestions": [
    {
      "q": "Where did Ana work before?",
      "options": [
        "In a clothing store",
        "In a hospital",
        "In a bank"
      ],
      "answer": "In a clothing store"
    },
    {
      "q": "What is Ana's strength?",
      "options": [
        "Cooking",
        "Communication",
        "Driving"
      ],
      "answer": "Communication"
    },
    {
      "q": "When can Ana start?",
      "options": [
        "Next week",
        "Next year",
        "Yesterday"
      ],
      "answer": "Next week"
    }
  ],
  "speakingPrompt": "Mission: You are in a first job interview. Introduce yourself, talk about experience and one strength, say when you can start, and ask about the schedule. Do not read a script. Record yourself, listen, then record again fixing ONE thing, like “I have” sentences or a polite question."
},
{
  "id": "a2-l15",
  "level": "A2",
  "number": 35,
  "title": "At the Gym",
  "iconName": "Dumbbell",
  "objective": "Ask about gym plans, classes and equipment, and talk about a simple exercise routine.",
  "warmupQuestions": [
    "Do you exercise every week?",
    "Do you prefer walking, running, or the gym?",
    "What time is good for exercise?",
    "Do you exercise alone or with a friend?"
  ],
  "vocabulary": [
    {
      "word": "membership",
      "phonetics": "/ˈmembərʃɪp/",
      "meaning": "being a member and paying to use a place",
      "example": "How much is the membership?"
    },
    {
      "word": "workout",
      "phonetics": "/ˈwɜːrkaʊt/",
      "meaning": "exercise time",
      "example": "My workout is forty minutes."
    },
    {
      "word": "treadmill",
      "phonetics": "/ˈtredmɪl/",
      "meaning": "a machine for walking or running inside",
      "example": "I walk on the treadmill."
    },
    {
      "word": "weights",
      "phonetics": "/weɪts/",
      "meaning": "heavy objects you lift for exercise",
      "example": "He lifts weights three times a week."
    },
    {
      "word": "stretch",
      "phonetics": "/stretʃ/",
      "meaning": "move your body slowly to get ready",
      "example": "Stretch before your workout."
    },
    {
      "word": "trainer",
      "phonetics": "/ˈtreɪnər/",
      "meaning": "a person who helps you exercise",
      "example": "The trainer made my plan."
    },
    {
      "word": "sore",
      "phonetics": "/sɔːr/",
      "meaning": "painful after exercise",
      "example": "My legs are sore today."
    },
    {
      "word": "goal",
      "phonetics": "/ɡoʊl/",
      "meaning": "something you want to achieve",
      "example": "My goal is to feel stronger."
    }
  ],
  "expressions": [
    {
      "phrase": "How much is the monthly plan?",
      "meaning": "What is the price every month?",
      "example": "How much is the monthly plan for students?"
    },
    {
      "phrase": "Can I try one class first?",
      "meaning": "Can I test a class before I join?",
      "example": "Can I try one class first this week?"
    },
    {
      "phrase": "Is this machine free?",
      "meaning": "Can I use this machine now?",
      "example": "Excuse me, is this machine free?"
    },
    {
      "phrase": "How many times a week?",
      "meaning": "How often each week?",
      "example": "How many times a week should I come?"
    },
    {
      "phrase": "I want to get stronger.",
      "meaning": "My goal is more strength.",
      "example": "I want to get stronger and sleep better."
    }
  ],
  "listeningScript": "Hi, I want information about the gym. I live near here, and I want to exercise before work. How much is the monthly plan, and is there a sign-up fee? I do not want a long contract right now. Can I try one class first? I like walking on the treadmill, but I also want to learn how to use weights safely. My goal is to get stronger, sleep better, and have more energy. I can come three times a week, on Monday, Wednesday, and Friday. What time is the gym busy? I prefer quiet times. Also, does a trainer help new students with a first workout plan? I am a beginner, so I need simple exercises and clear instructions, please. Thank you for the information, and I hope to start my new routine soon.",
  "listeningQuestions": [
    {
      "q": "How often can the person come?",
      "options": [
        "Once a month",
        "Three times a week",
        "Every day"
      ],
      "answer": "Three times a week"
    },
    {
      "q": "What is one goal?",
      "options": [
        "To get stronger",
        "To buy a car",
        "To learn to cook"
      ],
      "answer": "To get stronger"
    },
    {
      "q": "What does the person want before joining?",
      "options": [
        "A free year",
        "To try one class",
        "A new job"
      ],
      "answer": "To try one class"
    }
  ],
  "speakingPrompt": "Mission: Visit a gym and ask about the monthly plan, busy times, a trial class, and help from a trainer. Say your goal and routine. Do not read a script. Record yourself, listen, then record again fixing ONE thing, like “How much is...?” or days of the week."
},
{
  "id": "a2-l16",
  "level": "A2",
  "number": 36,
  "title": "Planning a Road Trip",
  "iconName": "Map",
  "objective": "Plan a road trip with friends: route, stops, costs, food, and what to bring.",
  "warmupQuestions": [
    "Do you like road trips?",
    "Where do you want to go by car in Brazil?",
    "Who do you travel with?",
    "What snacks do you take on a trip?"
  ],
  "vocabulary": [
    {
      "word": "route",
      "phonetics": "/ruːt/",
      "meaning": "the way you travel from place to place",
      "example": "This route is faster."
    },
    {
      "word": "stop",
      "phonetics": "/stɑːp/",
      "meaning": "a short break during a trip",
      "example": "Let's make a stop for coffee."
    },
    {
      "word": "gas station",
      "phonetics": "/ɡæs ˈsteɪʃn/",
      "meaning": "a place to buy fuel",
      "example": "There is a gas station ahead."
    },
    {
      "word": "snack",
      "phonetics": "/snæk/",
      "meaning": "small food between meals",
      "example": "Bring a snack for the road."
    },
    {
      "word": "share",
      "phonetics": "/ʃer/",
      "meaning": "divide something with others",
      "example": "We can share the cost."
    },
    {
      "word": "map",
      "phonetics": "/mæp/",
      "meaning": "a picture that shows roads and places",
      "example": "Check the map before we leave."
    },
    {
      "word": "traffic",
      "phonetics": "/ˈtræfɪk/",
      "meaning": "many cars on the road",
      "example": "Traffic is slow on Friday."
    },
    {
      "word": "playlist",
      "phonetics": "/ˈpleɪlɪst/",
      "meaning": "a list of songs",
      "example": "I made a playlist for the trip."
    }
  ],
  "expressions": [
    {
      "phrase": "Let's leave early to avoid traffic.",
      "meaning": "Start early so roads are not busy.",
      "example": "Let's leave early to avoid traffic on Saturday."
    },
    {
      "phrase": "We can share the cost.",
      "meaning": "We divide the money to pay.",
      "example": "We can share the cost of fuel and food."
    },
    {
      "phrase": "How long is the drive?",
      "meaning": "How many hours by car?",
      "example": "How long is the drive to the beach?"
    },
    {
      "phrase": "Let's stop for lunch here.",
      "meaning": "We will eat lunch at this place.",
      "example": "Let's stop for lunch here at noon."
    },
    {
      "phrase": "Don't forget the charger.",
      "meaning": "Remember to bring the charger.",
      "example": "Don't forget the charger and water."
    }
  ],
  "listeningScript": "Okay, let's plan our road trip for Saturday. We are driving from Mossoró to a small beach town, and the drive is about three hours. Let's leave early, at six in the morning, to avoid traffic and the hot sun. I checked the map, and this route is faster. We can stop at a gas station after one hour for coffee and the bathroom. I will bring water, fruit, and snacks, and you can bring a playlist with good music. We can share the cost of fuel, tolls, and lunch. For lunch, there is a simple restaurant near the beach with fish and rice. Don't forget sunscreen, a towel, and your phone charger. If we leave the beach at four, we arrive home before dinner. It will be a simple, happy day with good friends, good food, and beautiful views.",
  "listeningQuestions": [
    {
      "q": "How long is the drive?",
      "options": [
        "About one hour",
        "About three hours",
        "About eight hours"
      ],
      "answer": "About three hours"
    },
    {
      "q": "Why leave at six?",
      "options": [
        "To avoid traffic and hot sun",
        "To go to work",
        "To buy a car"
      ],
      "answer": "To avoid traffic and hot sun"
    },
    {
      "q": "What will they share?",
      "options": [
        "Clothes",
        "The cost of fuel, tolls, and lunch",
        "A house"
      ],
      "answer": "The cost of fuel, tolls, and lunch"
    }
  ],
  "speakingPrompt": "Mission: Plan a road trip with a friend. Say where and when you go, the route, one stop, food, music, and how you share costs. Do not read a script. Record yourself, listen, then record again fixing ONE thing, like future plans with “will” or “let's.”"
},
{
  "id": "a2-l17",
  "level": "A2",
  "number": 37,
  "title": "Returning a Product",
  "iconName": "RefreshCcw",
  "objective": "Return or exchange a product, explain the problem, and ask for a refund or a new item.",
  "warmupQuestions": [
    "Have you ever returned something to a store?",
    "Do you keep receipts?",
    "What product do you want to change?",
    "Do you prefer a refund or a new product?"
  ],
  "vocabulary": [
    {
      "word": "return",
      "phonetics": "/rɪˈtɜːrn/",
      "meaning": "bring a product back to the store",
      "example": "I want to return these shoes."
    },
    {
      "word": "exchange",
      "phonetics": "/ɪksˈtʃeɪndʒ/",
      "meaning": "change one product for another",
      "example": "Can I exchange this shirt?"
    },
    {
      "word": "refund",
      "phonetics": "/ˈriːfʌnd/",
      "meaning": "money back from the store",
      "example": "I would like a refund."
    },
    {
      "word": "receipt",
      "phonetics": "/rɪˈsiːt/",
      "meaning": "paper that proves you bought something",
      "example": "Here is my receipt."
    },
    {
      "word": "broken",
      "phonetics": "/ˈbroʊkən/",
      "meaning": "not working or damaged",
      "example": "The screen is broken."
    },
    {
      "word": "size",
      "phonetics": "/saɪz/",
      "meaning": "how big or small something is",
      "example": "This size is too small."
    },
    {
      "word": "warranty",
      "phonetics": "/ˈwɔːrənti/",
      "meaning": "a promise to fix or change a product",
      "example": "The phone has a one-year warranty."
    },
    {
      "word": "defect",
      "phonetics": "/ˈdiːfekt/",
      "meaning": "a problem in how a product was made",
      "example": "This is a defect, not my fault."
    }
  ],
  "expressions": [
    {
      "phrase": "I'd like to return this.",
      "meaning": "I want to bring this product back.",
      "example": "Hello, I'd like to return this blender."
    },
    {
      "phrase": "It stopped working yesterday.",
      "meaning": "It worked before, but now it does not.",
      "example": "It stopped working yesterday morning."
    },
    {
      "phrase": "Do you have a bigger size?",
      "meaning": "Is there a larger one?",
      "example": "Do you have a bigger size in blue?"
    },
    {
      "phrase": "Can I get a refund?",
      "meaning": "Can I have my money back?",
      "example": "Can I get a refund to my card?"
    },
    {
      "phrase": "Here is my receipt.",
      "meaning": "This paper shows my purchase.",
      "example": "Here is my receipt from last week."
    }
  ],
  "listeningScript": "Good afternoon. I'd like to return this blender, please. I bought it here last Saturday, and here is my receipt. It worked well on Sunday when I made juice, but yesterday it stopped working. I checked the plug and tried another outlet in my kitchen, but nothing happened. There is no light and no sound. I think it has a defect. The box says it has a one-year warranty. I do not want to wait many weeks for a repair because I use it every morning. Can I exchange it for a new one today? If you do not have the same model, I would like a refund to my credit card. Please tell me what documents you need from me. Thank you for your help, because I really need this blender for my breakfast.",
  "listeningQuestions": [
    {
      "q": "What product is the person returning?",
      "options": [
        "A blender",
        "Shoes",
        "A phone"
      ],
      "answer": "A blender"
    },
    {
      "q": "When did the person buy it?",
      "options": [
        "Last Saturday",
        "Yesterday",
        "Last year"
      ],
      "answer": "Last Saturday"
    },
    {
      "q": "What does the person want first?",
      "options": [
        "A repair in many weeks",
        "An exchange for a new one",
        "A bigger size"
      ],
      "answer": "An exchange for a new one"
    }
  ],
  "speakingPrompt": "Mission: Return a broken product to a store. Explain when you bought it, what happened, show your receipt, and ask for an exchange or refund. Do not read a script. Record yourself, listen, then record again fixing ONE thing, like past tense or polite requests."
},
{
  "id": "a2-l18",
  "level": "A2",
  "number": 38,
  "title": "At the Dentist",
  "iconName": "Stethoscope",
  "objective": "Describe tooth pain, make an appointment, and understand simple dentist instructions.",
  "warmupQuestions": [
    "Do you go to the dentist every year?",
    "Are you afraid of the dentist?",
    "Do you brush your teeth twice a day?",
    "Have you ever had a toothache?"
  ],
  "vocabulary": [
    {
      "word": "toothache",
      "phonetics": "/ˈtuːθeɪk/",
      "meaning": "pain in a tooth",
      "example": "I have a bad toothache."
    },
    {
      "word": "appointment",
      "phonetics": "/əˈpɔɪntmənt/",
      "meaning": "a planned time to see someone",
      "example": "I need an appointment today."
    },
    {
      "word": "cavity",
      "phonetics": "/ˈkævəti/",
      "meaning": "a small hole in a tooth",
      "example": "You have a small cavity."
    },
    {
      "word": "brush",
      "phonetics": "/brʌʃ/",
      "meaning": "clean your teeth with a toothbrush",
      "example": "Brush your teeth after meals."
    },
    {
      "word": "floss",
      "phonetics": "/flɔːs/",
      "meaning": "clean between teeth with special string",
      "example": "Floss every night."
    },
    {
      "word": "sensitive",
      "phonetics": "/ˈsensətɪv/",
      "meaning": "hurts easily with hot or cold",
      "example": "My tooth is sensitive to cold water."
    },
    {
      "word": "pain",
      "phonetics": "/peɪn/",
      "meaning": "a hurt feeling in your body",
      "example": "The pain is on the left side."
    },
    {
      "word": "checkup",
      "phonetics": "/ˈtʃekʌp/",
      "meaning": "a regular visit to check health",
      "example": "I need a checkup every six months."
    }
  ],
  "expressions": [
    {
      "phrase": "I have a toothache.",
      "meaning": "My tooth hurts.",
      "example": "Hello, I have a toothache since yesterday."
    },
    {
      "phrase": "It hurts when I drink cold water.",
      "meaning": "Cold water makes the pain worse.",
      "example": "It hurts when I drink cold water."
    },
    {
      "phrase": "Can I make an appointment?",
      "meaning": "Can I plan a visit time?",
      "example": "Can I make an appointment for tomorrow?"
    },
    {
      "phrase": "Open your mouth, please.",
      "meaning": "The dentist asks you to open wide.",
      "example": "Open your mouth, please, and relax."
    },
    {
      "phrase": "How often should I come back?",
      "meaning": "When is my next visit?",
      "example": "How often should I come back for a checkup?"
    }
  ],
  "listeningScript": "Hello, I need an appointment with the dentist, please. I have a toothache since yesterday, and the pain is getting worse. It is on the left side, at the back. It hurts when I drink cold water and when I eat something sweet. Last night, I woke up two times because of the pain. I brush my teeth twice a day, but I do not floss every day. I know I need to change that. Do you have a time today in the afternoon? I work in the morning, but I can leave at two. Also, does my health plan cover this visit, or do I need to pay? Please tell me what documents to bring and how early I should arrive. Thank you very much, and please call me if the time changes for any reason.",
  "listeningQuestions": [
    {
      "q": "Where is the pain?",
      "options": [
        "On the left side, at the back",
        "In the ear",
        "In the hand"
      ],
      "answer": "On the left side, at the back"
    },
    {
      "q": "What makes it hurt?",
      "options": [
        "Cold water and sweet food",
        "Walking",
        "Reading"
      ],
      "answer": "Cold water and sweet food"
    },
    {
      "q": "What time can the person leave work?",
      "options": [
        "At nine",
        "At two",
        "At six"
      ],
      "answer": "At two"
    }
  ],
  "speakingPrompt": "Mission: Call a dentist. Describe your tooth pain, say when it started and what makes it worse, and ask for an appointment and price or health plan information. Do not read a script. Record yourself, listen, then record again fixing ONE thing, like “since yesterday” or pain words."
},
{
  "id": "a2-l19",
  "level": "A2",
  "number": 39,
  "title": "Moving to a New City",
  "iconName": "Building2",
  "objective": "Talk about moving, ask about a neighborhood, rent, transport, and making new friends.",
  "warmupQuestions": [
    "Have you ever moved to a new city?",
    "What is important in a neighborhood?",
    "Do you prefer a house or an apartment?",
    "How do you make new friends?"
  ],
  "vocabulary": [
    {
      "word": "move",
      "phonetics": "/muːv/",
      "meaning": "go to live in a new place",
      "example": "We move next month."
    },
    {
      "word": "neighborhood",
      "phonetics": "/ˈneɪbərhʊd/",
      "meaning": "the area around your home",
      "example": "This neighborhood is quiet."
    },
    {
      "word": "rent",
      "phonetics": "/rent/",
      "meaning": "money you pay every month for a home",
      "example": "The rent is fifteen hundred reais."
    },
    {
      "word": "furnished",
      "phonetics": "/ˈfɜːrnɪʃt/",
      "meaning": "with furniture inside",
      "example": "The apartment is furnished."
    },
    {
      "word": "nearby",
      "phonetics": "/ˌnɪrˈbaɪ/",
      "meaning": "close to a place",
      "example": "There is a market nearby."
    },
    {
      "word": "landlord",
      "phonetics": "/ˈlændlɔːrd/",
      "meaning": "the owner of a rented home",
      "example": "The landlord lives in the same building."
    },
    {
      "word": "contract",
      "phonetics": "/ˈkɑːntrækt/",
      "meaning": "a written agreement",
      "example": "Read the contract carefully."
    },
    {
      "word": "lonely",
      "phonetics": "/ˈloʊnli/",
      "meaning": "sad because you are alone",
      "example": "I felt lonely in the first weeks."
    }
  ],
  "expressions": [
    {
      "phrase": "I'm moving for work.",
      "meaning": "My job is the reason for the move.",
      "example": "I'm moving for work next month."
    },
    {
      "phrase": "Is the neighborhood safe?",
      "meaning": "Is the area good and not dangerous?",
      "example": "Is the neighborhood safe at night?"
    },
    {
      "phrase": "What is included in the rent?",
      "meaning": "What do I get for the monthly price?",
      "example": "What is included in the rent: water or internet?"
    },
    {
      "phrase": "How far is it from the center?",
      "meaning": "What is the distance to downtown?",
      "example": "How far is it from the center by bus?"
    },
    {
      "phrase": "I want to meet new people.",
      "meaning": "I want to make friends.",
      "example": "I want to meet new people in my building."
    }
  ],
  "listeningScript": "Next month, I am moving to a new city for work. I am excited, but also a little nervous. I found a small furnished apartment near my new office. The rent is a little high, but water and internet are included. The landlord seems friendly, and the contract is for twelve months. The neighborhood looks quiet, with a market, a pharmacy, and a bus stop nearby. How far is it from the center? About twenty minutes by bus, the landlord said. I do not know many people there yet, and I do not want to feel lonely. I plan to join a gym, take an English class, and talk to neighbors in the building. I hope this move is a good new start for me. Thank you to my family for helping me pack and for believing in this change.",
  "listeningQuestions": [
    {
      "q": "Why is the person moving?",
      "options": [
        "For work",
        "For vacation",
        "For school only"
      ],
      "answer": "For work"
    },
    {
      "q": "What is included in the rent?",
      "options": [
        "Food and a car",
        "Water and internet",
        "A gym and cinema"
      ],
      "answer": "Water and internet"
    },
    {
      "q": "How will the person meet people?",
      "options": [
        "Stay home alone",
        "Join a gym and take a class",
        "Sleep all day"
      ],
      "answer": "Join a gym and take a class"
    }
  ],
  "speakingPrompt": "Mission: Tell a friend you are moving to a new city. Explain why, describe the apartment and neighborhood, talk about rent and transport, and say how you will meet people. Do not read a script. Record yourself, listen, then record again fixing ONE thing, like “near/far” or future plans."
},
{
  "id": "a2-l20",
  "level": "A2",
  "number": 40,
  "title": "A Surprise for Mom",
  "iconName": "Gift",
  "objective": "Plan a surprise for your mom: gift, food, family help, budget, and a kind message.",
  "warmupQuestions": [
    "When is your mom's birthday?",
    "What gift does your mom like?",
    "Do you cook for your family?",
    "Do you like surprises?"
  ],
  "vocabulary": [
    {
      "word": "surprise",
      "phonetics": "/sərˈpraɪz/",
      "meaning": "something unexpected and happy",
      "example": "We planned a surprise for Mom."
    },
    {
      "word": "gift",
      "phonetics": "/ɡɪft/",
      "meaning": "something you give to someone",
      "example": "This gift is for you."
    },
    {
      "word": "flowers",
      "phonetics": "/ˈflaʊərz/",
      "meaning": "beautiful plants people give as gifts",
      "example": "She loves yellow flowers."
    },
    {
      "word": "cake",
      "phonetics": "/keɪk/",
      "meaning": "sweet food for celebrations",
      "example": "We ordered a chocolate cake."
    },
    {
      "word": "decorate",
      "phonetics": "/ˈdekəreɪt/",
      "meaning": "make a place look beautiful",
      "example": "Let's decorate the living room."
    },
    {
      "word": "budget",
      "phonetics": "/ˈbʌdʒɪt/",
      "meaning": "money you plan to spend",
      "example": "Our budget is three hundred reais."
    },
    {
      "word": "secret",
      "phonetics": "/ˈsiːkrət/",
      "meaning": "something others must not know",
      "example": "Keep it a secret, please."
    },
    {
      "word": "hug",
      "phonetics": "/hʌɡ/",
      "meaning": "put your arms around someone with love",
      "example": "Give Mom a big hug."
    }
  ],
  "expressions": [
    {
      "phrase": "Let's keep it a secret.",
      "meaning": "Do not tell her yet.",
      "example": "Let's keep it a secret until Sunday."
    },
    {
      "phrase": "She is going to love it.",
      "meaning": "She will be very happy.",
      "example": "She is going to love it, I know."
    },
    {
      "phrase": "Can you help me decorate?",
      "meaning": "Please help make the room beautiful.",
      "example": "Can you help me decorate on Saturday?"
    },
    {
      "phrase": "We can share the cost.",
      "meaning": "We divide the money to pay.",
      "example": "We can share the cost of the cake."
    },
    {
      "phrase": "Thank you for everything, Mom.",
      "meaning": "A kind message of gratitude.",
      "example": "Thank you for everything, Mom. We love you."
    }
  ],
  "listeningScript": "This Sunday is my mom's birthday, and we are planning a small surprise at home. Please keep it a secret. My sister is ordering a chocolate cake from the bakery near our house, and I am buying yellow flowers because Mom loves them. Our budget is three hundred reais, and we can share the cost. On Saturday afternoon, we will decorate the living room with balloons and photos of the family. My dad will take Mom for a walk in the park, so she does not see anything. When she opens the door, we will sing, give her a big hug, and give her a card. In the card, we wrote, “Thank you for everything, Mom.” She is going to love it. It is a simple plan, but it comes from our hearts and from our love.",
  "listeningQuestions": [
    {
      "q": "When is Mom's birthday?",
      "options": [
        "This Sunday",
        "Next month",
        "Yesterday"
      ],
      "answer": "This Sunday"
    },
    {
      "q": "What flowers is the person buying?",
      "options": [
        "Red roses",
        "Yellow flowers",
        "White flowers"
      ],
      "answer": "Yellow flowers"
    },
    {
      "q": "What will Dad do?",
      "options": [
        "Cook the cake",
        "Take Mom for a walk",
        "Decorate alone"
      ],
      "answer": "Take Mom for a walk"
    }
  ],
  "speakingPrompt": "Mission: Plan a surprise for your mom with a family member. Say the date, gift, cake, decorations, budget, and your secret plan, then say a kind message for her. Do not read a script. Record yourself, listen, then record again fixing ONE thing, like “will” plans or warm, clear pronunciation."
},
{ id: "b1-l1", level: "B1", number: 41, title: "Talking About Life Experiences", iconName: "Plane", objective: "Talk about past experiences and personal growth, discuss challenges and important life lessons, and explain what an experience taught you.",
    warmupQuestions: ["What is one interesting experience you have had?", "Have you ever traveled alone?", "Have you ever tried something new that was difficult?", "Do you think experiences are more important than things? Why?"],
    vocabulary: [
      { word: "Life experience", phonetics: "/laɪf ɪkˈspɪriəns/", meaning: "An important event or situation in your life", example: "Traveling alone was an important life experience for me." },
      { word: "Independent", phonetics: "/ˌɪndɪˈpendənt/", meaning: "Able to do things by yourself", example: "After the trip, I felt more independent." },
      { word: "Confident", phonetics: "/ˈkɑːnfɪdənt/", meaning: "Sure about yourself and your abilities", example: "In the end, I felt more confident in myself." },
      { word: "Challenge", phonetics: "/ˈtʃælɪndʒ/", meaning: "A difficult situation that tests you", example: "Facing a new situation can be a big challenge." },
      { word: "Nervous", phonetics: "/ˈnɜːrvəs/", meaning: "Worried or anxious about something", example: "I felt nervous before traveling alone." },
      { word: "Mature", phonetics: "/məˈtʃʊr/", meaning: "More adult and responsible in behavior", example: "The experience helped me become more mature." },
      { word: "Public transportation", phonetics: "/ˈpʌblɪk ˌtrænspɔːrˈteɪʃn/", meaning: "Buses, trains and other transport for everyone", example: "I needed to use public transportation during the trip." },
      { word: "Solve problems", phonetics: "/sɑːlv ˈprɑːbləmz/", meaning: "Find answers to difficult situations", example: "I learned to solve small problems during the trip." }
    ],
    expressions: [
      { phrase: "One experience that changed me was...", meaning: "Introduce an experience with a strong effect on you", example: "One experience that changed me was my first trip alone." },
      { phrase: "At first, I felt nervous because...", meaning: "Explain how you felt at the beginning and why", example: "At first, I felt nervous because I had to organize everything by myself." },
      { phrase: "It wasn't perfect, but...", meaning: "Admit a problem before giving the positive result", example: "It wasn't perfect, but I learned how to stay calm." },
      { phrase: "It helped me become more...", meaning: "Say how an experience changed you", example: "It helped me become more independent and confident." },
      { phrase: "In my opinion, every experience teaches us something.", meaning: "Give your opinion about the value of experiences", example: "In my opinion, every experience teaches us something, even when it is difficult." }
    ],
    listeningScript: "Hello. Today I want to talk about life experiences. Life experiences are important because they help us learn, grow, and understand ourselves better. One experience that changed me was my first trip alone. At first, I felt nervous because I had to organize everything by myself. I needed to buy tickets, find the hotel, use public transportation, and solve small problems during the trip. It wasn't perfect; I got lost once, and I missed a bus. But I learned how to stay calm and find solutions instead of panicking. After that trip, I felt more independent and confident. I think life experiences don't have to be big or dramatic. Sometimes, a simple situation can teach us something important. Trying a new activity, meeting new people, or facing a challenge can help us become more mature. In my opinion, every experience teaches us something, even when it is difficult, and that is why we should not be afraid of new challenges.",
    listeningQuestions: [
      { q: "What experience changed the speaker?", options: ["A first trip alone", "A new job", "Moving house"], answer: "A first trip alone" },
      { q: "Which problem happened during the trip?", options: ["The speaker got sick", "The speaker missed a bus", "The hotel was closed"], answer: "The speaker missed a bus" },
      { q: "According to the speaker, facing challenges can help us become...", options: ["Richer", "More mature", "More popular"], answer: "More mature" }
    ],
    speakingPrompt: "Your mission: tell a friend about an experience that changed you. Say what happened, where it happened, how you felt, what you learned, and how it changed you. Example: 'One experience that changed me was my first trip alone. At first, I felt nervous, but it helped me become more independent.'" },
  { id: "b1-l2", level: "B1", number: 42, title: "Giving Opinions and Explaining Reasons", iconName: "BookOpen", objective: "Give opinions clearly, explain your reasons with because and one reason is, and support your ideas with examples.",
    warmupQuestions: ["When do people give opinions in everyday life?", "Why is it useful to explain your opinion?", "What topics do you usually have strong opinions about?", "Why do examples help communication?"],
    vocabulary: [
      { word: "Opinion", phonetics: "/əˈpɪnjən/", meaning: "What you think about something", example: "Everyone has an opinion about something." },
      { word: "Reason", phonetics: "/ˈriːzn/", meaning: "Why you think or do something", example: "We often give a reason to explain why we think that way." },
      { word: "Practical", phonetics: "/ˈpræktɪkl/", meaning: "Useful and easy in real life", example: "Online classes can be practical because they save time." },
      { word: "Point of view", phonetics: "/pɔɪnt əv vjuː/", meaning: "Your way of seeing a situation", example: "From my point of view, clear answers are better." },
      { word: "Example", phonetics: "/ɪɡˈzæmpl/", meaning: "A specific case that explains an idea", example: "A good example helps make an idea easier to understand." },
      { word: "Communicate", phonetics: "/kəˈmjuːnɪkeɪt/", meaning: "Share ideas and information with others", example: "English helps people communicate with others." },
      { word: "Clearly", phonetics: "/ˈklɪrli/", meaning: "In a way that is easy to understand", example: "We should express our ideas clearly." },
      { word: "Save time", phonetics: "/seɪv taɪm/", meaning: "Use less time to do something", example: "I like online classes because they are practical and save time." }
    ],
    expressions: [
      { phrase: "In my opinion,...", meaning: "Introduce your opinion", example: "In my opinion, English is important." },
      { phrase: "I think that...", meaning: "Say what you believe", example: "I think that examples help communication." },
      { phrase: "From my point of view,...", meaning: "Give your personal perspective", example: "From my point of view, reasons are essential." },
      { phrase: "One reason is that...", meaning: "Introduce an explanation for your opinion", example: "One reason is that it saves time." },
      { phrase: "For example,...", meaning: "Introduce a specific case to support your idea", example: "For example, learning English can help people travel and work." }
    ],
    listeningScript: "Hi. Today I want to talk about giving opinions and explaining reasons. When we speak English, it is useful to express our opinion clearly. But it is also important to explain why we think that way. For example, instead of saying only 'I like online classes,' we can say, 'I like online classes because they are practical and save time.' This makes the answer more complete and much easier to understand. There are many expressions we can use to give opinions. We can say, 'In my opinion,' 'I think that,' 'I believe that,' or 'From my point of view.' After that, we can explain our reason with words like 'because,' 'for example,' or 'one reason is.' For example, in my opinion, learning English is important because it can help people travel, work, and communicate with others. Good communication is not only about saying what you think; it is also about helping other people understand your ideas. That is why reasons and examples are so useful in every conversation.",
    listeningQuestions: [
      { q: "When we speak English, what is useful to do?", options: ["Express our opinion clearly", "Speak very fast", "Avoid explanations"], answer: "Express our opinion clearly" },
      { q: "Which answer is more complete?", options: ["I like online classes.", "I like online classes because they are practical and save time.", "Online classes every day."], answer: "I like online classes because they are practical and save time." },
      { q: "According to the audio, learning English is important because it can help people...", options: ["Cook and clean", "Travel, work, and communicate", "Sleep more"], answer: "Travel, work, and communicate" }
    ],
    speakingPrompt: "Your mission: convince a friend about learning English or online classes. Give your opinion, one or two reasons, and one example, then finish with a closing sentence. Example: 'In my opinion, online classes are practical. One reason is that they save time. For example, you don't need to travel to study.'" },
  { id: "b1-l3", level: "B1", number: 43, title: "Work, Jobs and Responsibilities", iconName: "Briefcase", objective: "Talk about jobs and their responsibilities, describe the qualities of a good professional, and explain why a good job is not only about money.",
    warmupQuestions: ["What job would you like to have? Why?", "What responsibilities does a teacher have?", "What makes a good professional?", "Is money the most important part of a job? Why or why not?"],
    vocabulary: [
      { word: "Responsibility", phonetics: "/rɪˌspɑːnsəˈbɪləti/", meaning: "Something you must do as part of your job", example: "Every job has different responsibilities." },
      { word: "Customer", phonetics: "/ˈkʌstəmər/", meaning: "A person who buys products or services", example: "Some people work with customers every day." },
      { word: "Patient", phonetics: "/ˈpeɪʃnt/", meaning: "A person who receives medical care", example: "A doctor needs to talk to patients." },
      { word: "Treatment", phonetics: "/ˈtriːtmənt/", meaning: "Medical care to help a sick person", example: "A doctor may suggest treatment." },
      { word: "Receptionist", phonetics: "/rɪˈsepʃənɪst/", meaning: "A person who answers calls and helps visitors", example: "A receptionist answers calls and helps visitors." },
      { word: "Deadline", phonetics: "/ˈdedlaɪn/", meaning: "The last time to finish something", example: "A deadline can make work stressful." },
      { word: "Stressful", phonetics: "/ˈstresfl/", meaning: "Making you feel worried or under pressure", example: "Work can be stressful sometimes." },
      { word: "Respectful", phonetics: "/rɪˈspektfl/", meaning: "Polite and kind to other people", example: "Being polite and respectful is important at work." }
    ],
    expressions: [
      { phrase: "At work, I need to...", meaning: "Describe your responsibilities at work", example: "At work, I need to answer calls and organize information." },
      { phrase: "A teacher needs to...", meaning: "Describe what a professional must do", example: "A teacher needs to prepare lessons and help students improve." },
      { phrase: "In my opinion, a good professional is...", meaning: "Give your opinion about professional qualities", example: "In my opinion, a good professional is responsible, organized, and respectful." },
      { phrase: "A good job is...", meaning: "Describe what makes a job good", example: "A good job is useful and meaningful." },
      { phrase: "A good job is not only about money.", meaning: "Say work has value beyond salary", example: "A good job is not only about money; it is also about learning and growing." }
    ],
    listeningScript: "Hello. Today I want to talk about work, jobs, and responsibilities. Every job has different responsibilities. Some people work with customers, some people work with technology, and others work in schools, hospitals, or offices. For example, a teacher needs to prepare lessons, explain content, and help students improve. A doctor needs to talk to patients, understand their problems, and suggest treatment. A receptionist needs to answer calls, organize information, and help people when they arrive. Responsibilities are important because they show what a person needs to do at work. In my opinion, a good professional is not only someone who has technical knowledge. A good professional is also responsible, organized, and respectful. Of course, work can be stressful sometimes. People may have deadlines, difficult tasks, or too many things to do. But when people understand their responsibilities and communicate well, the work environment becomes better. A good job is not only about money; it is also about learning, growing, and feeling useful every day.",
    listeningQuestions: [
      { q: "Which job needs to prepare lessons and help students improve?", options: ["Teacher", "Doctor", "Receptionist"], answer: "Teacher" },
      { q: "What does a doctor need to do?", options: ["Sell products", "Talk to patients and suggest treatment", "Repair computers"], answer: "Talk to patients and suggest treatment" },
      { q: "What can make work stressful?", options: ["Deadlines and difficult tasks", "Vacations and free time", "Online games"], answer: "Deadlines and difficult tasks" }
    ],
    speakingPrompt: "Your mission: present a job you admire to a partner. Say what the job is, its responsibilities, the important qualities for it, and why it is useful. Example: 'A teacher needs to prepare lessons and help students. In my opinion, a good teacher is organized and respectful.'" },
  { id: "b1-l4", level: "B1", number: 44, title: "Technology in Everyday Life", iconName: "Star", objective: "Talk about how technology helps in everyday life, describe problems like losing focus, and explain how to use technology in a balanced way.",
    warmupQuestions: ["How often do you use technology every day?", "What apps do you use the most?", "How does technology help you study or work?", "Do you think people spend too much time online? Why?"],
    vocabulary: [
      { word: "Everyday life", phonetics: "/ˈevrideɪ laɪf/", meaning: "Your normal daily activities", example: "Technology is part of almost everything we do in everyday life." },
      { word: "App", phonetics: "/æp/", meaning: "A program on a phone or computer", example: "Many people use apps on their phones for different tasks." },
      { word: "Message", phonetics: "/ˈmesɪdʒ/", meaning: "A short text you send to someone", example: "We can send messages in seconds." },
      { word: "Focus", phonetics: "/ˈfoʊkəs/", meaning: "Give your attention to one thing", example: "Too much phone use can make it hard to focus." },
      { word: "Social media", phonetics: "/ˈsoʊʃl ˈmiːdiə/", meaning: "Websites and apps for sharing and connecting", example: "Some people check social media many times a day." },
      { word: "Compare", phonetics: "/kəmˈper/", meaning: "Look at similarities and differences", example: "People sometimes compare their lives to what they see online." },
      { word: "Balanced", phonetics: "/ˈbælənst/", meaning: "Healthy and not too much of one thing", example: "It is important to use technology in a healthy and balanced way." },
      { word: "Attention", phonetics: "/əˈtenʃn/", meaning: "The interest and focus you give something", example: "Technology becomes a problem when it controls our time and attention." }
    ],
    expressions: [
      { phrase: "I use technology to...", meaning: "Say the purpose of your technology use", example: "I use technology to study, work, and communicate." },
      { phrase: "It helps me...", meaning: "Explain a benefit of technology", example: "It helps me save time and find information quickly." },
      { phrase: "One problem is...", meaning: "Introduce a negative side", example: "One problem is spending too much time online." },
      { phrase: "In my opinion, technology is useful when we control it.", meaning: "Give a balanced opinion about technology", example: "In my opinion, technology is useful when we control it, not when it controls us." },
      { phrase: "We need to use it in a healthier and more balanced way.", meaning: "Suggest a better relationship with technology", example: "We don't need to stop using technology; we need to use it in a healthier and more balanced way." }
    ],
    listeningScript: "Hi. Today I want to talk about technology in everyday life. Technology is part of almost everything we do. We use phones, computers, apps, and the internet every day. We use technology to study, work, talk to friends, watch videos, listen to music, and buy things online. In many ways, technology makes life easier. For example, we can have online meetings, send messages quickly, and find information in seconds. However, technology can also create problems. Many people spend too much time on their phones. They check social media all the time and find it hard to focus. Another problem is that people sometimes compare their lives to what they see online. This can make them feel stressed or unhappy. In my opinion, technology is useful when we control it. But it becomes a problem when it controls our time and attention. We don't need to stop using technology; we just need to use it in a healthier and more balanced way every day.",
    listeningQuestions: [
      { q: "One example of technology helping us is...", options: ["Cooking dinner", "Sending messages quickly", "Cleaning the house"], answer: "Sending messages quickly" },
      { q: "People sometimes compare...", options: ["Their phones to their computers", "Their lives to what they see online", "Their jobs to school subjects"], answer: "Their lives to what they see online" },
      { q: "In the speaker's opinion, technology is useful when...", options: ["It is expensive", "It replaces all activities", "We control it"], answer: "We control it" }
    ],
    speakingPrompt: "Your mission: explain your technology habits to a friend and suggest one improvement. Say what you use, why you use it, one problem, and how to use it better. Example: 'I use my phone to talk to friends. One problem is losing focus, so I try to take breaks.'" },
  { id: "b1-l5", level: "B1", number: 45, title: "Healthy Habits and Lifestyle", iconName: "Heart", objective: "Talk about healthy habits and lifestyle, explain why small realistic choices matter, and describe rest and mental health.",
    warmupQuestions: ["What healthy habit do you already have?", "What habits would you like to improve?", "What do you do to relax or rest?", "Do you think small habits can create big changes? Why?"],
    vocabulary: [
      { word: "Healthy habit", phonetics: "/ˈhelθi ˈhæbɪt/", meaning: "Something good you do regularly for your health", example: "A healthy habit is walking every day." },
      { word: "Lifestyle", phonetics: "/ˈlaɪfstaɪl/", meaning: "The way you live your life", example: "Better daily choices can improve your lifestyle." },
      { word: "Regularly", phonetics: "/ˈreɡjələrli/", meaning: "Often, as part of a routine", example: "A healthy lifestyle is about small choices that we make regularly." },
      { word: "Balanced meal", phonetics: "/ˈbælənst miːl/", meaning: "Food with different healthy parts", example: "Eating balanced meals helps people stay healthy." },
      { word: "Realistic", phonetics: "/ˌriːəˈlɪstɪk/", meaning: "Possible to do in real life", example: "It is better to make small changes that feel realistic." },
      { word: "Fast food", phonetics: "/fæst fuːd/", meaning: "Quick food like burgers and fries", example: "Some people try to reduce fast food during the week." },
      { word: "Mental health", phonetics: "/ˈmentl helθ/", meaning: "The health of your mind and emotions", example: "Mental health is also important for a healthy lifestyle." },
      { word: "Over time", phonetics: "/ˈoʊvər taɪm/", meaning: "Slowly, as time passes", example: "Small habits can create big changes over time." }
    ],
    expressions: [
      { phrase: "I try to...", meaning: "Say a healthy action you attempt regularly", example: "I try to drink more water and sleep earlier." },
      { phrase: "A healthy habit is...", meaning: "Give an example of a good habit", example: "A healthy habit is eating more fruit." },
      { phrase: "In my opinion, balance matters more than perfection.", meaning: "Say a healthy life does not need to be perfect", example: "In my opinion, balance matters more than perfection." },
      { phrase: "It helps me...", meaning: "Explain the benefit of a habit", example: "It helps me feel better and have more energy." },
      { phrase: "Small habits, when repeated, can create big changes over time.", meaning: "Explain the power of small repeated actions", example: "Small habits, when repeated, can create big changes over time." }
    ],
    listeningScript: "Hello. Today I want to talk about healthy habits and lifestyle. A healthy lifestyle is not only about going to the gym or eating salad every day; it is about small choices that we make regularly. For example, drinking water, sleeping well, moving your body, and eating balanced meals can make a big difference. Many people think they need to change everything at once, but this is not always realistic. It's better to start with small habits. You can walk for twenty minutes, eat more fruit, sleep a little earlier, or reduce fast food during the week. Mental health is also important. Sometimes, people are too busy and forget to rest. Taking breaks, talking to friends, and doing things you enjoy can help you feel better. In my opinion, a healthy lifestyle should be possible and realistic. You don't need to be perfect; you just need to make better choices more often. Small habits, when repeated, can create big changes over time.",
    listeningQuestions: [
      { q: "According to the speaker, a healthy lifestyle is about...", options: ["Small choices we make regularly", "Going to the gym every day", "Changing everything at once"], answer: "Small choices we make regularly" },
      { q: "Which habit is mentioned as a good way to start?", options: ["Studying more", "Walking for 20 minutes", "Watching less TV"], answer: "Walking for 20 minutes" },
      { q: "In the speaker's opinion, a healthy lifestyle should be...", options: ["Expensive and perfect", "Possible and realistic", "Only for athletes"], answer: "Possible and realistic" }
    ],
    speakingPrompt: "Your mission: build a realistic healthy plan for a busy friend. Include one habit they already have, one habit to improve, why it matters, and one realistic change for this week. Example: 'I try to walk for twenty minutes. It helps me have more energy.'" },
  { id: "b1-l6", level: "B1", number: 46, title: "Travel Problems and Solutions", iconName: "MapPin", objective: "Talk about common travel problems, explain solutions for delays, lost luggage and getting lost, and say how to prepare before a trip.",
    warmupQuestions: ["What travel problems have you had before?", "What can people do if they get lost?", "Why is it useful to know some local language when traveling?", "What should people prepare before a trip?"],
    vocabulary: [
      { word: "Flight delayed", phonetics: "/flaɪt dɪˈleɪd/", meaning: "A plane leaving later than planned", example: "Your flight can be delayed when it leaves late." },
      { word: "Luggage", phonetics: "/ˈlʌɡɪdʒ/", meaning: "Bags you take when you travel", example: "Your luggage can be lost at the airport." },
      { word: "Lost", phonetics: "/lɔːst/", meaning: "Not knowing where you are, or missing", example: "If you don't know the city, you can get lost." },
      { word: "Miss", phonetics: "/mɪs/", meaning: "Arrive too late for transport", example: "Sometimes travelers miss a bus or train." },
      { word: "Directions", phonetics: "/dəˈrekʃnz/", meaning: "Instructions for how to get somewhere", example: "If you get lost, ask someone for directions." },
      { word: "Translation app", phonetics: "/trænzˈleɪʃn æp/", meaning: "An app that translates languages", example: "A translation app can help you understand another language." },
      { word: "Documents", phonetics: "/ˈdɑːkjumənts/", meaning: "Important papers like a passport or ID", example: "Keep copies of your documents in a safe place." },
      { word: "Solution", phonetics: "/səˈluːʃn/", meaning: "A way to solve a problem", example: "It is important to stay calm and look for solutions." }
    ],
    expressions: [
      { phrase: "If something goes wrong, I can...", meaning: "Say your plan for a travel problem", example: "If something goes wrong, I can ask for help." },
      { phrase: "If I get lost,...", meaning: "Explain what you do when you don't know where you are", example: "If I get lost, I use a map or ask for directions." },
      { phrase: "Before I travel,...", meaning: "Describe how you prepare for a trip", example: "Before I travel, I save important addresses and check transportation options." },
      { phrase: "In my opinion, problems are part of traveling.", meaning: "Give a calm opinion about travel problems", example: "In my opinion, problems are part of traveling, so staying calm is important." },
      { phrase: "The important thing is how we react to them.", meaning: "Say your reaction matters more than the problem", example: "Problems happen; the important thing is how we react to them." }
    ],
    listeningScript: "Hi. Today I want to talk about travel problems and solutions. Traveling can be exciting, but it can also bring some problems. For example, your flight can be delayed, your luggage can be lost, or you can get lost in a new city. These situations are stressful, especially when you don't speak the local language very well. One common problem is missing a bus or train. When this happens, it is important to stay calm and check the next option. Another problem is not understanding directions. In this case, you can use a map, ask someone for help, or use a translation app. It is also a good idea to prepare before you travel. You can save important addresses, check transportation options, and keep copies of documents. In my opinion, problems are part of traveling. The important thing is how we react to them. If we stay calm, ask for help, and look for solutions, the trip can still be a good experience.",
    listeningQuestions: [
      { q: "Which travel problem is mentioned first?", options: ["Delayed flight", "Bad weather", "No hotel"], answer: "Delayed flight" },
      { q: "What should you do if you miss a bus or train?", options: ["Go home immediately", "Stay calm and check the next option", "Buy new luggage"], answer: "Stay calm and check the next option" },
      { q: "What is a good thing to do before traveling?", options: ["Ignore transportation", "Save addresses and check transportation options", "Sleep at the bus station"], answer: "Save addresses and check transportation options" }
    ],
    speakingPrompt: "Your mission: help a friend whose trip went wrong. Describe the problem, what they should do, who can help, and the result you hope for. Example: 'If your flight is delayed, stay calm and check the next option. You can ask someone at the airport for help.'" },
  { id: "b1-l7", level: "B1", number: 47, title: "Making Suggestions and Giving Advice", iconName: "Users", objective: "Make suggestions and give advice politely with should, could and why don't you, and explain what makes advice kind, clear and realistic.",
    warmupQuestions: ["When do people usually ask for advice?", "What advice do you often give to friends?", "How can people give advice politely?", "Why should advice be realistic?"],
    vocabulary: [
      { word: "Suggestion", phonetics: "/səɡˈdʒestʃən/", meaning: "An idea you offer to help someone", example: "One suggestion for improving English is to practice a little every day." },
      { word: "Advice", phonetics: "/ədˈvaɪs/", meaning: "Helpful ideas about what someone should do", example: "Good advice should be kind, clear, and realistic." },
      { word: "Should", phonetics: "/ʃʊd/", meaning: "Used to give advice or a recommendation", example: "If a friend is tired, you can say, 'You should rest.'" },
      { word: "Could", phonetics: "/kʊd/", meaning: "Used to make a softer suggestion", example: "You could try watching short videos in English." },
      { word: "Improve", phonetics: "/ɪmˈpruːv/", meaning: "Become better at something", example: "A good way to improve your English is to practice often." },
      { word: "Polite", phonetics: "/pəˈlaɪt/", meaning: "Kind and respectful in the way you speak", example: "It is important to give advice in a polite way." },
      { word: "Kind", phonetics: "/kaɪnd/", meaning: "Friendly and caring to others", example: "It is better to give kind advice, not rude advice." },
      { word: "Tired", phonetics: "/ˈtaɪərd/", meaning: "Needing rest or sleep", example: "If your friend is tired, you can suggest a break." }
    ],
    expressions: [
      { phrase: "You should...", meaning: "Give direct advice", example: "You should practice a little every day." },
      { phrase: "You could...", meaning: "Make a softer suggestion", example: "You could watch short videos in English." },
      { phrase: "Why don't you...?", meaning: "Suggest an idea as a friendly question", example: "Why don't you sleep earlier tonight?" },
      { phrase: "I think it might help to...", meaning: "Offer advice gently", example: "I think it might help to study in short sessions." },
      { phrase: "Maybe you could try...", meaning: "Make a very soft, polite suggestion", example: "Maybe you could try a new study routine." }
    ],
    listeningScript: "Hello. Today I want to talk about making suggestions and giving advice. Suggestions and advice are useful in many situations. We use them when a friend has a problem, when we are planning something, or when we want to help someone. There are many ways to give advice in English. We can say, 'You should,' 'You could,' or 'Why don't you?' For example, if a friend is tired, you can say, 'You should rest,' or 'You could sleep earlier tonight.' If someone wants to improve their English, you can say, 'You should practice a little every day,' or 'Why don't you watch short videos in English?' It is important to give advice in a polite way. Sometimes, people don't want someone to tell them what to do. So, soft expressions are useful. You can say, 'Maybe you could try,' or 'I think it might help to.' In my opinion, good advice should be kind, clear, and realistic, because people listen better when they feel respected.",
    listeningQuestions: [
      { q: "Suggestions and advice are useful when...", options: ["We want to help someone", "We travel alone", "We cook dinner"], answer: "We want to help someone" },
      { q: "What is one suggestion for improving English?", options: ["Sleep all day", "Practice a little every day", "Stop studying"], answer: "Practice a little every day" },
      { q: "Which expression is softer and more polite?", options: ["Do it now.", "Maybe you could try.", "You must do this."], answer: "Maybe you could try." }
    ],
    speakingPrompt: "Your mission: a friend is stressed and wants to improve their English. Give two suggestions using soft, polite expressions and explain why each one helps. Example: 'You should practice a little every day. Why don't you watch short videos in English?'" },
  { id: "b1-l8", level: "B1", number: 48, title: "Talking About Future Plans", iconName: "Calendar", objective: "Talk about future plans and goals for studying, work and travel, and explain why plans need action, organization and patience.",
    warmupQuestions: ["What future plans do you have for next year?", "Why do people make plans for the future?", "What goals are important to you now?", "How can English help your future?"],
    vocabulary: [
      { word: "Future plans", phonetics: "/ˈfjuːtʃər plænz/", meaning: "Things you intend to do later", example: "People make future plans for many reasons." },
      { word: "Opportunity", phonetics: "/ˌɑːpərˈtuːnəti/", meaning: "A chance to do something good", example: "Learning English can open new opportunities." },
      { word: "Exam", phonetics: "/ɪɡˈzæm/", meaning: "A formal test of knowledge or skill", example: "Next year, I would like to take an English exam." },
      { word: "Goal", phonetics: "/ɡoʊl/", meaning: "Something you want to achieve", example: "Organization helps people follow their goals better." },
      { word: "Action", phonetics: "/ˈækʃn/", meaning: "Doing something, not only thinking", example: "Good plans need action, not only ideas." },
      { word: "Patience", phonetics: "/ˈpeɪʃns/", meaning: "Waiting calmly for results", example: "We need patience because good results take time." },
      { word: "Direction", phonetics: "/dəˈrekʃn/", meaning: "A clear path toward a goal", example: "Future plans give us direction." },
      { word: "Move forward", phonetics: "/muːv ˈfɔːrwərd/", meaning: "Make progress toward a goal", example: "Having a plan helps us move forward." }
    ],
    expressions: [
      { phrase: "I want to...", meaning: "Say a future goal or desire", example: "I want to improve my English and travel more." },
      { phrase: "Next year, I would like to...", meaning: "Talk about a plan for next year", example: "Next year, I would like to take an exam and visit another country." },
      { phrase: "I need to...", meaning: "Say the actions your plan requires", example: "I need to study regularly and practice speaking." },
      { phrase: "In my opinion, plans give us direction.", meaning: "Explain why future plans are important", example: "In my opinion, plans give us direction, even if things change." },
      { phrase: "Plans don't happen automatically.", meaning: "Say goals need real effort", example: "Plans don't happen automatically; we need action, organization, and patience." }
    ],
    listeningScript: "Hi. Today I want to talk about future plans. People make future plans for many reasons. Some people plan their studies, some plan their career, and others plan travel, family, or personal goals. In my case, I want to improve my English because I believe it can open new opportunities. Next year, I would like to take an English exam and feel more confident when I speak. I also want to travel to another country. I think traveling is a great way to learn about different cultures and practice the language in real situations. But I know that plans don't happen automatically; we need action, organization, and patience. For example, if I want to improve my English, I need to study regularly, practice speaking, and listen to English every week. In my opinion, future plans are important because they give us direction. Even if things change, having a plan helps us move forward and stay motivated.",
    listeningQuestions: [
      { q: "What does the speaker want to improve?", options: ["Math", "English", "Cooking"], answer: "English" },
      { q: "What would the speaker like to do next year?", options: ["Buy a car", "Move house", "Take an English exam"], answer: "Take an English exam" },
      { q: "What do plans need?", options: ["Luck only", "Action, organization, and patience", "Perfect conditions"], answer: "Action, organization, and patience" }
    ],
    speakingPrompt: "Your mission: present your most important future plan to a partner. Say your plan, why it matters, what actions you need this month, and the result you hope for. Example: 'Next year, I would like to take an English exam. I need to study regularly to feel more confident.'" },
  { id: "b1-l9", level: "B1", number: 49, title: "Social Media and Online Habits", iconName: "Music", objective: "Talk about social media and online habits, describe problems like comparison and screen time, and explain healthy ways to stay connected.",
    warmupQuestions: ["How often do you use social media?", "What do people usually do on social media?", "What are some good things about social media?", "How can people use social media in a better way?"],
    vocabulary: [
      { word: "Online habits", phonetics: "/ˈɑːnlaɪn ˈhæbɪts/", meaning: "Things you regularly do on the internet", example: "Healthy online habits are important." },
      { word: "Connected", phonetics: "/kəˈnektɪd/", meaning: "In contact with other people", example: "Social media helps people stay connected." },
      { word: "Community", phonetics: "/kəˈmjuːnəti/", meaning: "A group of people with shared interests", example: "Some people find a community with similar interests online." },
      { word: "Scrolling", phonetics: "/ˈskroʊlɪŋ/", meaning: "Moving through content on a screen", example: "Many users spend hours scrolling without noticing the time." },
      { word: "Comparison", phonetics: "/kəmˈpærɪsn/", meaning: "Comparing yourself to other people", example: "Online comparison can make people feel bad about themselves." },
      { word: "Insecure", phonetics: "/ˌɪnsɪˈkjʊr/", meaning: "Not confident about yourself", example: "Seeing perfect posts can make someone feel insecure." },
      { word: "Screen time", phonetics: "/skriːn taɪm/", meaning: "Time spent looking at phones or computers", example: "It is useful to limit daily screen time." },
      { word: "Positive content", phonetics: "/ˈpɑːzətɪv ˈkɑːntent/", meaning: "Online posts that make you feel good", example: "Following positive content can improve your online experience." }
    ],
    expressions: [
      { phrase: "I use social media to...", meaning: "Say what you do on social media", example: "I use social media to talk to friends and watch videos." },
      { phrase: "One problem is...", meaning: "Introduce a negative side of social media", example: "One problem is comparison and spending too much time online." },
      { phrase: "A healthy habit is...", meaning: "Suggest a better online routine", example: "A healthy habit is taking breaks and limiting screen time." },
      { phrase: "In my opinion, social media should help us.", meaning: "Give your opinion about the role of social media", example: "In my opinion, social media should help us, and balance is important." },
      { phrase: "Social media should be a tool, not something that controls us.", meaning: "Say social media must not control your routine or emotions", example: "Social media should be a tool, not something that controls our routine or our emotions." }
    ],
    listeningScript: "Hello. Today I want to talk about social media and online habits. Social media is a big part of modern life. People use it to talk to friends, share photos, watch videos, and follow news. There are many positive things about social media. It helps people stay connected, learn new things, and find communities with similar interests. However, social media can also become a problem. Some people spend many hours scrolling and don't even realize how much time they lose. Another problem is comparison. People often post only the best parts of their lives, and this can make others feel bad or insecure. In my opinion, social media is not good or bad by itself; it depends on how we use it. Healthy online habits are important. For example, we can limit screen time, follow positive content, and take breaks from our phones. Social media should be a tool, not something that controls our routine or our emotions.",
    listeningQuestions: [
      { q: "What is one positive thing about social media?", options: ["It makes people sleep more.", "It helps people stay connected.", "It removes all problems."], answer: "It helps people stay connected." },
      { q: "What problem is mentioned in the audio?", options: ["Losing passports", "Comparison", "Bad weather"], answer: "Comparison" },
      { q: "In the speaker's opinion, social media should be...", options: ["Something that controls us", "A tool", "A competition"], answer: "A tool" }
    ],
    speakingPrompt: "Your mission: do a social media audit with a friend. Say what you usually do online, one positive habit, one habit to improve, and how social media affects you. Example: 'I use social media to talk to friends. A healthy habit is limiting screen time and taking breaks.'" },
  { id: "b1-l10", level: "B1", number: 50, title: "Solving Problems in Daily Life", iconName: "Home", objective: "Talk about solving problems in daily life, explain the steps of staying calm and understanding the problem, and discuss decisions and conflicts politely.",
    warmupQuestions: ["What small problems happen in daily life?", "Why is it important to stay calm when there is a problem?", "What do you usually do when you are late?", "How can people solve disagreements politely?"],
    vocabulary: [
      { word: "Calm", phonetics: "/kɑːm/", meaning: "Relaxed and not worried", example: "When we have a problem, the first step is to stay calm." },
      { word: "Conflict", phonetics: "/ˈkɑːnflɪkt/", meaning: "A disagreement between people", example: "A disagreement at work can be a conflict." },
      { word: "Decision", phonetics: "/dɪˈsɪʒn/", meaning: "A choice you make", example: "Some situations require an important decision." },
      { word: "Option", phonetics: "/ˈɑːpʃn/", meaning: "One possible choice", example: "Sometimes, there is more than one option." },
      { word: "Point of view", phonetics: "/pɔɪnt əv vjuː/", meaning: "A person's way of seeing a situation", example: "In a disagreement, it is good to listen to the other person's point of view." },
      { word: "Deal with", phonetics: "/diːl wɪð/", meaning: "Handle or manage a problem", example: "We need to learn how to deal with problems." },
      { word: "Panic", phonetics: "/ˈpænɪk/", meaning: "Feel sudden strong fear or worry", example: "If we panic, it becomes harder to think clearly." },
      { word: "Together", phonetics: "/təˈɡeðər/", meaning: "With other people, as a team", example: "Try to find a solution together." }
    ],
    expressions: [
      { phrase: "The first step is to...", meaning: "Introduce the first action for solving a problem", example: "The first step is to stay calm and understand the problem." },
      { phrase: "One possible solution is to...", meaning: "Suggest a way to solve a problem", example: "One possible solution is to send a message or talk to the person." },
      { phrase: "If I have a problem,...", meaning: "Explain your personal problem-solving habit", example: "If I have a problem, I think before I act and ask for help." },
      { phrase: "In my opinion, solving problems is a skill.", meaning: "Give your opinion about problem-solving", example: "In my opinion, solving problems is a skill, and staying calm helps." },
      { phrase: "The more we practice, the better we become.", meaning: "Say practice improves your ability", example: "The more we practice, the better we become at dealing with problems." }
    ],
    listeningScript: "Hi. Today I want to talk about solving problems in daily life. Everyone has problems. Some problems are small, like losing your keys or being late; other problems are more serious, like having a conflict at work or needing to make an important decision. When we have a problem, the first step is to stay calm. If we panic, it becomes harder to think clearly. The second step is to understand the problem. Ask yourself: What happened? Why is this a problem? What do I need to solve first? After that, it is useful to think about possible solutions. Sometimes, there is more than one option. For example, if you are late, you can send a message, explain the situation, and try to arrive as soon as possible. If you have a disagreement with someone, you can listen, explain your point of view, and try to find a solution together. In my opinion, solving problems is a skill. The more we practice, the better we become. We must learn how to deal with them.",
    listeningQuestions: [
      { q: "What is the first step when we have a problem?", options: ["Stay calm", "Ignore it", "Complain"], answer: "Stay calm" },
      { q: "Why is panic a problem?", options: ["It makes us faster.", "It makes it harder to think clearly.", "It solves the problem."], answer: "It makes it harder to think clearly." },
      { q: "If you are late, what can you do?", options: ["Hide the problem", "Send a message and explain the situation", "Do nothing"], answer: "Send a message and explain the situation" }
    ],
    speakingPrompt: "Your mission: solve a real daily problem with a partner. Describe the problem, what happened, two possible solutions, and the result you choose. Example: 'The first step is to stay calm. One possible solution is to send a message and explain the situation.'" },
  // B2 (10 book lessons, full A1 standard)
{
  "id": "b1-l11",
  "level": "B1",
  "number": 51,
  "title": "The Trip That Went Wrong",
  "iconName": "Plane",
  "objective": "Tell a story about a trip problem in the past, explain what happened first, next and finally, and say how you solved it.",
  "warmupQuestions": [
    "Have you ever missed a bus, flight or train? What happened?",
    "What is the worst problem you can have on a trip?",
    "Do you prefer to plan every detail or decide during the trip? Why?",
    "When something goes wrong while traveling, who do you usually call first?"
  ],
  "vocabulary": [
    {
      "word": "delay",
      "phonetics": "/dɪˈleɪ/",
      "meaning": "atraso; when something happens later than planned",
      "example": "Our flight had a two-hour delay because of rain."
    },
    {
      "word": "miss",
      "phonetics": "/mɪs/",
      "meaning": "perder (ônibus, voo); to arrive too late for transport",
      "example": "We ran, but we still missed the last bus."
    },
    {
      "word": "luggage",
      "phonetics": "/ˈlʌɡɪdʒ/",
      "meaning": "bagagem; bags you take on a trip",
      "example": "My luggage arrived one day after me."
    },
    {
      "word": "book",
      "phonetics": "/bʊk/",
      "meaning": "reservar; to reserve a hotel, ticket or table",
      "example": "I booked a small hotel near the beach."
    },
    {
      "word": "crowded",
      "phonetics": "/ˈkraʊdɪd/",
      "meaning": "lotado; full of people",
      "example": "The station was crowded on Friday night."
    },
    {
      "word": "refund",
      "phonetics": "/ˈriːfʌnd/",
      "meaning": "reembolso; money given back to you",
      "example": "The airline gave us a full refund."
    },
    {
      "word": "stuck",
      "phonetics": "/stʌk/",
      "meaning": "preso, travado; unable to move or continue",
      "example": "We were stuck in traffic for three hours."
    },
    {
      "word": "instead",
      "phonetics": "/ɪnˈsted/",
      "meaning": "em vez disso; in place of something else",
      "example": "The hotel was full, so we stayed with friends instead."
    }
  ],
  "expressions": [
    {
      "phrase": "things went wrong",
      "meaning": "things did not happen as planned",
      "example": "Everything was fine until the car broke and things went wrong."
    },
    {
      "phrase": "in the end",
      "meaning": "finally, after everything",
      "example": "In the end, we arrived tired but happy."
    },
    {
      "phrase": "luckily",
      "meaning": "por sorte; fortunately",
      "example": "Luckily, a kind driver stopped to help us."
    },
    {
      "phrase": "it turned out",
      "meaning": "descobriu-se que; the final result was",
      "example": "It turned out the hotel was only five minutes away."
    },
    {
      "phrase": "make the best of it",
      "meaning": "aproveitar o melhor da situação",
      "example": "The beach was closed, so we made the best of it and visited the town."
    }
  ],
  "listeningScript": "Last year, I traveled with two friends to a beach town about five hours from home. We planned everything carefully and booked a small hotel near the sea. On Friday afternoon, we left work early and drove to the bus station. The place was extremely crowded, and our bus had a long delay because of heavy rain on the highway. When it finally arrived, we were tired and hungry, but still excited. Halfway there, the driver stopped at a small restaurant and told us the road ahead was closed. We were stuck there for almost three hours, with no phone signal and very little food. Luckily, the restaurant owner was very kind and let us charge our phones. We called the hotel, and the receptionist said she would keep our room. We arrived after midnight, wet and exhausted. The next morning, the sun was shining, the beach was beautiful, and we laughed about the whole adventure. In the end, the difficult trip became our favorite story.",
  "listeningQuestions": [
    {
      "q": "Why was the bus delayed?",
      "options": [
        "Because of heavy rain",
        "Because the driver was sick",
        "Because the station was closed"
      ],
      "answer": "Because of heavy rain"
    },
    {
      "q": "Where did they wait when the road was closed?",
      "options": [
        "At a hotel",
        "At a small restaurant",
        "At the bus station"
      ],
      "answer": "At a small restaurant"
    },
    {
      "q": "How did they feel the next morning?",
      "options": [
        "Angry about the trip",
        "They laughed about it",
        "They wanted a refund"
      ],
      "answer": "They laughed about it"
    }
  ],
  "speakingPrompt": "MISSION: Tell a friend the story of a real or imagined trip that went wrong. Do not read a script. Explain the plan, the problem, what you did, and how it ended. Record yourself for 1 to 2 minutes, listen to the recording, choose ONE thing to fix (for example past verbs, pronunciation, or connecting words like first, then, finally), and record it again fixing only that one thing."
},
{
  "id": "b1-l12",
  "level": "B1",
  "number": 52,
  "title": "Money Habits",
  "iconName": "Wallet",
  "objective": "Talk about everyday money habits, compare spending and saving, and give simple advice using should and shouldn't.",
  "warmupQuestions": [
    "Do you usually pay with cash, card or Pix? Why?",
    "What do you spend money on every week without thinking much?",
    "Is it easy or difficult for you to save money? Why?",
    "What is one thing you want to buy, but you are waiting to save for?"
  ],
  "vocabulary": [
    {
      "word": "spend",
      "phonetics": "/spend/",
      "meaning": "gastar; to use money to buy things",
      "example": "I spend too much money on delivery food."
    },
    {
      "word": "save",
      "phonetics": "/seɪv/",
      "meaning": "economizar, guardar; to keep money for later",
      "example": "I save a little money every month."
    },
    {
      "word": "budget",
      "phonetics": "/ˈbʌdʒɪt/",
      "meaning": "orçamento; a plan for how to use your money",
      "example": "My budget for food is six hundred reais."
    },
    {
      "word": "bill",
      "phonetics": "/bɪl/",
      "meaning": "conta; money you must pay for a service",
      "example": "The electricity bill was higher this month."
    },
    {
      "word": "afford",
      "phonetics": "/əˈfɔːrd/",
      "meaning": "ter condições de pagar; to have enough money for something",
      "example": "I cannot afford a new phone right now."
    },
    {
      "word": "discount",
      "phonetics": "/ˈdɪskaʊnt/",
      "meaning": "desconto; a lower price",
      "example": "Students get a discount at this store."
    },
    {
      "word": "waste",
      "phonetics": "/weɪst/",
      "meaning": "desperdiçar; to use money badly",
      "example": "Do not waste money on things you never use."
    },
    {
      "word": "salary",
      "phonetics": "/ˈsæləri/",
      "meaning": "salário; money you receive for your work",
      "example": "My salary arrives at the end of the month."
    }
  ],
  "expressions": [
    {
      "phrase": "keep track of",
      "meaning": "acompanhar, controlar; to record and follow",
      "example": "I keep track of my spending in a notebook."
    },
    {
      "phrase": "cut down on",
      "meaning": "reduzir; to do or use less of something",
      "example": "I need to cut down on eating out."
    },
    {
      "phrase": "little by little",
      "meaning": "aos poucos; slowly, in small amounts",
      "example": "Little by little, my savings are growing."
    },
    {
      "phrase": "be worth it",
      "meaning": "valer a pena; to be good for the price or effort",
      "example": "The course was expensive, but it was worth it."
    },
    {
      "phrase": "run out of money",
      "meaning": "ficar sem dinheiro",
      "example": "If I buy this now, I will run out of money."
    }
  ],
  "listeningScript": "A few months ago, I realized I never knew where my money went. My salary arrived, I paid the rent and the bills, and by the middle of the month I had almost nothing left. I decided to keep track of everything for thirty days. I wrote down every coffee, every bus ticket and every small purchase at the market. The result surprised me. I was spending a lot on delivery food, snacks and things I bought online late at night. I did not stop enjoying life, but I made a simple budget. Now I save a small amount as soon as my salary arrives, before I spend anything. I also cook at home more often and only order food once a week. Little by little, things changed. Last month, for the first time, I finished the month with money in my account, and I felt much calmer and more in control. That calm feeling, I discovered, is worth much more than any small purchase I used to make.",
  "listeningQuestions": [
    {
      "q": "What problem did the speaker have before?",
      "options": [
        "The salary never arrived",
        "The money finished before the end of the month",
        "The rent was free"
      ],
      "answer": "The money finished before the end of the month"
    },
    {
      "q": "What surprised the speaker?",
      "options": [
        "Spending on delivery, snacks and online shopping",
        "The price of bus tickets",
        "The electricity bill was low"
      ],
      "answer": "Spending on delivery, snacks and online shopping"
    },
    {
      "q": "What does the speaker do now when the salary arrives?",
      "options": [
        "Buys something online",
        "Saves a small amount first",
        "Orders delivery food"
      ],
      "answer": "Saves a small amount first"
    }
  ],
  "speakingPrompt": "MISSION: Give money advice to a friend who always runs out of money before the end of the month. Do not read a script. Explain two habits to change and one simple plan to start this week, using should and shouldn't. Record yourself for 1 to 2 minutes, listen to the recording, choose ONE thing to fix (for example should/shouldn't, vocabulary, or pronunciation), and record it again fixing only that one thing."
},
{
  "id": "b1-l13",
  "level": "B1",
  "number": 53,
  "title": "Learning Something New",
  "iconName": "GraduationCap",
  "objective": "Describe learning a new skill, talk about difficulties and progress, and explain what helped you improve.",
  "warmupQuestions": [
    "What is something new you learned in the last year?",
    "Do you learn better alone, with a teacher, or with friends? Why?",
    "What skill would you like to learn if you had more time?",
    "When learning is difficult, what helps you continue?"
  ],
  "vocabulary": [
    {
      "word": "skill",
      "phonetics": "/skɪl/",
      "meaning": "habilidade; something you learn to do well",
      "example": "Cooking is a useful skill for everyday life."
    },
    {
      "word": "practice",
      "phonetics": "/ˈpræktɪs/",
      "meaning": "praticar; to do something many times to improve",
      "example": "I practice English for twenty minutes a day."
    },
    {
      "word": "beginner",
      "phonetics": "/bɪˈɡɪnər/",
      "meaning": "iniciante; a person who is starting to learn",
      "example": "I am still a beginner at the guitar."
    },
    {
      "word": "improve",
      "phonetics": "/ɪmˈpruːv/",
      "meaning": "melhorar; to become better",
      "example": "Your pronunciation will improve with practice."
    },
    {
      "word": "mistake",
      "phonetics": "/mɪˈsteɪk/",
      "meaning": "erro; something wrong that you do",
      "example": "Do not be afraid to make mistakes."
    },
    {
      "word": "patient",
      "phonetics": "/ˈpeɪʃnt/",
      "meaning": "paciente; calm while waiting or learning",
      "example": "You need to be patient with yourself."
    },
    {
      "word": "give up",
      "phonetics": "/ɡɪv ʌp/",
      "meaning": "desistir; to stop trying",
      "example": "I wanted to give up, but I continued."
    },
    {
      "word": "proud",
      "phonetics": "/praʊd/",
      "meaning": "orgulhoso; happy about something you did well",
      "example": "I felt proud when I finished my first song."
    }
  ],
  "expressions": [
    {
      "phrase": "at first",
      "meaning": "no começo; in the beginning",
      "example": "At first, everything felt very difficult."
    },
    {
      "phrase": "step by step",
      "meaning": "passo a passo; slowly, one stage at a time",
      "example": "We learned the dance step by step."
    },
    {
      "phrase": "get better at",
      "meaning": "melhorar em algo; to improve in an activity",
      "example": "I am getting better at speaking English."
    },
    {
      "phrase": "keep going",
      "meaning": "continuar; to continue and not stop",
      "example": "Even on hard days, keep going."
    },
    {
      "phrase": "practice makes perfect",
      "meaning": "a prática leva à perfeição",
      "example": "Practice makes perfect, so speak every day."
    }
  ],
  "listeningScript": "When I was thirty, I decided to learn how to swim. I grew up near the sea, but I was always afraid of deep water, so I stayed where my feet could touch the sand. At first, the classes were embarrassing. Children in the next pool were faster than me, and I could not breathe and move my arms at the same time. My teacher was patient and told me to go step by step. We practiced floating, then breathing, then one movement at a time. I went twice a week, even on cold mornings when I wanted to stay in bed. After two months, I swam across the pool without stopping. It was slow, and my technique was far from perfect, but I felt incredibly proud. Now swimming is my favorite exercise. Learning as an adult taught me something important: being a beginner is uncomfortable, but it is also exciting, and small progress every week really adds up. Now I encourage every adult I know to try something new too.",
  "listeningQuestions": [
    {
      "q": "Why did the speaker stay near the sand before?",
      "options": [
        "The water was cold",
        "Fear of deep water",
        "There was no pool"
      ],
      "answer": "Fear of deep water"
    },
    {
      "q": "How often did the speaker go to classes?",
      "options": [
        "Every day",
        "Once a month",
        "Twice a week"
      ],
      "answer": "Twice a week"
    },
    {
      "q": "What happened after two months?",
      "options": [
        "The speaker gave up",
        "The speaker swam across the pool",
        "The speaker became a teacher"
      ],
      "answer": "The speaker swam across the pool"
    }
  ],
  "speakingPrompt": "MISSION: Convince a friend to learn a new skill with you. Do not read a script. Say what the skill is, why it is useful or fun, how you will practice together each week, and what to do when it feels difficult. Record yourself for 1 to 2 minutes, listen to the recording, choose ONE thing to fix (for example future plans, pronunciation, or word choice), and record it again fixing only that one thing."
},
{
  "id": "b1-l14",
  "level": "B1",
  "number": 54,
  "title": "Neighbors and Noise",
  "iconName": "Volume2",
  "objective": "Describe a problem with neighbors politely, make a request, and suggest a fair solution for both sides.",
  "warmupQuestions": [
    "Do you know your neighbors well? How often do you talk to them?",
    "What noises bother you most at home?",
    "Is your street or building usually quiet or noisy?",
    "What is the best way to solve a small problem with a neighbor?"
  ],
  "vocabulary": [
    {
      "word": "neighbor",
      "phonetics": "/ˈneɪbər/",
      "meaning": "vizinho; a person who lives near you",
      "example": "My neighbor always says good morning."
    },
    {
      "word": "noise",
      "phonetics": "/nɔɪz/",
      "meaning": "barulho; a loud or unpleasant sound",
      "example": "The noise from the street keeps me awake."
    },
    {
      "word": "loud",
      "phonetics": "/laʊd/",
      "meaning": "alto, barulhento; making a lot of sound",
      "example": "The music was too loud after midnight."
    },
    {
      "word": "complain",
      "phonetics": "/kəmˈpleɪn/",
      "meaning": "reclamar; to say you are not happy about something",
      "example": "I do not like to complain, but I need sleep."
    },
    {
      "word": "polite",
      "phonetics": "/pəˈlaɪt/",
      "meaning": "educado; friendly and respectful",
      "example": "Please be polite when you talk to them."
    },
    {
      "word": "share",
      "phonetics": "/ʃeər/",
      "meaning": "compartilhar, dividir; to use something together",
      "example": "We share the parking area with other families."
    },
    {
      "word": "respect",
      "phonetics": "/rɪˈspekt/",
      "meaning": "respeitar; to care about other people's needs",
      "example": "Good neighbors respect quiet hours."
    },
    {
      "word": "solve",
      "phonetics": "/sɒlv/",
      "meaning": "resolver; to find an answer to a problem",
      "example": "We talked calmly and solved the problem."
    }
  ],
  "expressions": [
    {
      "phrase": "keep it down",
      "meaning": "fazer menos barulho; to be quieter",
      "example": "Could you keep it down after ten, please?"
    },
    {
      "phrase": "in a friendly way",
      "meaning": "de forma amigável",
      "example": "I explained the problem in a friendly way."
    },
    {
      "phrase": "on the other hand",
      "meaning": "por outro lado; looking at the other side",
      "example": "Music is fun; on the other hand, people need sleep."
    },
    {
      "phrase": "come to an agreement",
      "meaning": "chegar a um acordo",
      "example": "We came to an agreement about party hours."
    },
    {
      "phrase": "get along with",
      "meaning": "dar-se bem com; to have a good relationship",
      "example": "I get along with most of my neighbors."
    }
  ],
  "listeningScript": "I live in an apartment building, and for a long time everything was peaceful. Then a new family moved in upstairs, and almost every night we heard loud music, furniture moving and people talking on the balcony after midnight. I work early in the morning, so I was waking up tired and in a bad mood. At first, I thought about complaining to the building manager, but I decided to talk to them directly, in a friendly way. One Saturday afternoon, I knocked on their door, introduced myself and explained that the noise was keeping my family awake. They were surprised and apologized immediately. They did not realize the sound traveled so easily through the floor. We came to an agreement: music is fine during the day, but after ten at night they keep it down. Since then, we get along really well. Sometimes a polite conversation solves more than an angry message. Good communication, I learned, can turn strangers into real neighbors and friends.",
  "listeningQuestions": [
    {
      "q": "What was the problem upstairs?",
      "options": [
        "A broken elevator",
        "Loud music and noise after midnight",
        "No parking space"
      ],
      "answer": "Loud music and noise after midnight"
    },
    {
      "q": "What did the speaker do first?",
      "options": [
        "Called the police",
        "Talked to the neighbors politely",
        "Moved to another apartment"
      ],
      "answer": "Talked to the neighbors politely"
    },
    {
      "q": "What was the agreement?",
      "options": [
        "No music ever",
        "Music during the day, quiet after ten",
        "Parties every Saturday"
      ],
      "answer": "Music during the day, quiet after ten"
    }
  ],
  "speakingPrompt": "MISSION: You need to talk to a noisy neighbor. Do not read a script. Introduce yourself politely, explain the problem and how it affects you, and suggest a fair agreement. Record yourself for 1 to 2 minutes, listen to the recording, choose ONE thing to fix (for example polite requests with could you, pronunciation, or tone), and record it again fixing only that one thing."
},
{
  "id": "b1-l15",
  "level": "B1",
  "number": 55,
  "title": "Food From My Region",
  "iconName": "Utensils",
  "objective": "Describe a typical dish from your region, explain its ingredients and when people eat it, and invite someone to try it.",
  "warmupQuestions": [
    "What food is typical of your city or region?",
    "Do you prefer sweet or salty food? Give an example.",
    "Who cooks best in your family? What is their special dish?",
    "What Brazilian food would you show to a foreign visitor first?"
  ],
  "vocabulary": [
    {
      "word": "dish",
      "phonetics": "/dɪʃ/",
      "meaning": "prato (de comida); food prepared in a certain way",
      "example": "This dish is famous in the Northeast."
    },
    {
      "word": "ingredient",
      "phonetics": "/ɪnˈɡriːdiənt/",
      "meaning": "ingrediente; one of the foods used to make a dish",
      "example": "The main ingredient is corn."
    },
    {
      "word": "flavor",
      "phonetics": "/ˈfleɪvər/",
      "meaning": "sabor; the taste of food",
      "example": "I love the flavor of fresh herbs."
    },
    {
      "word": "spicy",
      "phonetics": "/ˈspaɪsi/",
      "meaning": "apimentado; with a hot taste from pepper",
      "example": "This sauce is too spicy for children."
    },
    {
      "word": "homemade",
      "phonetics": "/ˌhoʊmˈmeɪd/",
      "meaning": "caseiro; made at home, not bought ready",
      "example": "Nothing is better than homemade cake."
    },
    {
      "word": "recipe",
      "phonetics": "/ˈresəpi/",
      "meaning": "receita; instructions for making a dish",
      "example": "My grandmother taught me this recipe."
    },
    {
      "word": "fresh",
      "phonetics": "/freʃ/",
      "meaning": "fresco; recently made or picked, not old",
      "example": "We buy fresh fish at the market."
    },
    {
      "word": "typical",
      "phonetics": "/ˈtɪpɪkl/",
      "meaning": "típico; usual for a place or group",
      "example": "Rice and beans are typical in Brazil."
    }
  ],
  "expressions": [
    {
      "phrase": "made with",
      "meaning": "feito com; prepared using",
      "example": "This cake is made with coconut and corn."
    },
    {
      "phrase": "tastes like",
      "meaning": "tem gosto de; has the flavor of",
      "example": "It tastes like home to me."
    },
    {
      "phrase": "you have to try it",
      "meaning": "você precisa experimentar",
      "example": "When you visit, you have to try it."
    },
    {
      "phrase": "passed down",
      "meaning": "passado de geração em geração",
      "example": "The recipe was passed down from my grandmother."
    },
    {
      "phrase": "full of flavor",
      "meaning": "cheio de sabor; very tasty",
      "example": "The soup is simple but full of flavor."
    }
  ],
  "listeningScript": "If you visit my region in the Northeast of Brazil, you have to try the food at a family lunch on Sunday. My favorite dish is a homemade chicken stew made with fresh vegetables, herbs from the garden and a little coconut milk. It is not very spicy, but it is full of flavor, and we eat it with white rice, beans and farofa. The recipe was passed down from my grandmother, who learned it from her mother. She never measured the ingredients; she just knew by looking and tasting. When I was a child, the smell from the kitchen told me that cousins, uncles and neighbors were coming. Everyone sat around a big table, talking loudly and laughing, and nobody was in a hurry to leave. For me, this dish tastes like home, family and celebration. Food is never only food; it carries our history, our land and the people we love. That is why I always invite visitors to sit at our table.",
  "listeningQuestions": [
    {
      "q": "When does the family usually eat this dish?",
      "options": [
        "At Sunday lunch",
        "At breakfast on Monday",
        "Only at restaurants"
      ],
      "answer": "At Sunday lunch"
    },
    {
      "q": "How did the grandmother cook?",
      "options": [
        "Following exact measures",
        "By looking and tasting",
        "Using a phone app"
      ],
      "answer": "By looking and tasting"
    },
    {
      "q": "What does the dish represent for the speaker?",
      "options": [
        "Only a quick meal",
        "Home, family and celebration",
        "A new restaurant"
      ],
      "answer": "Home, family and celebration"
    }
  ],
  "speakingPrompt": "MISSION: Present a typical dish from your region to a foreign visitor. Do not read a script. Say its name, main ingredients, flavor, when people eat it, and why it is special to you. Invite the visitor to try it. Record yourself for 1 to 2 minutes, listen to the recording, choose ONE thing to fix (for example food vocabulary, pronunciation, or describing taste), and record it again fixing only that one thing."
},
{
  "id": "b1-l16",
  "level": "B1",
  "number": 56,
  "title": "Working From Home",
  "iconName": "Laptop",
  "objective": "Compare working from home and at an office, talk about routines and distractions, and give tips to stay focused.",
  "warmupQuestions": [
    "Do you prefer working or studying at home or outside? Why?",
    "What is the best thing about working from home?",
    "What distracts you most when you are at home?",
    "What time do you usually start and finish work or study?"
  ],
  "vocabulary": [
    {
      "word": "remote",
      "phonetics": "/rɪˈmoʊt/",
      "meaning": "remoto; done from home using the internet",
      "example": "Remote work is common in my company."
    },
    {
      "word": "meeting",
      "phonetics": "/ˈmiːtɪŋ/",
      "meaning": "reunião; a time when people talk about work",
      "example": "We have an online meeting every Monday."
    },
    {
      "word": "distraction",
      "phonetics": "/dɪˈstrækʃn/",
      "meaning": "distração; something that takes your attention away",
      "example": "My phone is my biggest distraction."
    },
    {
      "word": "focus",
      "phonetics": "/ˈfoʊkəs/",
      "meaning": "concentrar-se, foco; to give full attention",
      "example": "I need silence to focus on writing."
    },
    {
      "word": "routine",
      "phonetics": "/ruːˈtiːn/",
      "meaning": "rotina; the usual things you do every day",
      "example": "My morning routine starts with coffee."
    },
    {
      "word": "deadline",
      "phonetics": "/ˈdedlaɪn/",
      "meaning": "prazo; the last time to finish something",
      "example": "The deadline for the report is Friday."
    },
    {
      "word": "comfortable",
      "phonetics": "/ˈkʌmftəbl/",
      "meaning": "confortável; pleasant and relaxing",
      "example": "This chair is very comfortable."
    },
    {
      "word": "colleague",
      "phonetics": "/ˈkɒliːɡ/",
      "meaning": "colega de trabalho; a person you work with",
      "example": "I miss talking to my colleagues at lunch."
    }
  ],
  "expressions": [
    {
      "phrase": "work from home",
      "meaning": "trabalhar de casa",
      "example": "I work from home three days a week."
    },
    {
      "phrase": "take a break",
      "meaning": "fazer uma pausa; to rest for a short time",
      "example": "Take a break every hour to rest your eyes."
    },
    {
      "phrase": "get distracted",
      "meaning": "distrair-se; to lose attention",
      "example": "It is easy to get distracted by social media."
    },
    {
      "phrase": "on the one hand",
      "meaning": "por um lado; considering one side",
      "example": "On the one hand, home is comfortable and quiet."
    },
    {
      "phrase": "stay focused",
      "meaning": "manter o foco; to keep your attention",
      "example": "A to-do list helps me stay focused."
    }
  ],
  "listeningScript": "I have worked from home for two years now, and my feelings about it are mixed. On the one hand, I save time and money because I do not travel across the city every day. I can have lunch with my family, wear comfortable clothes and organize my own routine. On the other hand, it is easy to get distracted. The washing machine, the dog, messages on my phone and even the refrigerator seem to call my name when I have an important deadline. I also miss my colleagues; online meetings are useful, but they are not the same as talking and laughing together. To stay focused, I created some rules. I start work at the same time every day, I keep my phone in another room, and I take a short break every hour. At six in the evening, I close the laptop and go for a walk. That small ritual tells my brain that the workday is finished.",
  "listeningQuestions": [
    {
      "q": "What is one advantage of working from home for the speaker?",
      "options": [
        "Saving time and money on travel",
        "Never having meetings",
        "Working all night"
      ],
      "answer": "Saving time and money on travel"
    },
    {
      "q": "What does the speaker miss?",
      "options": [
        "The bus",
        "Talking with colleagues",
        "Wearing formal clothes"
      ],
      "answer": "Talking with colleagues"
    },
    {
      "q": "What does the speaker do at six in the evening?",
      "options": [
        "Opens the laptop",
        "Goes for a walk",
        "Starts a meeting"
      ],
      "answer": "Goes for a walk"
    }
  ],
  "speakingPrompt": "MISSION: Your company is deciding between home office and office work. Do not read a script. Give your opinion, compare two advantages and two disadvantages, and suggest the best routine. Record yourself for 1 to 2 minutes, listen to the recording, choose ONE thing to fix (for example comparing with on the one hand/on the other hand, pronunciation, or organization), and record it again fixing only that one thing."
},
{
  "id": "b1-l17",
  "level": "B1",
  "number": 57,
  "title": "A Childhood Memory",
  "iconName": "Baby",
  "objective": "Tell a childhood memory using used to and past verbs, describe people and places, and say why the memory is special.",
  "warmupQuestions": [
    "What games did you play when you were a child?",
    "Where did you spend most of your time as a child?",
    "Who was your best friend in childhood? What did you do together?",
    "What food or smell reminds you of your childhood?"
  ],
  "vocabulary": [
    {
      "word": "childhood",
      "phonetics": "/ˈtʃaɪldhʊd/",
      "meaning": "infância; the time when you are a child",
      "example": "I had a happy childhood in a small town."
    },
    {
      "word": "memory",
      "phonetics": "/ˈmeməri/",
      "meaning": "lembrança, memória; something you remember",
      "example": "This photo brings back a good memory."
    },
    {
      "word": "used to",
      "phonetics": "/juːst tuː/",
      "meaning": "costumava; something you did regularly in the past",
      "example": "We used to play in the street every day."
    },
    {
      "word": "neighborhood",
      "phonetics": "/ˈneɪbərhʊd/",
      "meaning": "bairro, vizinhança; the area around your home",
      "example": "Everyone knew each other in my neighborhood."
    },
    {
      "word": "afraid",
      "phonetics": "/əˈfreɪd/",
      "meaning": "com medo; feeling fear",
      "example": "I was afraid of the dark as a child."
    },
    {
      "word": "barefoot",
      "phonetics": "/ˈbeərfʊt/",
      "meaning": "descalço; without shoes",
      "example": "We ran barefoot on the warm sand."
    },
    {
      "word": "grandmother",
      "phonetics": "/ˈɡrænmʌðər/",
      "meaning": "avó; the mother of your mother or father",
      "example": "My grandmother told wonderful stories."
    },
    {
      "word": "remind",
      "phonetics": "/rɪˈmaɪnd/",
      "meaning": "lembrar, fazer lembrar; to make you remember",
      "example": "This song reminds me of my childhood."
    }
  ],
  "expressions": [
    {
      "phrase": "when I was a child",
      "meaning": "quando eu era criança",
      "example": "When I was a child, summers felt endless."
    },
    {
      "phrase": "every single day",
      "meaning": "todos os dias, sem exceção",
      "example": "We played outside every single day."
    },
    {
      "phrase": "back then",
      "meaning": "naquela época; at that time in the past",
      "example": "Back then, we had no smartphones."
    },
    {
      "phrase": "I will never forget",
      "meaning": "nunca vou esquecer",
      "example": "I will never forget that afternoon."
    },
    {
      "phrase": "those were the days",
      "meaning": "aqueles eram os tempos; a happy time in the past",
      "example": "Those were the days of simple fun."
    }
  ],
  "listeningScript": "When I was a child, I spent almost every afternoon at my grandmother's house. She lived in a quiet neighborhood where everyone knew each other, and the street in front of her house was our playground. We used to play soccer barefoot, ride bicycles until it got dark and buy ice pops from a man who passed by ringing a small bell. My grandmother always had something cooking, usually corn cake or beans with rice, and the smell reached us before we opened the gate. She pretended to be angry when we arrived dirty and sweaty, but she always smiled and gave us food. In the evening, we sat on the porch and she told stories about her own childhood, which sounded like another world. Back then, days felt long and simple. I will never forget that house, because it taught me that happiness often lives in small, ordinary moments with the people we love. Those simple afternoons still warm my heart whenever I think about them today.",
  "listeningQuestions": [
    {
      "q": "Where did the speaker spend afternoons as a child?",
      "options": [
        "At school",
        "At the grandmother's house",
        "At a shopping mall"
      ],
      "answer": "At the grandmother's house"
    },
    {
      "q": "What did the children do in the street?",
      "options": [
        "Played soccer and rode bicycles",
        "Watched television",
        "Studied English"
      ],
      "answer": "Played soccer and rode bicycles"
    },
    {
      "q": "What happened in the evening?",
      "options": [
        "The grandmother told stories on the porch",
        "Everyone went to work",
        "They traveled to the beach"
      ],
      "answer": "The grandmother told stories on the porch"
    }
  ],
  "speakingPrompt": "MISSION: Tell a childhood memory to a friend who wants to know you better. Do not read a script. Say where you were, who was there, what you used to do, and why you still remember it. Record yourself for 1 to 2 minutes, listen to the recording, choose ONE thing to fix (for example used to, past verbs, or pronunciation), and record it again fixing only that one thing."
},
{
  "id": "b1-l18",
  "level": "B1",
  "number": 58,
  "title": "Saving for a Dream",
  "iconName": "PiggyBank",
  "objective": "Talk about a future dream or goal, explain a saving plan with amounts and time, and use going to and will.",
  "warmupQuestions": [
    "What is one dream you have for the next five years?",
    "Would you rather save for a trip, a house, a course or something else? Why?",
    "How much money can you realistically save every month?",
    "What small expenses could you reduce to save more?"
  ],
  "vocabulary": [
    {
      "word": "dream",
      "phonetics": "/driːm/",
      "meaning": "sonho; something you strongly hope for",
      "example": "My dream is to open my own business."
    },
    {
      "word": "goal",
      "phonetics": "/ɡoʊl/",
      "meaning": "objetivo, meta; something you want to achieve",
      "example": "My goal is to save five thousand reais."
    },
    {
      "word": "plan",
      "phonetics": "/plæn/",
      "meaning": "plano; a way to achieve something",
      "example": "I have a simple plan to reach my goal."
    },
    {
      "word": "monthly",
      "phonetics": "/ˈmʌnθli/",
      "meaning": "mensal; happening every month",
      "example": "I make a monthly deposit into my savings."
    },
    {
      "word": "amount",
      "phonetics": "/əˈmaʊnt/",
      "meaning": "quantia, valor; how much of something",
      "example": "Save the same amount every month."
    },
    {
      "word": "achieve",
      "phonetics": "/əˈtʃiːv/",
      "meaning": "alcançar, conquistar; to succeed in reaching a goal",
      "example": "You can achieve your dream step by step."
    },
    {
      "word": "sacrifice",
      "phonetics": "/ˈsækrɪfaɪs/",
      "meaning": "sacrifício; giving up something for a bigger goal",
      "example": "Saving requires some sacrifice."
    },
    {
      "word": "future",
      "phonetics": "/ˈfjuːtʃər/",
      "meaning": "futuro; the time that will come",
      "example": "I am investing in my future."
    }
  ],
  "expressions": [
    {
      "phrase": "save up for",
      "meaning": "juntar dinheiro para; to save money for a purpose",
      "example": "I am saving up for a trip to Portugal."
    },
    {
      "phrase": "in the long run",
      "meaning": "a longo prazo; over a long period of time",
      "example": "In the long run, small savings become big."
    },
    {
      "phrase": "stay motivated",
      "meaning": "manter-se motivado; to keep wanting to continue",
      "example": "A photo of my dream helps me stay motivated."
    },
    {
      "phrase": "one step at a time",
      "meaning": "um passo de cada vez",
      "example": "Take it one step at a time."
    },
    {
      "phrase": "it will be worth it",
      "meaning": "vai valer a pena",
      "example": "It will be worth it when you reach your goal."
    }
  ],
  "listeningScript": "My biggest dream is to take my family on a trip to see snow for the first time. None of us has ever left Brazil, so it feels like a huge goal, but I decided to make a real plan instead of only dreaming. First, I researched prices for flights, hotels and food, and I calculated the total amount we need. Then I divided that number by eighteen months. The monthly amount is not small, but it is possible if we are careful. We cut down on delivery food, canceled two streaming services we rarely used and started selling things at home that we no longer need. Every month, on the day my salary arrives, I move the money to a separate account and I do not touch it. Some months are harder than others, especially when an unexpected bill arrives. Still, when I look at the growing balance, I stay motivated. One step at a time, our dream is becoming real.",
  "listeningQuestions": [
    {
      "q": "What is the speaker's dream?",
      "options": [
        "To buy a car",
        "To take the family to see snow",
        "To move to another city"
      ],
      "answer": "To take the family to see snow"
    },
    {
      "q": "Over how many months is the plan divided?",
      "options": [
        "Six months",
        "Twelve months",
        "Eighteen months"
      ],
      "answer": "Eighteen months"
    },
    {
      "q": "What helps the speaker stay motivated?",
      "options": [
        "Seeing the growing balance",
        "Spending more money",
        "Canceling the trip"
      ],
      "answer": "Seeing the growing balance"
    }
  ],
  "speakingPrompt": "MISSION: Present your plan to save for a dream. Do not read a script. Say what the dream is, how much it costs, how much you are going to save each month, what you will reduce, and when you will achieve it. Record yourself for 1 to 2 minutes, listen to the recording, choose ONE thing to fix (for example going to/will, numbers, or pronunciation), and record it again fixing only that one thing."
},
{
  "id": "b1-l19",
  "level": "B1",
  "number": 59,
  "title": "Helping a Friend Move",
  "iconName": "Truck",
  "objective": "Offer help, organize tasks for moving house, give instructions and directions, and talk about what needs to be done first.",
  "warmupQuestions": [
    "Have you ever helped a friend move house? How was it?",
    "What is the hardest part of moving to a new home?",
    "What things do you need to pack first when you move?",
    "Do you prefer living in a house or an apartment? Why?"
  ],
  "vocabulary": [
    {
      "word": "move",
      "phonetics": "/muːv/",
      "meaning": "mudar-se; to go to live in a new place",
      "example": "My friend is going to move next Saturday."
    },
    {
      "word": "box",
      "phonetics": "/bɒks/",
      "meaning": "caixa; a container for carrying things",
      "example": "Put the books in a strong box."
    },
    {
      "word": "pack",
      "phonetics": "/pæk/",
      "meaning": "empacotar, arrumar; to put things into boxes or bags",
      "example": "We packed the kitchen in one afternoon."
    },
    {
      "word": "heavy",
      "phonetics": "/ˈhevi/",
      "meaning": "pesado; difficult to lift because of weight",
      "example": "This sofa is too heavy for one person."
    },
    {
      "word": "carry",
      "phonetics": "/ˈkæri/",
      "meaning": "carregar; to hold and take something somewhere",
      "example": "Can you carry this box upstairs?"
    },
    {
      "word": "furniture",
      "phonetics": "/ˈfɜːrnɪtʃər/",
      "meaning": "móveis; tables, chairs, beds and similar things",
      "example": "The new apartment already has some furniture."
    },
    {
      "word": "truck",
      "phonetics": "/trʌk/",
      "meaning": "caminhão; a large vehicle for carrying things",
      "example": "We rented a small truck for the move."
    },
    {
      "word": "fragile",
      "phonetics": "/ˈfrædʒaɪl/",
      "meaning": "frágil; easy to break",
      "example": "Be careful, the glasses are fragile."
    }
  ],
  "expressions": [
    {
      "phrase": "give someone a hand",
      "meaning": "dar uma mão, ajudar; to help someone",
      "example": "Can you give me a hand with this table?"
    },
    {
      "phrase": "first things first",
      "meaning": "primeiro o mais importante",
      "example": "First things first, let's pack the kitchen."
    },
    {
      "phrase": "be careful with",
      "meaning": "ter cuidado com",
      "example": "Be careful with that mirror."
    },
    {
      "phrase": "take a break",
      "meaning": "fazer uma pausa",
      "example": "Let's take a break and drink some water."
    },
    {
      "phrase": "many hands make light work",
      "meaning": "a união faz a força; work is easier with help",
      "example": "With five friends helping, many hands make light work."
    }
  ],
  "listeningScript": "Last Saturday, my best friend moved to a new apartment, and I promised to give her a hand. We started early in the morning, before the sun got too hot. First things first, we packed the kitchen, wrapping glasses and plates in newspaper because they are fragile. Then we put books, clothes and shoes into labeled boxes, so she could find everything later. The hardest part was the furniture. The sofa was heavy and almost did not pass through the door, and we had to turn it in three different ways while laughing and sweating. Luckily, four other friends arrived, and many hands make light work. We loaded everything into a small rented truck, drove across town and carried it all upstairs. By the afternoon, the new apartment was full of boxes, but the bed was ready and the refrigerator was working. We ordered pizza, sat on the floor and celebrated. Helping a friend move is tiring, but it is also a beautiful way to show love.",
  "listeningQuestions": [
    {
      "q": "What did they pack first?",
      "options": [
        "The bedroom",
        "The kitchen",
        "The bathroom"
      ],
      "answer": "The kitchen"
    },
    {
      "q": "What was the hardest part?",
      "options": [
        "Driving the truck",
        "Moving the heavy sofa",
        "Buying boxes"
      ],
      "answer": "Moving the heavy sofa"
    },
    {
      "q": "How did they celebrate at the end?",
      "options": [
        "With pizza on the floor",
        "At a restaurant",
        "With a party at a club"
      ],
      "answer": "With pizza on the floor"
    }
  ],
  "speakingPrompt": "MISSION: Organize help for a friend who is moving next Saturday. Do not read a script. Explain the plan: what time to start, who does each task, what to pack first, and what to be careful with. Record yourself for 1 to 2 minutes, listen to the recording, choose ONE thing to fix (for example instructions, pronunciation, or organizing with first/then/finally), and record it again fixing only that one thing."
},
{
  "id": "b1-l20",
  "level": "B1",
  "number": 60,
  "title": "The News Today",
  "iconName": "Newspaper",
  "objective": "Talk about current news, say where you get information, give your opinion, and check if news is true or fake.",
  "warmupQuestions": [
    "Where do you usually get your news: TV, phone, radio or newspaper?",
    "What kind of news interests you most: sports, weather, politics or local news?",
    "How much time do you spend reading news every day?",
    "Have you ever shared news and later discovered it was not true?"
  ],
  "vocabulary": [
    {
      "word": "headline",
      "phonetics": "/ˈhedlaɪn/",
      "meaning": "manchete; the title of a news story",
      "example": "The headline caught my attention."
    },
    {
      "word": "report",
      "phonetics": "/rɪˈpɔːrt/",
      "meaning": "reportagem, relatar; a news story or to give information",
      "example": "The report explained what happened in the city."
    },
    {
      "word": "source",
      "phonetics": "/sɔːrs/",
      "meaning": "fonte; where information comes from",
      "example": "Always check the source of the news."
    },
    {
      "word": "fake",
      "phonetics": "/feɪk/",
      "meaning": "falso; not real or not true",
      "example": "That photo was fake news."
    },
    {
      "word": "weather forecast",
      "phonetics": "/ˈweðər ˈfɔːrkɑːst/",
      "meaning": "previsão do tempo; information about future weather",
      "example": "The weather forecast says it will rain tomorrow."
    },
    {
      "word": "local",
      "phonetics": "/ˈloʊkl/",
      "meaning": "local; from your city or area",
      "example": "I follow local news about my neighborhood."
    },
    {
      "word": "opinion",
      "phonetics": "/əˈpɪnjən/",
      "meaning": "opinião; what you think about something",
      "example": "In my opinion, the city needs more buses."
    },
    {
      "word": "check",
      "phonetics": "/tʃek/",
      "meaning": "verificar; to look carefully to see if something is true",
      "example": "Check the facts before you share."
    }
  ],
  "expressions": [
    {
      "phrase": "according to",
      "meaning": "segundo, de acordo com; as said by a source",
      "example": "According to the report, prices will fall."
    },
    {
      "phrase": "in my opinion",
      "meaning": "na minha opinião",
      "example": "In my opinion, this is good news for families."
    },
    {
      "phrase": "break the news",
      "meaning": "dar a notícia; to tell important news first",
      "example": "The radio was first to break the news."
    },
    {
      "phrase": "stay informed",
      "meaning": "manter-se informado; to know what is happening",
      "example": "Reading a little every day helps you stay informed."
    },
    {
      "phrase": "too good to be true",
      "meaning": "bom demais para ser verdade",
      "example": "If it sounds too good to be true, check it."
    }
  ],
  "listeningScript": "I used to watch the news on television with my parents every evening, but today I get most of my information from my phone. In the morning, while I drink coffee, I read the main headlines about my city, the weather forecast and the economy. I also follow a local radio station online, because they report traffic problems and events in my neighborhood quickly. However, I have learned to be careful. Last year, I shared a message in a family group about a new benefit for workers, and later I discovered it was fake news. I felt embarrassed, but it taught me an important lesson. Now, before I share anything, I check the source and look for the same information on at least two trusted websites. If a story sounds too good to be true, or makes me very angry immediately, I stop and verify it. Staying informed is important, but thinking critically is even more important. That habit protects me, my family and everyone who receives my messages.",
  "listeningQuestions": [
    {
      "q": "Where does the speaker get most news today?",
      "options": [
        "From television",
        "From the phone",
        "From a printed newspaper"
      ],
      "answer": "From the phone"
    },
    {
      "q": "What mistake did the speaker make last year?",
      "options": [
        "Shared fake news in a family group",
        "Missed the weather forecast",
        "Lost the phone"
      ],
      "answer": "Shared fake news in a family group"
    },
    {
      "q": "What does the speaker do now before sharing news?",
      "options": [
        "Shares immediately",
        "Checks the source and trusted websites",
        "Asks the neighbors"
      ],
      "answer": "Checks the source and trusted websites"
    }
  ],
  "speakingPrompt": "MISSION: Present today's news to a friend like a short news report. Do not read a script. Choose one real or imagined story, say what happened, where and when, give your opinion, and explain how you checked the source. Record yourself for 1 to 2 minutes, listen to the recording, choose ONE thing to fix (for example past verbs, opinion phrases, or pronunciation), and record it again fixing only that one thing."
},
{
    id: "b2-l1",
    level: "B2",
    number: 61,
    title: "Artificial Intelligence in Daily Life",
    iconName: "Star",
    objective: "Talk about how artificial intelligence is used in daily life and share opinions about its benefits, risks, and impact on the future.",
    warmupQuestions: [
      "What apps or tools do you use every day, and which of them probably use artificial intelligence?",
      "Have you ever used ChatGPT, Google Translate, or an AI assistant? What did you use it for?",
      "In your opinion, is artificial intelligence making life easier? Why or why not?",
      "In what areas of life is AI becoming more common, and how do you feel about that?"
    ],
    vocabulary: [
      { word: "artificial intelligence (AI)", phonetics: "/ˌɑːrtɪˈfɪʃl ɪnˈtelɪdʒəns/", meaning: "Technology that can perform tasks that usually require human intelligence.", example: "Artificial intelligence can now write emails, translate texts, and even create images in seconds." },
      { word: "tool", phonetics: "/tuːl/", meaning: "A program or resource used to complete a task.", example: "I use an AI tool to organize my schedule and summarize long documents." },
      { word: "productivity", phonetics: "/ˌproʊdʌkˈtɪvəti/", meaning: "The ability to get things done efficiently.", example: "Working with AI assistants has increased my productivity because routine tasks take much less time." },
      { word: "replace", phonetics: "/rɪˈpleɪs/", meaning: "To take the place of something or someone.", example: "Many people worry that machines will replace workers in some professions." },
      { word: "rely on", phonetics: "/rɪˈlaɪ ɒn/", meaning: "To depend on something or someone.", example: "Students should not rely on AI for every answer; they still need to think for themselves." },
      { word: "accurate", phonetics: "/ˈækjərət/", meaning: "Correct and precise.", example: "Translation tools are much more accurate than they were ten years ago, but they still make mistakes." },
      { word: "convenient", phonetics: "/kənˈviːniənt/", meaning: "Easy and useful, saving time or effort.", example: "It is very convenient to ask a voice assistant to set a reminder while you are cooking." },
      { word: "privacy", phonetics: "/ˈpraɪvəsi/", meaning: "The protection of personal information and data.", example: "Before using a new app, I always check how it protects my privacy." }
    ],
    expressions: [
      { phrase: "AI can help us...", meaning: "Used to introduce a benefit of artificial intelligence.", example: "AI can help us save time by organizing information and suggesting ideas." },
      { phrase: "I rely on it for...", meaning: "Used to say what you depend on a tool or app for.", example: "I rely on it for checking my grammar before I send important emails." },
      { phrase: "One advantage is...", meaning: "Used to present a positive point in a discussion.", example: "One advantage is that AI tools are available twenty-four hours a day." },
      { phrase: "One concern is...", meaning: "Used to present a worry or possible problem.", example: "One concern is that people may stop developing their own critical thinking." },
      { phrase: "It saves time, but...", meaning: "Used to balance a benefit with a limitation or risk.", example: "It saves time, but we still need to check whether the information is correct." }
    ],
    listeningScript: "Artificial intelligence has quietly become part of my everyday routine, and I suspect the same is true for most people. In the morning, my phone suggests the fastest route to work, filters my emails, and even recommends music based on what I listened to yesterday. At the office, I rely on AI tools to write first drafts of messages, organize my calendar, and summarize long reports. These tools are convenient and usually accurate, so my productivity has clearly improved. For students, AI can also help with brainstorming ideas, checking grammar, or explaining a difficult topic in simpler words. However, I also have some concerns. One concern is privacy, because many apps collect a huge amount of personal information, and we rarely read the conditions before accepting them. Another risk is dependence: if we rely on AI for every small decision, we may become less creative and less confident in our own judgment. In my opinion, AI is a useful tool when we use it in a balanced way. It saves time, but it should not replace human creativity, responsibility, or common sense. The real question is not whether AI will stay in our lives, but how wisely we will learn to use it.",
    listeningQuestions: [
      { q: "According to the speaker, what is one common use of AI at work?", options: ["Driving taxis for companies", "Writing messages and organizing tasks", "Building houses automatically"], answer: "Writing messages and organizing tasks" },
      { q: "What benefit of AI does the speaker mention?", options: ["It saves time and improves productivity", "It makes everything cheaper", "It eliminates all mistakes"], answer: "It saves time and improves productivity" },
      { q: "What concern does the speaker mention?", options: ["People may become too dependent on AI", "AI is too expensive for schools", "Students do not like technology"], answer: "People may become too dependent on AI" }
    ],
    speakingPrompt: "Mini Opinion Talk: Speak for 1-2 minutes answering the question 'Is artificial intelligence making our lives better or making us too dependent?' Include examples from your daily life, at least two benefits, one possible risk, and your personal opinion. Example: 'In my opinion, AI is making life easier because I rely on it for organizing my work, but one concern is privacy...'"
  },
  {
    id: "b2-l2",
    level: "B2",
    number: 62,
    title: "Digital Detox",
    iconName: "Sun",
    objective: "Talk about screen time, digital habits, and the benefits and challenges of taking a break from technology.",
    warmupQuestions: [
      "How much time do you usually spend on your phone every day?",
      "Which apps do you use the most, and when do you usually check them?",
      "Do you ever feel that you spend too much time online? Why?",
      "What do people usually do when they want to reduce their screen time?"
    ],
    vocabulary: [
      { word: "screen time", phonetics: "/ˈskriːn taɪm/", meaning: "The amount of time a person spends using a phone, computer, or TV.", example: "My screen time increased a lot when I started working from home." },
      { word: "notification", phonetics: "/ˌnoʊtɪfɪˈkeɪʃn/", meaning: "A message or alert from an app or device.", example: "I turned off notifications from social media so I could concentrate on my work." },
      { word: "distraction", phonetics: "/dɪˈstrækʃn/", meaning: "Something that takes your attention away from what you are doing.", example: "My phone is my biggest distraction when I am trying to study." },
      { word: "habit", phonetics: "/ˈhæbɪt/", meaning: "Something you do regularly, often without thinking.", example: "Checking my phone first thing in the morning became a habit I wanted to change." },
      { word: "mindful", phonetics: "/ˈmaɪndfl/", meaning: "Paying attention to what you are doing and how you feel.", example: "Being mindful during meals means enjoying the food and the conversation, not the screen." },
      { word: "overwhelmed", phonetics: "/ˌoʊvərˈwelmd/", meaning: "Feeling stressed because there is too much to deal with.", example: "With hundreds of unread messages, I started to feel completely overwhelmed." },
      { word: "disconnect", phonetics: "/ˌdɪskəˈnekt/", meaning: "To stop using digital devices for a period of time.", example: "On Sundays, I try to disconnect for a few hours and go for a walk instead." },
      { word: "balance", phonetics: "/ˈbæləns/", meaning: "A healthy mix between different activities or responsibilities.", example: "The goal is not to abandon technology, but to find a better balance." }
    ],
    expressions: [
      { phrase: "I spend too much time on...", meaning: "Used to admit that an activity takes more of your time than it should.", example: "I spend too much time on short videos before going to sleep." },
      { phrase: "I usually check my phone when...", meaning: "Used to describe the moments when you habitually look at your phone.", example: "I usually check my phone when I am waiting in line or having coffee." },
      { phrase: "One way to reduce screen time is...", meaning: "Used to suggest a practical strategy for using devices less.", example: "One way to reduce screen time is to keep your phone in another room while you work." },
      { phrase: "I find it difficult to disconnect because...", meaning: "Used to explain why switching off is hard for you.", example: "I find it difficult to disconnect because my job requires me to answer messages quickly." },
      { phrase: "A digital detox could help people...", meaning: "Used to describe a possible benefit of taking a break from technology.", example: "A digital detox could help people sleep better and feel less anxious." }
    ],
    listeningScript: "Last month, I decided to try a digital detox for one weekend because my screen time had become impossible to ignore. I noticed that I was checking my phone constantly: in the morning, during meals, before sleeping, and even while watching a movie with my family. Every notification felt urgent, and honestly, I felt distracted, tired, and a little overwhelmed. So, on Saturday morning, I turned off most notifications and left my phone in another room. At first, it felt strange. I kept reaching for my pocket and wanted to check my messages every few minutes, as if something important might happen without me. But after a few hours, something changed. I read a book without interruptions, went for a long walk, cooked lunch with my family, and had conversations that lasted much longer than usual. By Sunday evening, I felt calmer and more mindful, and I realized I did not need to stop using technology completely. I just needed better habits. Now, I avoid my phone during meals and keep it away from my bed at night. Small changes, I learned, can create a much healthier relationship with technology.",
    listeningQuestions: [
      { q: "Why did the speaker decide to try a digital detox?", options: ["They wanted to buy a new phone", "They felt distracted and tired from being online", "They had no internet connection at home"], answer: "They felt distracted and tired from being online" },
      { q: "What did the speaker do instead of using the phone?", options: ["Watched TV all day", "Read, went for walks, and spent time with family", "Worked longer hours"], answer: "Read, went for walks, and spent time with family" },
      { q: "What did the speaker realize after the weekend?", options: ["It is impossible to live without technology", "Technology is always bad", "Small changes can help create better digital habits"], answer: "Small changes can help create better digital habits" }
    ],
    speakingPrompt: "Personal Action Plan: Create a simple digital detox plan for one day and present it in 1-2 minutes. Include one app you would avoid, one habit you would change, one offline activity you would do, one possible difficulty, and one expected benefit. Example: 'One way to reduce screen time is to turn off notifications, and instead of scrolling at night, I would read a book...'"
  },
  {
    id: "b2-l3",
    level: "B2",
    number: 63,
    title: "Social Media Pressure",
    iconName: "Users",
    objective: "Talk about social media habits, online comparison, and how social media can affect confidence and daily life.",
    warmupQuestions: [
      "Which social media platforms do people use the most in your country?",
      "What kind of content do you usually see online?",
      "Do you think social media shows real life? Why or why not?",
      "Have you ever felt pressure because of something you saw online?"
    ],
    vocabulary: [
      { word: "social media", phonetics: "/ˈsoʊʃl ˈmiːdiə/", meaning: "Websites and apps where people share content and interact with others.", example: "Social media helps me stay in touch with friends who live in other countries." },
      { word: "comparison", phonetics: "/kəmˈpærɪsn/", meaning: "The act of thinking about how two people or things are similar or different.", example: "Constant comparison with other people can damage your self-esteem." },
      { word: "confidence", phonetics: "/ˈkɒnfɪdəns/", meaning: "The feeling that you are sure about yourself and your abilities.", example: "Speaking English in public has really increased her confidence." },
      { word: "pressure", phonetics: "/ˈpreʃər/", meaning: "A feeling that you must do something or be a certain way.", example: "Young people often feel pressure to look perfect in every photo." },
      { word: "highlight reel", phonetics: "/ˈhaɪlaɪt riːl/", meaning: "The best or most exciting moments of someone's life shown online.", example: "Remember that Instagram is a highlight reel, not a complete picture of real life." },
      { word: "validation", phonetics: "/ˌvælɪˈdeɪʃn/", meaning: "Approval or positive attention from other people.", example: "Some people post photos mainly because they are looking for validation." },
      { word: "unrealistic", phonetics: "/ˌʌnriːəˈlɪstɪk/", meaning: "Not realistic or not close to real life.", example: "Edited photos can create unrealistic expectations about beauty and success." },
      { word: "self-image", phonetics: "/ˌself ˈɪmɪdʒ/", meaning: "The way a person sees and thinks about themselves.", example: "Negative comments online can seriously affect a teenager's self-image." }
    ],
    expressions: [
      { phrase: "Social media can make people feel...", meaning: "Used to describe the emotional effect of social media.", example: "Social media can make people feel insecure when they compare themselves to influencers." },
      { phrase: "People often compare themselves to...", meaning: "Used to say who people measure their lives against.", example: "People often compare themselves to celebrities who have teams helping them look perfect." },
      { phrase: "One problem with social media is...", meaning: "Used to introduce a negative aspect of social media.", example: "One problem with social media is that it rewards appearance more than honesty." },
      { phrase: "It is important to remember that...", meaning: "Used to highlight a key idea or warning.", example: "It is important to remember that online life is edited and selected." },
      { phrase: "Online life is not always...", meaning: "Used to contrast social media images with reality.", example: "Online life is not always as happy or successful as it seems in photos." }
    ],
    listeningScript: "Social media is a normal part of daily life for many people. We use it to talk to friends, share moments, follow the news, and discover new ideas. Used well, it can connect us and even inspire us. However, social media can also create pressure. When people see perfect photos, exciting trips, successful careers, or happy relationships online, they may start comparing their own lives to what they see on the screen. The problem is that social media usually shows a highlight reel, not the full story. People post their best moments, not their boring days, difficult feelings, or personal problems. Another issue is validation: some people begin to measure their value by likes, comments, and followers, and that can slowly damage their confidence and self-image. A healthier relationship with social media starts with awareness. It is useful to ask yourself: how do I feel after using this app? Inspired and connected, or stressed, insecure, and tired? Social media is not always bad, but we need to use it with balance. Follow accounts that help you grow, take breaks when necessary, and remember that online life is not the same as real life.",
    listeningQuestions: [
      { q: "What do people often compare when they use social media?", options: ["Their lives, appearance, success, and relationships", "The prices of different phones", "The weather in different cities"], answer: "Their lives, appearance, success, and relationships" },
      { q: "What is one problem mentioned in the audio?", options: ["People may forget that online posts are often selected and edited", "Social media is only used by teenagers", "All online content is educational"], answer: "People may forget that online posts are often selected and edited" },
      { q: "What does the speaker suggest?", options: ["Stop using the internet completely", "Follow more accounts and post every day", "Be more aware of how social media makes you feel"], answer: "Be more aware of how social media makes you feel" }
    ],
    speakingPrompt: "Advice Talk: Give advice to someone who feels bad after using social media, speaking for 1-2 minutes. Include one reason they might feel pressured, one thing they should remember, one social media habit they could change, one positive way to use social media, and one final piece of advice. Example: 'It is important to remember that people only post their highlight reel, so try following accounts that inspire you instead of making you feel insecure...'"
  },
  {
    id: "b2-l4",
    level: "B2",
    number: 64,
    title: "Procrastination and Productivity",
    iconName: "Calendar",
    objective: "Talk about procrastination, productivity habits, distractions, and practical ways to manage time better.",
    warmupQuestions: [
      "Do you usually do important tasks early or leave them until the last minute?",
      "What kinds of tasks do people often procrastinate on?",
      "What distracts you the most when you need to focus?",
      "Do you think being busy always means being productive? Why or why not?"
    ],
    vocabulary: [
      { word: "procrastination", phonetics: "/prəˌkræstɪˈneɪʃn/", meaning: "The habit of delaying something that you need to do.", example: "Procrastination usually makes a task feel bigger and more stressful than it really is." },
      { word: "productivity", phonetics: "/ˌproʊdʌkˈtɪvəti/", meaning: "The ability to complete tasks efficiently and effectively.", example: "Real productivity is about progress on important tasks, not about being busy all day." },
      { word: "deadline", phonetics: "/ˈdedlaɪn/", meaning: "The final time or date when something must be finished.", example: "The deadline for the report is Friday, so I need to start writing today." },
      { word: "distraction", phonetics: "/dɪˈstrækʃn/", meaning: "Something that takes your attention away from what you are doing.", example: "Notifications are a constant distraction when I am trying to write." },
      { word: "priority", phonetics: "/praɪˈɒrəti/", meaning: "Something that is more important than other things.", example: "My biggest priority this week is preparing for my English exam." },
      { word: "focus", phonetics: "/ˈfoʊkəs/", meaning: "The ability to give your attention to one task or activity.", example: "It is easier to focus in a quiet room with my phone in another place." },
      { word: "avoid", phonetics: "/əˈvɔɪd/", meaning: "To stay away from something or choose not to do it.", example: "When a task feels difficult, my first reaction is to avoid it." },
      { word: "routine", phonetics: "/ruːˈtiːn/", meaning: "A regular way of doing things.", example: "A simple morning routine helps me start the day with more energy and focus." }
    ],
    expressions: [
      { phrase: "I usually procrastinate when...", meaning: "Used to describe the situations in which you delay tasks.", example: "I usually procrastinate when a task is big and I do not know where to start." },
      { phrase: "One thing that distracts me is...", meaning: "Used to name your main distraction.", example: "One thing that distracts me is checking messages every few minutes." },
      { phrase: "I work better when...", meaning: "Used to describe the conditions in which you are most productive.", example: "I work better when I have a clear plan and a quiet environment." },
      { phrase: "My biggest priority is...", meaning: "Used to identify your most important task or goal.", example: "My biggest priority is finishing the presentation before Thursday." },
      { phrase: "One way to stay focused is...", meaning: "Used to suggest a strategy for concentrating.", example: "One way to stay focused is to work for twenty-five minutes and then take a short break." }
    ],
    listeningScript: "I used to think procrastination meant being lazy, but now I see it differently. For me, procrastination usually happened when a task felt too big or unclear. If I had to write a long report or study for an important exam, I often felt overwhelmed before I even started. Instead of beginning the task, I checked my phone, cleaned my desk, watched videos, or did easier tasks that were not really important. The problem was that waiting made everything more stressful. The deadline got closer, the task still had to be done, and I had less time and more anxiety. One strategy that helped me was starting with one small step. Instead of saying, 'I need to finish the whole project,' I would say, 'I will work on this for ten minutes.' That made the task feel less difficult, and after starting, it was usually easier to continue. I also learned that motivation does not always come before action; sometimes action comes first, and motivation appears later. Now, I try to focus on progress, not perfection, because productivity is really about taking realistic steps and moving forward steadily.",
    listeningQuestions: [
      { q: "Why did the speaker often procrastinate?", options: ["They did not care about their work", "They felt overwhelmed by big tasks", "They had too much free time"], answer: "They felt overwhelmed by big tasks" },
      { q: "What strategy helped the speaker become more productive?", options: ["Working for many hours without breaks", "Starting with one small step", "Waiting until they felt motivated"], answer: "Starting with one small step" },
      { q: "What did the speaker learn about productivity?", options: ["Productivity is about doing everything perfectly", "Productivity means never taking breaks", "Productivity is about making steady progress"], answer: "Productivity is about making steady progress" }
    ],
    speakingPrompt: "Productivity Plan: Create a realistic productivity plan for someone who procrastinates and present it in 1-2 minutes. Include one task they often delay, one distraction they should reduce, one small first step, one routine they could create, and one reward or break they could use. Example: 'My biggest priority is studying for the exam, so one way to stay focused is to study for fifteen minutes at the same time every day, then watch an episode as a reward...'"
  },
  {
    id: "b2-l5",
    level: "B2",
    number: 65,
    title: "Decision Making",
    iconName: "MapPin",
    objective: "Talk about how people make decisions, deal with choices, and think about risks, regrets, and consequences.",
    warmupQuestions: [
      "Are you usually quick or slow when you need to make a decision?",
      "What was a difficult decision you had to make recently?",
      "Do you prefer making decisions alone or asking for advice?",
      "What can make a decision more stressful?"
    ],
    vocabulary: [
      { word: "decision", phonetics: "/dɪˈsɪʒn/", meaning: "A choice you make after thinking about different options.", example: "Choosing a university was one of the most important decisions of my life." },
      { word: "option", phonetics: "/ˈɒpʃn/", meaning: "One possible choice in a situation.", example: "We have two options: take the train tonight or drive tomorrow morning." },
      { word: "consequence", phonetics: "/ˈkɒnsɪkwəns/", meaning: "A result or effect of an action or decision.", example: "Before accepting the job, she thought carefully about the consequences for her family." },
      { word: "risk", phonetics: "/rɪsk/", meaning: "The possibility that something bad or unexpected may happen.", example: "Starting a business always involves some risk, but it can also bring great rewards." },
      { word: "regret", phonetics: "/rɪˈɡret/", meaning: "A sad feeling about something you did or did not do.", example: "My biggest regret is not traveling more when I was younger." },
      { word: "advice", phonetics: "/ədˈvaɪs/", meaning: "An opinion or suggestion about what someone should do.", example: "My father gave me good advice when I was choosing my career." },
      { word: "pressure", phonetics: "/ˈpreʃər/", meaning: "A feeling that you must do something quickly or in a certain way.", example: "Under pressure, people sometimes choose the first option just to finish the process." },
      { word: "confidence", phonetics: "/ˈkɒnfɪdəns/", meaning: "The feeling that you can trust yourself or your choice.", example: "With more experience, you gain confidence in your own decisions." }
    ],
    expressions: [
      { phrase: "I usually decide based on...", meaning: "Used to explain the criteria you use when choosing.", example: "I usually decide based on my values and the long-term consequences." },
      { phrase: "One option would be...", meaning: "Used to present a possible choice.", example: "One option would be to accept the job in another city and rent a small apartment." },
      { phrase: "The biggest risk is...", meaning: "Used to identify the most serious possible problem.", example: "The biggest risk is spending all my savings before the business starts making money." },
      { phrase: "I would ask for advice if...", meaning: "Used to say when you would look for someone else's opinion.", example: "I would ask for advice if the decision involved a lot of money or my family." },
      { phrase: "I might regret it if...", meaning: "Used to imagine a future feeling about a choice.", example: "I might regret it if I never try, even if the result is not perfect." }
    ],
    listeningScript: "I used to believe that making a good decision meant finding the perfect option. Because of that, I often overthought even small decisions. If I needed to choose a course, buy something expensive, or accept an invitation, I spent far too much time imagining every possible consequence. The problem was that overthinking did not always help; sometimes it only made me feel more confused and less confident. Now, when I need to make an important decision, I try to organize my thoughts by asking myself three questions: What are my options? What are the possible risks? And which choice is closer to my values? I also ask for advice when I need a different perspective, but I try not to let other people decide everything for me. One thing I have learned is that not every decision will be perfect. Sometimes we make the best choice possible with the information we have at the time, and that has to be enough. Even when a decision does not work out exactly as planned, it can teach us something useful for the future. Good decisions, I now think, are not about perfection; they are about learning, responsibility, and moving forward.",
    listeningQuestions: [
      { q: "What problem did the speaker have with decisions?", options: ["They made decisions too quickly", "They overthought even small decisions", "They never asked for advice"], answer: "They overthought even small decisions" },
      { q: "What helped the speaker make better decisions?", options: ["Thinking about values, risks, and realistic consequences", "Letting other people decide everything", "Choosing the easiest option every time"], answer: "Thinking about values, risks, and realistic consequences" },
      { q: "What did the speaker learn?", options: ["Every decision must be perfect", "Good decisions are always easy", "Some decisions are about learning, not being perfect"], answer: "Some decisions are about learning, not being perfect" }
    ],
    speakingPrompt: "Decision Scenario: Imagine you need to make an important decision. Choose one scenario — two job offers (one pays more, the other is better for your future), moving to another city that your family thinks is too risky, or continuing a course versus changing direction — and explain what you would do in 1-2 minutes. Include your decision, your main reason, one possible risk, who you would ask for advice, and what consequence you would accept. Example: 'I usually decide based on my long-term goals, so one option would be... The biggest risk is...'"
  },
  {
    id: "b2-l6",
    level: "B2",
    number: 66,
    title: "The Future of Work",
    iconName: "Home",
    objective: "Talk about remote work, technology, job changes, and the skills people may need in the future.",
    warmupQuestions: [
      "Do you prefer working or studying from home or in person? Why?",
      "What jobs do you think will change a lot in the future?",
      "How is technology already changing the way people work?",
      "What skills do you think will be important in the future?"
    ],
    vocabulary: [
      { word: "remote work", phonetics: "/rɪˈmoʊt wɜːrk/", meaning: "Working from home or another place outside the office.", example: "Remote work allows many people to live in smaller cities and still keep good jobs." },
      { word: "flexibility", phonetics: "/ˌfleksəˈbɪləti/", meaning: "The ability to change or adapt easily.", example: "Flexibility is important because companies and technologies change very quickly." },
      { word: "automation", phonetics: "/ˌɔːtəˈmeɪʃn/", meaning: "The use of machines or technology to do tasks automatically.", example: "Automation has changed factories, banks, and even customer service." },
      { word: "skill", phonetics: "/skɪl/", meaning: "An ability to do something well.", example: "Communication is a skill that will always be valuable, no matter the profession." },
      { word: "adapt", phonetics: "/əˈdæpt/", meaning: "To change your behavior or ideas for a new situation.", example: "Workers who adapt quickly usually find new opportunities more easily." },
      { word: "career", phonetics: "/kəˈrɪər/", meaning: "The work or profession someone does for a long time.", example: "During a long career, most people will need to learn new skills several times." },
      { word: "work-life balance", phonetics: "/ˌwɜːrk laɪf ˈbæləns/", meaning: "A healthy relationship between work responsibilities and personal life.", example: "Without clear limits, remote work can destroy your work-life balance." },
      { word: "job security", phonetics: "/dʒɒb sɪˈkjʊərəti/", meaning: "The feeling that your job is stable and not likely to disappear.", example: "Many people worry about job security when they hear about artificial intelligence." }
    ],
    expressions: [
      { phrase: "In the future, people may need to...", meaning: "Used to predict future skills or changes.", example: "In the future, people may need to change careers more than once in their lives." },
      { phrase: "Technology can help workers by...", meaning: "Used to explain a benefit of technology at work.", example: "Technology can help workers by doing repetitive tasks faster and with fewer errors." },
      { phrase: "One job that might change is...", meaning: "Used to give an example of a profession in transformation.", example: "One job that might change is customer service, because chatbots already answer simple questions." },
      { phrase: "Remote work can be good because...", meaning: "Used to present an advantage of working from home.", example: "Remote work can be good because it saves time and money on transportation." },
      { phrase: "A possible problem is...", meaning: "Used to introduce a disadvantage or challenge.", example: "A possible problem is that some workers feel isolated without colleagues around." }
    ],
    listeningScript: "The way people work is changing quickly. In many companies, remote work has become more common, and some employees now have more flexibility than before. For some people, working from home is positive because they save time, avoid long commutes, and have more control over their routine. However, remote work also has challenges. Some workers feel isolated, and others find it difficult to separate work time from personal time, which can damage their work-life balance. Technology is also changing the workplace. Automation and artificial intelligence can help companies complete repetitive tasks faster, making work more efficient, but this also creates concerns about job security. Some jobs may disappear or change, while new jobs may appear in areas we cannot fully imagine yet. Because of this, workers will need to keep learning throughout their careers. In the future, skills like communication, problem-solving, creativity, and the ability to adapt will be very important. The future of work is not only about technology; it is also about how people use technology in a smart and responsible way, and how companies respect the human side of work.",
    listeningQuestions: [
      { q: "What does the speaker say about remote work?", options: ["It will disappear soon", "It gives people more flexibility", "It is only useful for large companies"], answer: "It gives people more flexibility" },
      { q: "What concern does the speaker mention?", options: ["Some jobs may be replaced by automation", "People will stop learning new skills", "Offices will become more expensive"], answer: "Some jobs may be replaced by automation" },
      { q: "What skill does the speaker say will be important?", options: ["Memorizing information", "Adapting to change", "Avoiding technology"], answer: "Adapting to change" }
    ],
    speakingPrompt: "Future Job Profile: Imagine a job that may exist in the future and describe it in 1-2 minutes. Include the job title, what the person does, what skills they need, how technology helps them, and one possible challenge. Example: 'In the future, people may need to work with AI systems every day. One job that might change is... A possible problem is...'"
  },
  {
    id: "b2-l7",
    level: "B2",
    number: 67,
    title: "Job Interviews and Personal Branding",
    iconName: "Briefcase",
    objective: "Talk about job interviews, professional image, personal strengths, and how people present themselves at work.",
    warmupQuestions: [
      "Have you ever had a job interview or an interview for a course?",
      "What makes a job interview stressful?",
      "What do you think interviewers usually want to know?",
      "How can people make a good first impression?"
    ],
    vocabulary: [
      { word: "job interview", phonetics: "/dʒɒb ˈɪntərvjuː/", meaning: "A meeting where a company asks questions to decide if someone is right for a job.", example: "Before a job interview, it is essential to research the company." },
      { word: "candidate", phonetics: "/ˈkændɪdət/", meaning: "A person who applies for a job or position.", example: "The company interviewed five candidates before choosing the new manager." },
      { word: "strength", phonetics: "/streŋθ/", meaning: "A positive skill, quality, or ability.", example: "One of my strengths is staying calm when there is a problem to solve." },
      { word: "weakness", phonetics: "/ˈwiːknəs/", meaning: "Something a person needs to improve.", example: "Talking about a weakness honestly shows self-awareness and maturity." },
      { word: "experience", phonetics: "/ɪkˈspɪəriəns/", meaning: "Knowledge or skills gained from work, study, or life.", example: "I have experience working with children and organizing school events." },
      { word: "personal branding", phonetics: "/ˈpɜːrsənl ˈbrændɪŋ/", meaning: "The way a person presents their skills, values, and professional image.", example: "Personal branding is not about pretending; it is about showing your value clearly." },
      { word: "first impression", phonetics: "/fɜːrst ɪmˈpreʃn/", meaning: "The first opinion someone forms about another person.", example: "Arriving on time and smiling helps you make a good first impression." },
      { word: "confidence", phonetics: "/ˈkɒnfɪdəns/", meaning: "The feeling that you can trust yourself and your abilities.", example: "Preparation gives candidates confidence to answer questions naturally." }
    ],
    expressions: [
      { phrase: "One of my strengths is...", meaning: "Used to present a positive quality about yourself.", example: "One of my strengths is communicating clearly with different kinds of people." },
      { phrase: "I have experience in...", meaning: "Used to describe your professional background.", example: "I have experience in teaching, customer service, and organizing projects." },
      { phrase: "I would describe myself as...", meaning: "Used to summarize your personality or professional style.", example: "I would describe myself as organized, curious, and responsible." },
      { phrase: "A good candidate should...", meaning: "Used to say what an ideal candidate does or shows.", example: "A good candidate should prepare examples that prove their skills." },
      { phrase: "To make a good impression, people should...", meaning: "Used to give advice about presenting yourself well.", example: "To make a good impression, people should listen carefully and answer honestly." }
    ],
    listeningScript: "Preparing for a job interview is not only about memorizing answers. Many candidates try to prepare perfect sentences, but during the interview they may sound nervous or unnatural, as if they were reading a text. A better strategy is to understand your own experience, strengths, and goals. When you know what you want to communicate, it is much easier to answer questions clearly and naturally. This is connected to personal branding. Personal branding is not about pretending to be someone different; it is about showing your skills, values, and professional image in a clear and honest way. For example, if you say that you are organized, it is useful to give a real example: you could talk about a project you planned, a problem you solved, or a responsibility you managed. It is also important to talk about weaknesses carefully. A good answer shows self-awareness and a desire to improve, not fear or excuses. In the end, interviewers usually want to understand three things: what you can do, how you think, and whether you would be a good fit for the team. A strong candidate is prepared, honest, and able to explain their value with real examples.",
    listeningQuestions: [
      { q: "What does the speaker say many candidates do before interviews?", options: ["They prepare perfect answers but forget to sound natural", "They refuse to talk about their experience", "They avoid researching the company"], answer: "They prepare perfect answers but forget to sound natural" },
      { q: "What is one important part of personal branding?", options: ["Pretending to be someone different", "Showing your skills, values, and professional image clearly", "Talking only about your salary expectations"], answer: "Showing your skills, values, and professional image clearly" },
      { q: "What does the speaker suggest candidates should do?", options: ["Memorize every answer word by word", "Be honest and give real examples", "Avoid talking about weaknesses"], answer: "Be honest and give real examples" }
    ],
    speakingPrompt: "Interview Practice: Answer one interview question as if you were in a real job interview — 'Tell me about yourself', 'What are your main strengths?', or 'Describe a challenge you had and how you solved it' — speaking for 1-2 minutes. Include a clear answer, one real or realistic example, a professional tone, one strength or skill, and a confident ending. Example: 'I would describe myself as organized and communicative. One of my strengths is... I have experience in...'"
  },
  {
    id: "b2-l8",
    level: "B2",
    number: 68,
    title: "Learning Skills for the Future",
    iconName: "BookOpen",
    objective: "Talk about learning, future skills, communication, critical thinking, and how people can keep improving in a changing world.",
    warmupQuestions: [
      "What is one skill you would like to learn in the future?",
      "Do you prefer learning alone, with a teacher, or in a group?",
      "What makes learning something new difficult?",
      "Why do people need to keep learning throughout life?"
    ],
    vocabulary: [
      { word: "lifelong learning", phonetics: "/ˈlaɪflɒŋ ˈlɜːrnɪŋ/", meaning: "The habit of continuing to learn new things throughout life.", example: "Lifelong learning is essential because the job market changes so quickly." },
      { word: "critical thinking", phonetics: "/ˈkrɪtɪkl ˈθɪŋkɪŋ/", meaning: "The ability to analyze information and make careful judgments.", example: "Critical thinking helps us identify fake news and weak arguments." },
      { word: "communication", phonetics: "/kəˌmjuːnɪˈkeɪʃn/", meaning: "The ability to share ideas clearly with other people.", example: "Good communication is necessary in almost every profession today." },
      { word: "adaptability", phonetics: "/əˌdæptəˈbɪləti/", meaning: "The ability to change and respond well to new situations.", example: "Adaptability helped her succeed when the company changed its whole system." },
      { word: "problem-solving", phonetics: "/ˈprɒbləm ˌsɒlvɪŋ/", meaning: "The ability to find solutions to difficult situations.", example: "Employers value problem-solving because unexpected challenges appear every week." },
      { word: "curiosity", phonetics: "/ˌkjʊəriˈɒsəti/", meaning: "The desire to learn, ask questions, and discover new things.", example: "Curiosity makes learning feel like an adventure instead of an obligation." },
      { word: "feedback", phonetics: "/ˈfiːdbæk/", meaning: "Comments or advice that help someone improve.", example: "Honest feedback from my teacher helped me improve my pronunciation." },
      { word: "mindset", phonetics: "/ˈmaɪndset/", meaning: "The way a person thinks about learning, challenges, and growth.", example: "With a growth mindset, mistakes become information, not failure." }
    ],
    expressions: [
      { phrase: "One skill I want to develop is...", meaning: "Used to name a skill you intend to improve.", example: "One skill I want to develop is public speaking, because it will help my career." },
      { phrase: "In the future, people will need to...", meaning: "Used to predict necessary future abilities.", example: "In the future, people will need to learn continuously and work with new technologies." },
      { phrase: "Learning becomes easier when...", meaning: "Used to describe conditions that help learning.", example: "Learning becomes easier when you practice a little every day and get feedback." },
      { phrase: "Feedback can help people...", meaning: "Used to explain the value of receiving comments and advice.", example: "Feedback can help people notice mistakes they cannot see by themselves." },
      { phrase: "A growth mindset means...", meaning: "Used to define a positive attitude toward learning and challenges.", example: "A growth mindset means believing that abilities can improve with effort and practice." }
    ],
    listeningScript: "In the past, many people believed that education happened mainly at school or university. After that, they expected to use the same knowledge for many years, sometimes for their whole career. Today, this idea is changing. Technology, work, and society are changing quickly, so learning has become a lifelong process. For the future, people will need more than technical knowledge. They will also need human skills, such as communication, problem-solving, creativity, and adaptability. Critical thinking will also be very important. With so much information online, people need to compare sources, check facts, and think carefully before accepting something as true. Another important part of learning is feedback. Feedback can be uncomfortable sometimes, but it helps people notice what they can improve and continue developing their skills. A good learner is not someone who knows everything. A good learner is someone who stays curious, asks questions, practices regularly, and learns from mistakes instead of giving up. In a changing world, the ability to keep learning may be one of the most important skills of all, because knowledge changes, but curiosity and a growth mindset can guide us for life.",
    listeningQuestions: [
      { q: "What does the speaker say about learning?", options: ["It should stop after school or university", "It is becoming a lifelong process", "It is only useful for young people"], answer: "It is becoming a lifelong process" },
      { q: "Which skill does the speaker mention as important?", options: ["Critical thinking", "Memorizing every detail", "Avoiding feedback"], answer: "Critical thinking" },
      { q: "What does the speaker say about feedback?", options: ["It should always be ignored", "It can help people improve", "It is only useful for teachers"], answer: "It can help people improve" }
    ],
    speakingPrompt: "Future Skills Plan: Create a simple plan to develop one useful skill for the future and present it in 1-2 minutes. Include the skill you want to develop, why it is important, how you would practice it, what difficulty you might face, and how it could help you in the future. Example: 'One skill I want to develop is critical thinking. Learning becomes easier when I read different sources and compare them, and feedback can help people see their weak points...'"
  },
  {
    id: "b2-l9",
    level: "B2",
    number: 69,
    title: "Dealing with Feedback",
    iconName: "Heart",
    objective: "Talk about feedback, criticism, improvement, and how people can respond to comments in a positive and professional way.",
    warmupQuestions: [
      "Do you usually like receiving feedback? Why or why not?",
      "When was the last time someone gave you useful feedback?",
      "What is the difference between feedback and criticism?",
      "How do people sometimes react when they receive negative feedback?"
    ],
    vocabulary: [
      { word: "feedback", phonetics: "/ˈfiːdbæk/", meaning: "Comments or advice about someone's work, behavior, or performance.", example: "The feedback I received on my presentation helped me organize my ideas better." },
      { word: "criticism", phonetics: "/ˈkrɪtɪsɪzəm/", meaning: "Comments that point out problems or things that need improvement.", example: "Constructive criticism focuses on the work, not on the person." },
      { word: "improvement", phonetics: "/ɪmˈpruːvmənt/", meaning: "The process of becoming better at something.", example: "Small, consistent practice leads to real improvement over time." },
      { word: "defensive", phonetics: "/dɪˈfensɪv/", meaning: "Reacting as if you are being attacked or blamed.", example: "When we feel defensive, it is hard to listen to what the other person is saying." },
      { word: "constructive", phonetics: "/kənˈstrʌktɪv/", meaning: "Useful and focused on helping someone improve.", example: "Constructive feedback includes examples and suggestions, not just complaints." },
      { word: "performance", phonetics: "/pərˈfɔːrməns/", meaning: "How well someone does a task, job, or activity.", example: "Regular feedback can improve a team's performance significantly." },
      { word: "reaction", phonetics: "/riˈækʃn/", meaning: "The way someone responds to a situation or comment.", example: "My first reaction to criticism is usually emotional, so I try to pause first." },
      { word: "growth", phonetics: "/ɡroʊθ/", meaning: "The process of learning, developing, and becoming better.", example: "Professional growth often begins with honest feedback." }
    ],
    expressions: [
      { phrase: "The feedback I received was...", meaning: "Used to report comments someone gave you.", example: "The feedback I received was that my speaking is clear, but my answers could be longer." },
      { phrase: "At first, I felt...", meaning: "Used to describe your initial emotional reaction.", example: "At first, I felt embarrassed, but later I understood the comment was useful." },
      { phrase: "Constructive feedback can help people...", meaning: "Used to explain the benefit of well-given feedback.", example: "Constructive feedback can help people grow without feeling attacked." },
      { phrase: "One thing I could improve is...", meaning: "Used to identify an area for your own development.", example: "One thing I could improve is organizing my tasks before starting the week." },
      { phrase: "A good way to respond is...", meaning: "Used to suggest a positive reaction to feedback.", example: "A good way to respond is to thank the person and ask for a specific example." }
    ],
    listeningScript: "Receiving feedback can be difficult, especially when it is about something important to us, like our work, our studies, or our language learning. In the past, I often became defensive when someone gave me feedback. Even if the person was trying to help, I sometimes felt embarrassed or criticized, and my first reaction was to protect myself instead of listening. For example, if a teacher said my presentation needed more structure, I immediately wanted to explain why I had done it that way. I was listening to defend myself, not to improve. Over time, I learned to pause before reacting. Now, when I receive feedback, I try to ask myself: is there something useful here? What can I learn from this? Specific feedback is usually more helpful than general comments. For example, 'Your introduction was too long' is more useful than 'That was not good,' because it tells you exactly what to change. I also think it is okay to ask questions, such as 'Could you give me an example?' or 'What should I do differently next time?' Feedback is not always easy to hear, but when it is specific and constructive, it can help us grow, improve our performance, and become more aware of our habits.",
    listeningQuestions: [
      { q: "How did the speaker usually react to feedback in the past?", options: ["They accepted it calmly every time", "They became defensive and uncomfortable", "They ignored all feedback completely"], answer: "They became defensive and uncomfortable" },
      { q: "What helped the speaker deal with feedback better?", options: ["Asking questions and focusing on improvement", "Avoiding people who gave feedback", "Explaining why every comment was wrong"], answer: "Asking questions and focusing on improvement" },
      { q: "What does the speaker say about feedback?", options: ["It is always personal", "It can be useful when it is specific and constructive", "It should only come from managers"], answer: "It can be useful when it is specific and constructive" }
    ],
    speakingPrompt: "Feedback Response Practice: Imagine someone gives you feedback. Choose one situation — your teacher says your speaking is clear but you need to give longer answers; your manager says your work is good but you need to organize your tasks better; or a friend says you sometimes interrupt people during conversations — and respond in a positive way for 1-2 minutes. Include your first reaction, one question you could ask, one thing you could improve, a positive response, and one action you would take next. Example: 'At first, I felt a little defensive, but a good way to respond is to say thank you and ask for an example. One thing I could improve is...'"
  },
  {
    id: "b2-l10",
    level: "B2",
    number: 70,
    title: "Career Changes",
    iconName: "Plane",
    objective: "Talk about career changes, new opportunities, fear of starting again, and how people decide to change direction professionally.",
    warmupQuestions: [
      "Do you think it is common for people to change careers today?",
      "Why do some people want to change their career?",
      "What can make a career change difficult?",
      "Would you prefer a stable job or a job that gives you more purpose?"
    ],
    vocabulary: [
      { word: "career change", phonetics: "/kəˈrɪər tʃeɪndʒ/", meaning: "The decision to move from one type of work or profession to another.", example: "A career change at forty is more common today than it was in the past." },
      { word: "opportunity", phonetics: "/ˌɒpərˈtuːnəti/", meaning: "A chance to do something new or useful.", example: "Changing careers can open the door to opportunities you never imagined." },
      { word: "stability", phonetics: "/stəˈbɪləti/", meaning: "A situation that feels safe, secure, and not likely to change suddenly.", example: "Many people stay in jobs they dislike because they value stability." },
      { word: "purpose", phonetics: "/ˈpɜːrpəs/", meaning: "A strong reason or meaning behind what someone does.", example: "She left banking because she wanted work with more purpose." },
      { word: "risk", phonetics: "/rɪsk/", meaning: "The possibility that something difficult or negative may happen.", example: "Every career change involves risk, especially at the beginning." },
      { word: "transferable skills", phonetics: "/trænsˈfɜːrəbl skɪlz/", meaning: "Skills that can be used in different jobs or areas.", example: "Communication and organization are transferable skills in almost any profession." },
      { word: "restart", phonetics: "/ˌriːˈstɑːrt/", meaning: "To begin again after stopping or changing direction.", example: "It can be scary to restart, but experience is never wasted." },
      { word: "comfort zone", phonetics: "/ˈkʌmfərt zoʊn/", meaning: "A situation where someone feels safe and familiar, but may not grow much.", example: "Leaving your comfort zone is uncomfortable, but it is where growth happens." }
    ],
    expressions: [
      { phrase: "I think people change careers because...", meaning: "Used to explain the reasons behind career changes.", example: "I think people change careers because their goals and values change over time." },
      { phrase: "One risk of changing careers is...", meaning: "Used to identify a possible difficulty of a career change.", example: "One risk of changing careers is earning less money in the first years." },
      { phrase: "A transferable skill could be...", meaning: "Used to give an example of a skill useful in different jobs.", example: "A transferable skill could be problem-solving, which every company needs." },
      { phrase: "It can be difficult to restart because...", meaning: "Used to explain why beginning again is hard.", example: "It can be difficult to restart because you may feel like a beginner again." },
      { phrase: "A meaningful career should...", meaning: "Used to describe what makes work feel worthwhile.", example: "A meaningful career should offer both stability and a sense of purpose." }
    ],
    listeningScript: "A few years ago, I started thinking seriously about changing careers. I had a stable job, and from the outside, everything looked fine. But inside, I felt that my work no longer matched my goals or the kind of life I wanted to build. At first, the idea of changing careers was scary. I worried about money, time, and what other people would think. I also asked myself, 'What if I start again and fail?' Instead of quitting immediately, I decided to make a plan. I researched the new area, talked to people who already worked in it, and looked carefully at the skills I already had. That helped me see that I was not starting from zero. Some skills, like communication, organization, problem-solving, and working with people, could be useful in many different careers. Changing careers was not easy, but it became less frightening when I broke the process into small steps and left my comfort zone gradually. I learned that starting again does not mean losing everything. Sometimes it means using what you already know in a new direction, with more purpose and more energy than before.",
    listeningQuestions: [
      { q: "Why did the speaker start thinking about changing careers?", options: ["They wanted to avoid working completely", "They felt their job no longer matched their goals", "They wanted to copy a friend's decision"], answer: "They felt their job no longer matched their goals" },
      { q: "What helped the speaker feel more prepared?", options: ["Ignoring all risks", "Identifying transferable skills and making a plan", "Quitting immediately without thinking"], answer: "Identifying transferable skills and making a plan" },
      { q: "What did the speaker learn?", options: ["Changing careers is always easy", "A career change can be scary but also possible", "People should never change careers"], answer: "A career change can be scary but also possible" }
    ],
    speakingPrompt: "Career Change Plan: Imagine someone wants to change careers. Create a simple plan to help them and present it in 1-2 minutes. Include the career they want to leave, the new career they want to try, one reason for the change, two transferable skills they already have, and one first step they should take. Example: 'I think people change careers because they want more purpose. One risk of changing careers is instability at the beginning, but a transferable skill could be communication, so the first step would be researching the new area...'"
  },
  // C1 (10 book lessons, full A1 standard)
{
  "id": "b2-l11",
  "level": "B2",
  "number": 71,
  "title": "Negotiating a Raise",
  "iconName": "TrendingUp",
  "objective": "Prepare evidence of your value, negotiate a salary increase politely but firmly, and respond to objections and counteroffers.",
  "warmupQuestions": [
    "When do you think an employee deserves a raise: after a certain time, or only after clear results?",
    "Why do many Brazilians feel uncomfortable asking their boss for more money?",
    "What evidence could you show to prove that your work has become more valuable?",
    "If your company said no to a raise, what alternatives would you accept instead?"
  ],
  "vocabulary": [
    {
      "word": "raise",
      "phonetics": "/reɪz/",
      "meaning": "aumento de salário",
      "example": "After two years without a raise, Marina decided to talk to her manager."
    },
    {
      "word": "counteroffer",
      "phonetics": "/ˈkaʊntərˌɔːfər/",
      "meaning": "contraproposta",
      "example": "The company rejected my request but made a counteroffer of a smaller increase in six months."
    },
    {
      "word": "achievement",
      "phonetics": "/əˈtʃiːvmənt/",
      "meaning": "conquista, realização",
      "example": "Her biggest achievement this year was reducing delivery delays by thirty percent."
    },
    {
      "word": "market rate",
      "phonetics": "/ˈmɑːrkɪt reɪt/",
      "meaning": "salário praticado pelo mercado",
      "example": "Before the meeting, he researched the market rate for experienced sales representatives in São Paulo."
    },
    {
      "word": "justify",
      "phonetics": "/ˈdʒʌstɪfaɪ/",
      "meaning": "justificar, fundamentar",
      "example": "Numbers help justify a raise much better than personal expenses do."
    },
    {
      "word": "budget",
      "phonetics": "/ˈbʌdʒɪt/",
      "meaning": "orçamento",
      "example": "My manager said the department budget was already closed for this semester."
    },
    {
      "word": "benefit",
      "phonetics": "/ˈbenɪfɪt/",
      "meaning": "benefício (vale, plano de saúde etc.)",
      "example": "A better health plan is a benefit that matters as much as salary to many workers."
    },
    {
      "word": "deadline",
      "phonetics": "/ˈdedlaɪn/",
      "meaning": "prazo final",
      "example": "We agreed on a deadline to review my salary again in March."
    }
  ],
  "expressions": [
    {
      "phrase": "Based on my results, I would like to discuss...",
      "meaning": "Usado para abrir a conversa apoiando-se em resultados concretos.",
      "example": "Based on my results this year, I would like to discuss an adjustment to my salary."
    },
    {
      "phrase": "The market rate for this position is...",
      "meaning": "Usado para citar quanto o mercado paga pela função.",
      "example": "The market rate for this position in Recife is about twenty percent higher than my current salary."
    },
    {
      "phrase": "I understand the budget is tight, however...",
      "meaning": "Usado para reconhecer a dificuldade da empresa e manter o pedido.",
      "example": "I understand the budget is tight, however, my responsibilities have doubled since January."
    },
    {
      "phrase": "Would you be open to...?",
      "meaning": "Usado para propor uma alternativa de forma educada.",
      "example": "Would you be open to a smaller increase now and another review in six months?"
    },
    {
      "phrase": "Can we put that in writing?",
      "meaning": "Usado para pedir que o acordo seja registrado por escrito.",
      "example": "That sounds fair. Can we put that in writing so we both have the dates clear?"
    }
  ],
  "listeningScript": "Many Brazilians work for years without asking for a raise, not because they are satisfied, but because they are afraid of sounding ungrateful. In a country where jobs can be unstable, silence feels safer than negotiation. However, I believe asking for a raise is not begging; it is a professional conversation about value. The mistake is to base the request only on personal needs, such as rent, school fees, or the rising price of food. Those costs are real, especially with inflation, but companies respond better to evidence. If you increased sales, trained new colleagues, solved problems, or took on responsibilities beyond your contract, those achievements deserve recognition. Before the meeting, research the market rate for your position in your city, because data gives you confidence and prevents unrealistic demands. During the conversation, stay calm, present results, and listen carefully to objections about the budget. If the answer is no, do not end the discussion there. Ask what goals would justify an increase and agree on a deadline for a new review. A raise may not come immediately, but a clear plan changes your position. In the end, negotiation is a skill, and like any skill, it improves when we practice it with preparation and respect.",
  "listeningQuestions": [
    {
      "q": "Why do many Brazilians avoid asking for a raise, according to the speaker?",
      "options": [
        "They are completely satisfied with their salaries",
        "They fear sounding ungrateful in an unstable job market",
        "Brazilian law forbids salary negotiations"
      ],
      "answer": "They fear sounding ungrateful in an unstable job market"
    },
    {
      "q": "What should a raise request be based on, in the speaker's opinion?",
      "options": [
        "Personal expenses such as rent and food",
        "Evidence of results and extra responsibilities",
        "How long the employee has known the boss"
      ],
      "answer": "Evidence of results and extra responsibilities"
    },
    {
      "q": "What does the speaker recommend if the company says no?",
      "options": [
        "Quit immediately and look for another job",
        "Accept the answer and never mention it again",
        "Agree on goals and a deadline for a new review"
      ],
      "answer": "Agree on goals and a deadline for a new review"
    }
  ],
  "speakingPrompt": "Negotiation Mission: You are an employee who has worked at a company in Fortaleza for three years, trained two new colleagues, and increased your team's results by 25%, but your salary has not changed. Your teacher plays your manager, who says the budget is tight and offers only a 3% increase. Negotiate for at least 10%, using your achievements and the market rate. If you cannot reach 10% now, secure a written counteroffer with extra benefits or a review deadline within six months. End the conversation by summarizing the final agreement clearly."
},
{
  "id": "b2-l12",
  "level": "B2",
  "number": 72,
  "title": "Rent vs. Buy",
  "iconName": "Home",
  "objective": "Compare renting and buying a home in Brazil, weighing financing costs, flexibility, stability, and long-term plans.",
  "warmupQuestions": [
    "In your family, is owning a house seen as a dream, a duty, or an unnecessary pressure?",
    "What are the biggest advantages of renting in a Brazilian city today?",
    "How do high interest rates change the decision to finance an apartment?",
    "At what point in life does buying a home start to make sense for you?"
  ],
  "vocabulary": [
    {
      "word": "mortgage",
      "phonetics": "/ˈmɔːrɡɪdʒ/",
      "meaning": "financiamento imobiliário",
      "example": "Their mortgage will take twenty-five years to pay off completely."
    },
    {
      "word": "down payment",
      "phonetics": "/daʊn ˈpeɪmənt/",
      "meaning": "entrada (valor inicial)",
      "example": "Saving for the down payment took the couple almost four years."
    },
    {
      "word": "interest rate",
      "phonetics": "/ˈɪntrəst reɪt/",
      "meaning": "taxa de juros",
      "example": "When the interest rate rises, the monthly payment becomes much heavier."
    },
    {
      "word": "landlord",
      "phonetics": "/ˈlændlɔːrd/",
      "meaning": "proprietário que aluga o imóvel",
      "example": "Our landlord agreed to fix the roof before the rainy season."
    },
    {
      "word": "flexibility",
      "phonetics": "/ˌfleksəˈbɪləti/",
      "meaning": "flexibilidade, liberdade de mudar",
      "example": "Renting gives young professionals flexibility to move for a better job."
    },
    {
      "word": "property",
      "phonetics": "/ˈprɑːpərti/",
      "meaning": "imóvel, propriedade",
      "example": "Property prices near the metro station have risen quickly."
    },
    {
      "word": "maintenance",
      "phonetics": "/ˈmeɪntənəns/",
      "meaning": "manutenção, conservação",
      "example": "Homeowners must pay for maintenance, taxes, and insurance themselves."
    },
    {
      "word": "long-term",
      "phonetics": "/ˌlɔːŋ ˈtɜːrm/",
      "meaning": "de longo prazo",
      "example": "Buying usually makes more sense as a long-term decision, not a short one."
    }
  ],
  "expressions": [
    {
      "phrase": "On the one hand... on the other hand...",
      "meaning": "Usado para apresentar os dois lados de uma decisão.",
      "example": "On the one hand, renting is flexible; on the other hand, the money never becomes yours."
    },
    {
      "phrase": "It depends on...",
      "meaning": "Usado para mostrar que a resposta varia conforme a situação.",
      "example": "It depends on how long you plan to stay in the same city."
    },
    {
      "phrase": "In the long run...",
      "meaning": "Usado para falar das consequências ao longo do tempo.",
      "example": "In the long run, a house can become security for the whole family."
    },
    {
      "phrase": "The monthly payment would be...",
      "meaning": "Usado para apresentar o valor da parcela ou do aluguel.",
      "example": "The monthly payment would be almost half of our combined income."
    },
    {
      "phrase": "I would rather... than...",
      "meaning": "Usado para expressar preferência entre duas opções.",
      "example": "I would rather rent near my work than buy far away and spend hours in traffic."
    }
  ],
  "listeningScript": "In Brazil, owning a home is still treated as proof that you have succeeded in life. Parents often repeat that rent is money thrown away, and many young couples feel pressure to buy before they are ready. I understand the emotional side: a house offers stability, freedom to renovate, and protection against a landlord who may ask you to leave. But the financial reality is more complicated. With high interest rates, a mortgage can cost two or three times the price of the property over thirty years. Add taxes, insurance, condominium fees, and maintenance, and the monthly payment may leave no room for emergencies or investment. Renting, meanwhile, offers flexibility. If a better job appears in another city, you can move without selling anything. The money saved on a down payment can also be invested while you decide where you truly want to live. In my opinion, neither choice is universally correct. Buying makes sense when you have stable income, plan to stay for many years, and find a fair price. Renting is wiser when your career, family, or city may still change. The real mistake is deciding based on social pressure instead of numbers and honest long-term plans.",
  "listeningQuestions": [
    {
      "q": "How is owning a home often seen in Brazil, according to the speaker?",
      "options": [
        "As proof of success in life",
        "As a risky and unusual choice",
        "As something only for retired people"
      ],
      "answer": "As proof of success in life"
    },
    {
      "q": "What financial problem of buying does the speaker emphasize?",
      "options": [
        "Houses lose value every year in Brazil",
        "High interest can make a mortgage cost two or three times the property price",
        "Banks refuse to finance young couples"
      ],
      "answer": "High interest can make a mortgage cost two or three times the property price"
    },
    {
      "q": "When does the speaker think renting is the wiser choice?",
      "options": [
        "When your career, family, or city may still change",
        "When you have a very stable income",
        "When you plan to stay in one place for decades"
      ],
      "answer": "When your career, family, or city may still change"
    }
  ],
  "speakingPrompt": "Decision Mission: You and your partner have saved R$80,000 and must choose between renting a two-bedroom apartment near work for R$1,800 a month or financing a similar apartment with a monthly payment of R$2,600 for 30 years. Your teacher plays your partner, who strongly wants to buy because rent feels like wasted money. Present the numbers, discuss flexibility, stability, interest, and maintenance, and negotiate a final decision together. You must reach one clear agreement and justify it with at least three arguments."
},
{
  "id": "b2-l13",
  "level": "B2",
  "number": 73,
  "title": "The Four-Day Workweek",
  "iconName": "CalendarClock",
  "objective": "Argue for and against a four-day workweek, discussing productivity, well-being, costs, and different types of jobs.",
  "warmupQuestions": [
    "If you had every Friday free, what would you actually do with that time?",
    "Do you believe people can do five days of work in four? Why or why not?",
    "Which Brazilian jobs could adopt a four-day week easily, and which could not?",
    "Would you accept a small salary reduction in exchange for one extra day off?"
  ],
  "vocabulary": [
    {
      "word": "productivity",
      "phonetics": "/ˌproʊdʌkˈtɪvəti/",
      "meaning": "produtividade",
      "example": "Shorter weeks sometimes increase productivity because people waste less time in meetings."
    },
    {
      "word": "burnout",
      "phonetics": "/ˈbɜːrnaʊt/",
      "meaning": "esgotamento profissional",
      "example": "Constant overtime is one of the main causes of burnout among teachers and nurses."
    },
    {
      "word": "workload",
      "phonetics": "/ˈwɜːrkloʊd/",
      "meaning": "carga de trabalho",
      "example": "A four-day week fails if the workload stays exactly the same."
    },
    {
      "word": "trial period",
      "phonetics": "/ˈtraɪəl ˈpɪriəd/",
      "meaning": "período de teste",
      "example": "The company tested the new schedule during a six-month trial period."
    },
    {
      "word": "shift",
      "phonetics": "/ʃɪft/",
      "meaning": "turno de trabalho",
      "example": "Hospital staff work in shifts, so schedules need careful planning."
    },
    {
      "word": "commute",
      "phonetics": "/kəˈmjuːt/",
      "meaning": "deslocamento casa-trabalho",
      "example": "One less commute per week saves money and reduces traffic in big cities."
    },
    {
      "word": "well-being",
      "phonetics": "/ˌwel ˈbiːɪŋ/",
      "meaning": "bem-estar",
      "example": "Rest, family time, and exercise all improve employees' well-being."
    },
    {
      "word": "deadline pressure",
      "phonetics": "/ˈdedlaɪn ˈpreʃər/",
      "meaning": "pressão dos prazos",
      "example": "Compressing five days into four can increase deadline pressure instead of reducing stress."
    }
  ],
  "expressions": [
    {
      "phrase": "The evidence suggests that...",
      "meaning": "Usado para apresentar dados ou pesquisas como apoio.",
      "example": "The evidence suggests that rested employees make fewer mistakes."
    },
    {
      "phrase": "It would not work for...",
      "meaning": "Usado para apontar onde uma ideia não se aplica.",
      "example": "It would not work for emergency services without hiring more staff."
    },
    {
      "phrase": "A possible compromise would be...",
      "meaning": "Usado para propor um meio-termo.",
      "example": "A possible compromise would be one free Friday every two weeks."
    },
    {
      "phrase": "In theory... but in practice...",
      "meaning": "Usado para contrastar a ideia com a realidade.",
      "example": "In theory, meetings would become shorter, but in practice old habits are hard to change."
    },
    {
      "phrase": "The real question is whether...",
      "meaning": "Usado para focar no ponto central do debate.",
      "example": "The real question is whether companies will reduce the workload or just compress it."
    }
  ],
  "listeningScript": "The four-day workweek sounds like a dream, especially in Brazilian cities where commuting can steal two or three hours a day. Supporters argue that rested workers are more focused, make fewer mistakes, and stay in their jobs longer. Trials in several countries have shown that productivity can remain stable, or even rise, when meetings become shorter and distractions are reduced. An extra day also means time for family, health, study, and rest, which could reduce burnout and medical leave. Critics, however, ask a fair question: who pays for this change? A software company may reorganize tasks easily, but a hospital, supermarket, or bus company cannot simply close on Fridays. Those services would need more employees working in shifts, which increases costs. There is also the risk of compression: if the workload stays the same, four intense days may create more stress than five normal ones. In my view, Brazil should test the model seriously, but not impose it blindly on every sector. Companies could begin with trial periods, measure results honestly, and adapt schedules to each reality. Work should support life, not consume it, but a good reform must protect both employees' well-being and the services society depends on every day.",
  "listeningQuestions": [
    {
      "q": "What benefit of a four-day week do supporters mention?",
      "options": [
        "Employees would accept lower salaries",
        "Rested workers are more focused and make fewer mistakes",
        "Companies could close completely on Fridays"
      ],
      "answer": "Rested workers are more focused and make fewer mistakes"
    },
    {
      "q": "Why is the model harder for hospitals and supermarkets?",
      "options": [
        "Their employees dislike days off",
        "They cannot simply close and would need more staff in shifts",
        "Their customers only come on Fridays"
      ],
      "answer": "They cannot simply close and would need more staff in shifts"
    },
    {
      "q": "What does the speaker recommend for Brazil?",
      "options": [
        "Impose the model on every sector immediately",
        "Reject the idea completely",
        "Test it with trial periods and adapt it to each sector"
      ],
      "answer": "Test it with trial periods and adapt it to each sector"
    }
  ],
  "speakingPrompt": "Negotiation Mission: You represent employees of a Brazilian company with 60 workers and want a four-day week with no salary cut. Your teacher plays the company director, who fears lower productivity and higher costs. Propose a three-month trial period with clear productivity targets, a shift plan for customer service, and rules for urgent Fridays. Negotiate until you reach an agreement that protects both well-being and the company's results, then summarize the final deal."
},
{
  "id": "b2-l14",
  "level": "B2",
  "number": 74,
  "title": "Fast Fashion vs. Slow Fashion",
  "iconName": "Shirt",
  "objective": "Debate the environmental and social costs of cheap clothing and argue for more responsible ways of buying and wearing clothes.",
  "warmupQuestions": [
    "How often do you buy new clothes, and what usually motivates the purchase?",
    "When a T-shirt costs less than a lunch, what do you think that says about how it was made?",
    "Do you know where most of your clothes were produced?",
    "Would you pay more for clothes that lasted three times longer? Why?"
  ],
  "vocabulary": [
    {
      "word": "fast fashion",
      "phonetics": "/fæst ˈfæʃn/",
      "meaning": "moda rápida e descartável",
      "example": "Fast fashion encourages people to buy new trends every few weeks."
    },
    {
      "word": "durable",
      "phonetics": "/ˈdʊrəbl/",
      "meaning": "durável, resistente",
      "example": "A durable pair of shoes may cost more but lasts for years."
    },
    {
      "word": "landfill",
      "phonetics": "/ˈlændfɪl/",
      "meaning": "aterro sanitário, lixão",
      "example": "Millions of cheap clothes end up in a landfill after a few uses."
    },
    {
      "word": "sweatshop",
      "phonetics": "/ˈswetʃɑːp/",
      "meaning": "fábrica com condições abusivas de trabalho",
      "example": "Investigations found workers in a sweatshop sewing for extremely low wages."
    },
    {
      "word": "second-hand",
      "phonetics": "/ˌsekənd ˈhænd/",
      "meaning": "de segunda mão, usado",
      "example": "Buying second-hand clothes in brechós has become fashionable in Brazil."
    },
    {
      "word": "trend",
      "phonetics": "/trend/",
      "meaning": "tendência da moda",
      "example": "Social media creates a new trend almost every week."
    },
    {
      "word": "waste",
      "phonetics": "/weɪst/",
      "meaning": "desperdício, lixo",
      "example": "Textile waste is growing faster than recycling systems can handle."
    },
    {
      "word": "affordable",
      "phonetics": "/əˈfɔːrdəbl/",
      "meaning": "acessível, que cabe no bolso",
      "example": "For low-income families, affordable clothes are a necessity, not a luxury."
    }
  ],
  "expressions": [
    {
      "phrase": "Cheap for us, expensive for...",
      "meaning": "Usado para mostrar quem paga o custo escondido de um produto.",
      "example": "A ten-real T-shirt is cheap for us, expensive for the worker who sewed it."
    },
    {
      "phrase": "The problem is not... but...",
      "meaning": "Usado para corrigir o foco de um argumento.",
      "example": "The problem is not buying clothes, but buying clothes designed to be thrown away."
    },
    {
      "phrase": "It is not realistic to expect...",
      "meaning": "Usado para apontar limites práticos de uma proposta.",
      "example": "It is not realistic to expect poor families to buy only expensive ethical brands."
    },
    {
      "phrase": "A better alternative would be...",
      "meaning": "Usado para propor uma solução mais viável.",
      "example": "A better alternative would be buying fewer, better pieces and repairing what we own."
    },
    {
      "phrase": "We vote with our wallets when...",
      "meaning": "Usado para dizer que nossas compras apoiam um modelo de negócio.",
      "example": "We vote with our wallets when we choose brands that respect workers."
    }
  ],
  "listeningScript": "Walk through any shopping mall in Brazil and you will see piles of clothes sold for prices that seem impossible. A T-shirt can cost less than a plate of food, and new collections arrive almost every week. Fast fashion promises freedom and style for everyone, and for families with little money, affordable clothes are genuinely important. But somebody always pays the hidden cost. In many factories, workers receive very low wages and sew for long hours in unsafe conditions. Rivers are polluted by dyes, enormous amounts of water are used to grow cotton, and cheap synthetic fabrics release plastic fibers every time they are washed. Because the clothes are made to follow short trends, they are often worn only a few times before ending up in a landfill. Slow fashion proposes the opposite logic: buy less, choose durable materials, repair what you own, and value the people who made each piece. Critics say slow fashion is a luxury for the rich, and they have a point if it means only expensive brands. However, second-hand shops, clothing exchanges, and local seamstresses make it more accessible. The real choice is not between fashion and poverty, but between a system built on waste and one built on respect.",
  "listeningQuestions": [
    {
      "q": "What hidden costs of fast fashion does the speaker mention?",
      "options": [
        "Low wages, polluted rivers, and clothes ending in landfills",
        "Expensive advertising and luxury stores",
        "High taxes on imported clothes"
      ],
      "answer": "Low wages, polluted rivers, and clothes ending in landfills"
    },
    {
      "q": "What does slow fashion propose?",
      "options": [
        "Buying new trends every week",
        "Buying less, choosing durable pieces, and repairing clothes",
        "Wearing only imported designer brands"
      ],
      "answer": "Buying less, choosing durable pieces, and repairing clothes"
    },
    {
      "q": "How does the speaker answer the criticism that slow fashion is for the rich?",
      "options": [
        "Poor families should simply buy less food",
        "Second-hand shops, exchanges, and seamstresses make it more accessible",
        "Expensive brands are the only ethical option"
      ],
      "answer": "Second-hand shops, exchanges, and seamstresses make it more accessible"
    }
  ],
  "speakingPrompt": "Argument Mission: A big fast-fashion store wants to open in your city, promising 200 jobs and very cheap clothes. Your teacher plays a city council member who supports the store for economic reasons. Argue against the project, or negotiate conditions for it to open, such as fair wages, durable products, and a clothing recycling program. Use environmental, social, and economic arguments, respond to the jobs argument, and finish with a concrete proposal."
},
{
  "id": "b2-l15",
  "level": "B2",
  "number": 75,
  "title": "Raising Kids With Screens",
  "iconName": "Smartphone",
  "objective": "Discuss children's screen time, set family rules, and negotiate limits that protect sleep, study, and childhood without banning technology completely.",
  "warmupQuestions": [
    "At what age should a child have their own smartphone, in your opinion?",
    "What screen rules exist, or existed, in your family?",
    "How do phones affect children's sleep, attention, and friendships?",
    "Should Brazilian schools ban phones during class? Why or why not?"
  ],
  "vocabulary": [
    {
      "word": "screen time",
      "phonetics": "/ˈskriːn taɪm/",
      "meaning": "tempo de tela",
      "example": "Pediatricians recommend limiting screen time for young children."
    },
    {
      "word": "addictive",
      "phonetics": "/əˈdɪktɪv/",
      "meaning": "viciante",
      "example": "Short videos are designed to be addictive, even for adults."
    },
    {
      "word": "attention span",
      "phonetics": "/əˈtenʃn spæn/",
      "meaning": "capacidade de concentração",
      "example": "Teachers worry that constant notifications shorten children's attention span."
    },
    {
      "word": "parental control",
      "phonetics": "/pəˈrentl kənˈtroʊl/",
      "meaning": "controle dos pais (ferramenta)",
      "example": "Parental control apps can block inappropriate content and limit hours."
    },
    {
      "word": "set limits",
      "phonetics": "/set ˈlɪmɪts/",
      "meaning": "estabelecer limites",
      "example": "Parents need to set limits before problems appear, not after."
    },
    {
      "word": "peer pressure",
      "phonetics": "/pɪr ˈpreʃər/",
      "meaning": "pressão dos colegas",
      "example": "Peer pressure makes it hard to be the only child without a phone."
    },
    {
      "word": "boredom",
      "phonetics": "/ˈbɔːrdəm/",
      "meaning": "tédio",
      "example": "A little boredom can actually stimulate children's creativity."
    },
    {
      "word": "role model",
      "phonetics": "/roʊl ˈmɑːdl/",
      "meaning": "modelo, exemplo a seguir",
      "example": "Parents who never put their phones down are weak role models."
    }
  ],
  "expressions": [
    {
      "phrase": "The issue is not the screen itself, but...",
      "meaning": "Usado para focar no uso, não no aparelho.",
      "example": "The issue is not the screen itself, but what the child is watching and for how long."
    },
    {
      "phrase": "Children need limits because...",
      "meaning": "Usado para justificar regras para crianças.",
      "example": "Children need limits because apps are designed by adults to capture their attention."
    },
    {
      "phrase": "On the other hand, technology can help...",
      "meaning": "Usado para reconhecer um benefício da tecnologia.",
      "example": "On the other hand, technology can help children learn languages and stay in touch with grandparents."
    },
    {
      "phrase": "A fair rule would be...",
      "meaning": "Usado para propor uma regra equilibrada.",
      "example": "A fair rule would be no phones at meals and none in the bedroom at night."
    },
    {
      "phrase": "Parents should lead by example by...",
      "meaning": "Usado para dizer que os pais devem dar o exemplo.",
      "example": "Parents should lead by example by putting their own phones away during dinner."
    }
  ],
  "listeningScript": "In many Brazilian homes, the smartphone has become a babysitter, a teacher, and a best friend, all in one small screen. Parents hand it to a crying toddler in a restaurant, give it to a ten-year-old so they can talk to friends, and then worry when the same child cannot sleep or concentrate at school. This contradiction is understandable. Screens offer education, safety, and connection, especially when parents work long hours and children stay home alone. But the risks are serious. Apps and short videos are designed to be addictive, capturing attention with endless rewards. Too much screen time is linked to poor sleep, anxiety, less physical activity, and a shorter attention span. Children also lose something quieter: boredom, the empty time in which imagination and independent play are born. The solution, in my opinion, is neither total freedom nor total prohibition. Families need clear agreements: no phones during meals, devices charging outside the bedroom, age-appropriate content, and real alternatives such as sports, books, and time outdoors. Most importantly, parents must be role models, because children copy what adults do, not what adults say. Technology will be part of their future, but childhood should not be spent entirely inside a screen.",
  "listeningQuestions": [
    {
      "q": "What contradiction do parents face, according to the speaker?",
      "options": [
        "They give children phones and later worry about sleep and concentration",
        "They buy phones but forget to charge them",
        "They want children to study but ban all books"
      ],
      "answer": "They give children phones and later worry about sleep and concentration"
    },
    {
      "q": "What risks of excessive screen time are mentioned?",
      "options": [
        "Better grades and more exercise",
        "Poor sleep, anxiety, less activity, and shorter attention span",
        "Children becoming too independent"
      ],
      "answer": "Poor sleep, anxiety, less activity, and shorter attention span"
    },
    {
      "q": "What solution does the speaker propose?",
      "options": [
        "Total prohibition of technology for children",
        "Complete freedom with no rules",
        "Clear family agreements and parents acting as role models"
      ],
      "answer": "Clear family agreements and parents acting as role models"
    }
  ],
  "speakingPrompt": "Family Negotiation Mission: Your 12-year-old child wants a smartphone with unlimited internet because all their friends have one. Your teacher plays your child, who argues, complains about peer pressure, and promises to behave. Negotiate a family agreement covering school hours, bedtime, meals, apps, and consequences for breaking rules. Do not simply say no: reach a fair deal that protects sleep and study while respecting your child's social life, and summarize the agreement at the end."
},
{
  "id": "b2-l16",
  "level": "B2",
  "number": 76,
  "title": "Starting a Small Business",
  "iconName": "Store",
  "objective": "Evaluate a small-business idea in Brazil, discussing investment, risks, customers, bureaucracy, and how to survive the first year.",
  "warmupQuestions": [
    "If you could open any small business in your city, what would it be?",
    "Why do so many small businesses in Brazil close in the first years?",
    "Is it better to start a business alone or with a partner? Why?",
    "What is more important at the beginning: a great product, good marketing, or low prices?"
  ],
  "vocabulary": [
    {
      "word": "entrepreneur",
      "phonetics": "/ˌɑːntrəprəˈnɜːr/",
      "meaning": "empreendedor(a)",
      "example": "Every entrepreneur needs courage, but courage alone does not pay the bills."
    },
    {
      "word": "startup costs",
      "phonetics": "/ˈstɑːrtʌp kɔːsts/",
      "meaning": "custos iniciais",
      "example": "Startup costs include equipment, licenses, rent, and the first stock."
    },
    {
      "word": "cash flow",
      "phonetics": "/kæʃ floʊ/",
      "meaning": "fluxo de caixa",
      "example": "A business can sell well and still die from poor cash flow."
    },
    {
      "word": "target customer",
      "phonetics": "/ˈtɑːrɡɪt ˈkʌstəmər/",
      "meaning": "cliente-alvo, público-alvo",
      "example": "Her target customer is busy parents who need healthy frozen meals."
    },
    {
      "word": "competitor",
      "phonetics": "/kəmˈpetɪtər/",
      "meaning": "concorrente",
      "example": "Before opening, study every competitor within a few blocks."
    },
    {
      "word": "break even",
      "phonetics": "/breɪk ˈiːvn/",
      "meaning": "empatar receita e custos",
      "example": "The café expects to break even after eight months of operation."
    },
    {
      "word": "bureaucracy",
      "phonetics": "/bjʊˈrɑːkrəsi/",
      "meaning": "burocracia",
      "example": "Bureaucracy discourages many Brazilians from formalizing their businesses."
    },
    {
      "word": "word of mouth",
      "phonetics": "/wɜːrd əv maʊθ/",
      "meaning": "boca a boca, indicação",
      "example": "For a neighborhood bakery, word of mouth is still the best advertising."
    }
  ],
  "expressions": [
    {
      "phrase": "The first step would be to...",
      "meaning": "Usado para apresentar o início de um plano.",
      "example": "The first step would be to test the product with real customers before renting a shop."
    },
    {
      "phrase": "The biggest risk is...",
      "meaning": "Usado para identificar o principal perigo de um plano.",
      "example": "The biggest risk is spending all the savings before the first sales arrive."
    },
    {
      "phrase": "We would need to invest in...",
      "meaning": "Usado para dizer onde o dinheiro deve ser aplicado.",
      "example": "We would need to invest in good equipment and simple, clear marketing."
    },
    {
      "phrase": "To attract customers, we could...",
      "meaning": "Usado para propor estratégias de captação de clientes.",
      "example": "To attract customers, we could offer free tastings and delivery through WhatsApp."
    },
    {
      "phrase": "If things go wrong, our plan B is...",
      "meaning": "Usado para apresentar uma alternativa em caso de fracasso.",
      "example": "If things go wrong, our plan B is to sell online from home and cut the rent."
    }
  ],
  "listeningScript": "Every year, millions of Brazilians open small businesses, from bakeries and beauty salons to online stores run from a bedroom. The motivation is easy to understand: formal jobs are scarce, salaries are low, and being your own boss sounds like freedom. Yet statistics show that many of these businesses close within a few years, and the reasons are rarely lack of effort. The first mistake is starting with the product instead of the customer. People fall in love with their idea without asking who will pay for it, how often, and at what price. The second mistake is confusing sales with profit. Money enters every day, but rent, taxes, suppliers, and card fees leave just as fast, so cash flow must be controlled weekly, not guessed monthly. Bureaucracy and high interest rates make everything harder, which is why starting small is wise. Test the idea at fairs, on social media, or through delivery apps before signing an expensive rent contract. A good entrepreneur is not someone who never fears; it is someone who calculates risks, listens to customers, and adapts quickly. In Brazil, a small business can transform a family's life, but only when passion is combined with numbers, patience, and honest planning.",
  "listeningQuestions": [
    {
      "q": "Why do many Brazilians open small businesses, according to the speaker?",
      "options": [
        "Formal jobs are scarce and salaries are low",
        "The government pays all startup costs",
        "Rent for shops is extremely cheap"
      ],
      "answer": "Formal jobs are scarce and salaries are low"
    },
    {
      "q": "What is the first mistake the speaker mentions?",
      "options": [
        "Hiring too many employees",
        "Starting with the product instead of the customer",
        "Advertising on social media"
      ],
      "answer": "Starting with the product instead of the customer"
    },
    {
      "q": "What advice does the speaker give before renting a shop?",
      "options": [
        "Borrow as much money as possible",
        "Test the idea at fairs, on social media, or through delivery apps",
        "Wait ten years before starting"
      ],
      "answer": "Test the idea at fairs, on social media, or through delivery apps"
    }
  ],
  "speakingPrompt": "Pitch and Negotiation Mission: You want to open a small healthy-food business in your city and need R$40,000. Your teacher plays a cautious investor who asks hard questions about customers, competitors, startup costs, and cash flow. Present your idea in two minutes, defend your numbers, and negotiate the investment: the investor offers only R$25,000 in exchange for 30% of the business. Reach a final deal, or walk away politely with a plan B, explaining your decision."
},
{
  "id": "b2-l17",
  "level": "B2",
  "number": 77,
  "title": "Climate and My City",
  "iconName": "ThermometerSun",
  "objective": "Describe how climate change affects your city and argue for practical local solutions involving trees, transport, water, and energy.",
  "warmupQuestions": [
    "How has the weather in your city changed since your childhood?",
    "Which affects your city more: extreme heat, heavy rain, drought, or flooding?",
    "What does your city do well, and badly, to deal with heat and rain?",
    "Who is more responsible for climate solutions: governments, companies, or individuals?"
  ],
  "vocabulary": [
    {
      "word": "heat wave",
      "phonetics": "/hiːt weɪv/",
      "meaning": "onda de calor",
      "example": "During the heat wave, schools changed their schedules to protect children."
    },
    {
      "word": "flooding",
      "phonetics": "/ˈflʌdɪŋ/",
      "meaning": "enchente, alagamento",
      "example": "Flooding blocks the same avenues every summer in our city."
    },
    {
      "word": "drought",
      "phonetics": "/draʊt/",
      "meaning": "seca",
      "example": "In the Northeast, drought affects farmers, reservoirs, and food prices."
    },
    {
      "word": "shade",
      "phonetics": "/ʃeɪd/",
      "meaning": "sombra",
      "example": "Trees provide shade that can cool a street by several degrees."
    },
    {
      "word": "emission",
      "phonetics": "/ɪˈmɪʃn/",
      "meaning": "emissão (de gases)",
      "example": "Buses and cars are a major source of emission in big cities."
    },
    {
      "word": "renewable energy",
      "phonetics": "/rɪˈnuːəbl ˈenərdʒi/",
      "meaning": "energia renovável",
      "example": "Solar panels are renewable energy that fits Brazil's sunny climate."
    },
    {
      "word": "infrastructure",
      "phonetics": "/ˈɪnfrəstrʌktʃər/",
      "meaning": "infraestrutura",
      "example": "Old drainage infrastructure cannot handle today's intense rain."
    },
    {
      "word": "vulnerable",
      "phonetics": "/ˈvʌlnərəbl/",
      "meaning": "vulnerável",
      "example": "Poor neighborhoods are the most vulnerable to flooding and heat."
    }
  ],
  "expressions": [
    {
      "phrase": "In my city, the biggest problem is...",
      "meaning": "Usado para apresentar o principal problema local.",
      "example": "In my city, the biggest problem is extreme heat with almost no trees in new neighborhoods."
    },
    {
      "phrase": "This affects especially...",
      "meaning": "Usado para dizer quem sofre mais com um problema.",
      "example": "This affects especially elderly people and workers who spend the day outdoors."
    },
    {
      "phrase": "One practical solution would be...",
      "meaning": "Usado para propor uma solução viável.",
      "example": "One practical solution would be planting native trees along every main avenue."
    },
    {
      "phrase": "The government should invest in...",
      "meaning": "Usado para cobrar investimento público.",
      "example": "The government should invest in drainage, public transport, and shaded bus stops."
    },
    {
      "phrase": "If we do nothing, ... will get worse",
      "meaning": "Usado para alertar sobre as consequências da inação.",
      "example": "If we do nothing, flooding and heat will get worse every year."
    }
  ],
  "listeningScript": "Climate change is no longer a distant problem discussed only at international conferences. In Brazilian cities, it arrives as a heat wave that makes classrooms unbearable, a sudden storm that floods the same avenues every summer, or a drought that empties reservoirs in the Northeast. The effects are not equal for everyone. Wealthy families buy air conditioning, live in higher neighborhoods, and drive cars with closed windows. Poor families wait for buses under a burning sun, walk through flooded streets, and lose furniture and documents when water enters their homes. This is why climate policy is also social policy. Cities cannot solve the global problem alone, but they can do a great deal locally. Planting and protecting trees creates shade, cools streets, and absorbs rainwater. Better drainage, clean rivers, and respect for areas that should never have been occupied reduce flooding. Efficient public transport and safe bike lanes cut emissions and traffic at the same time. Solar energy on public buildings lowers costs in a country blessed with sun. None of this is magic; it requires planning, money, and continuity beyond one mayor's term. But the alternative is more expensive: repairing disasters, treating heat-related illness, and watching the most vulnerable pay first. My city cannot wait for the world to change before it starts changing itself.",
  "listeningQuestions": [
    {
      "q": "How does climate change appear in Brazilian cities, according to the speaker?",
      "options": [
        "Only in international conferences",
        "As heat waves, flooding storms, and droughts",
        "Only in rural farming areas"
      ],
      "answer": "As heat waves, flooding storms, and droughts"
    },
    {
      "q": "Why does the speaker say climate policy is also social policy?",
      "options": [
        "Poor families suffer the effects much more than wealthy ones",
        "Politicians talk about climate during elections",
        "Air conditioning is a social program"
      ],
      "answer": "Poor families suffer the effects much more than wealthy ones"
    },
    {
      "q": "Which local solutions does the speaker mention?",
      "options": [
        "More cars and wider avenues",
        "Trees, drainage, public transport, bike lanes, and solar energy",
        "Moving the whole city to the coast"
      ],
      "answer": "Trees, drainage, public transport, bike lanes, and solar energy"
    }
  ],
  "speakingPrompt": "City Council Mission: Your city suffers from extreme heat and flooding, and the council has money for only two of four projects: planting 5,000 trees, building new drainage, creating bike lanes, or installing solar panels on schools. Your teacher plays a council member who wants to spend everything on a new parking lot. Argue for your two priorities, explain who benefits, answer objections about cost, and negotiate a final decision that includes at least one of your projects."
},
{
  "id": "b2-l18",
  "level": "B2",
  "number": 78,
  "title": "Privacy in the Digital Age",
  "iconName": "ShieldCheck",
  "objective": "Discuss how companies and governments collect personal data, and argue about the balance between convenience, security, and privacy rights.",
  "warmupQuestions": [
    "Which apps know the most about your daily life?",
    "Have you ever seen an advertisement for something you had only talked about?",
    "What personal information would you never share online?",
    "Do you read privacy policies before accepting them? Why or why not?"
  ],
  "vocabulary": [
    {
      "word": "personal data",
      "phonetics": "/ˈpɜːrsənl ˈdeɪtə/",
      "meaning": "dados pessoais",
      "example": "Your location, photos, and contacts are all personal data."
    },
    {
      "word": "consent",
      "phonetics": "/kənˈsent/",
      "meaning": "consentimento",
      "example": "Companies should ask for clear consent before collecting information."
    },
    {
      "word": "tracking",
      "phonetics": "/ˈtrækɪŋ/",
      "meaning": "rastreamento",
      "example": "Tracking allows apps to follow your movements throughout the day."
    },
    {
      "word": "data leak",
      "phonetics": "/ˈdeɪtə liːk/",
      "meaning": "vazamento de dados",
      "example": "After the data leak, millions of Brazilians received scam calls."
    },
    {
      "word": "surveillance",
      "phonetics": "/sərˈveɪləns/",
      "meaning": "vigilância, monitoramento",
      "example": "Cameras in public spaces raise questions about surveillance and freedom."
    },
    {
      "word": "password",
      "phonetics": "/ˈpæswɜːrd/",
      "meaning": "senha",
      "example": "Using the same password everywhere is a serious security risk."
    },
    {
      "word": "scam",
      "phonetics": "/skæm/",
      "meaning": "golpe, fraude",
      "example": "Criminals use leaked data to create convincing bank scams."
    },
    {
      "word": "right",
      "phonetics": "/raɪt/",
      "meaning": "direito",
      "example": "Privacy is a right protected by Brazil's data protection law."
    }
  ],
  "expressions": [
    {
      "phrase": "I have nothing to hide, but...",
      "meaning": "Usado para responder ao argumento de quem não se importa com privacidade.",
      "example": "I have nothing to hide, but my health and bank data are still mine."
    },
    {
      "phrase": "The price of convenience is...",
      "meaning": "Usado para mostrar o custo escondido de serviços gratuitos.",
      "example": "The price of convenience is that companies know our habits better than we do."
    },
    {
      "phrase": "Companies should be required to...",
      "meaning": "Usado para defender uma obrigação legal para empresas.",
      "example": "Companies should be required to explain, in simple language, what data they collect."
    },
    {
      "phrase": "There is a difference between... and...",
      "meaning": "Usado para separar duas coisas parecidas.",
      "example": "There is a difference between security cameras in a bank and tracking citizens everywhere."
    },
    {
      "phrase": "We need stronger protection against...",
      "meaning": "Usado para defender mais proteção contra um risco.",
      "example": "We need stronger protection against data leaks and digital scams."
    }
  ],
  "listeningScript": "Every time we use a free app, we pay with something more valuable than money: our personal data. Companies know where we go, what we buy, who our friends are, what we search at midnight, and even how long we look at a photo. This information is used to sell advertising, predict behavior, and influence decisions, from the shoes we buy to the news we believe. Many people answer, I have nothing to hide, so why should I care? The problem is that privacy is not about hiding crimes; it is about control. When data leaks, and Brazil has seen enormous leaks, criminals use names, documents, and phone numbers to create scams that steal savings from ordinary families. Governments also collect information in the name of security, and some surveillance is legitimate, but without limits and transparency, it can threaten freedom itself. Brazil's data protection law, the LGPD, was an important step because it recognizes consent and gives citizens rights over their information. Still, a law on paper is not enough. Companies must protect what they collect, explain their practices in simple language, and be punished when they fail. Users, in turn, should use strong passwords and think before sharing. Convenience is wonderful, but it should not cost us ownership of our own lives.",
  "listeningQuestions": [
    {
      "q": "How do users pay for free apps, according to the speaker?",
      "options": [
        "With monthly subscriptions",
        "With their personal data",
        "By watching television commercials"
      ],
      "answer": "With their personal data"
    },
    {
      "q": "How does the speaker respond to the argument I have nothing to hide?",
      "options": [
        "Privacy is about control, not hiding crimes",
        "Everyone is hiding something illegal",
        "Only criminals need privacy"
      ],
      "answer": "Privacy is about control, not hiding crimes"
    },
    {
      "q": "What does the speaker say about Brazil's LGPD?",
      "options": [
        "It solved the problem completely",
        "It was an important step, but a law on paper is not enough",
        "It forbids all apps in Brazil"
      ],
      "answer": "It was an important step, but a law on paper is not enough"
    }
  ],
  "speakingPrompt": "Debate Mission: Your school or company wants to install an app that tracks employees' or students' location all day to improve security and productivity. Your teacher plays the director defending the app. Argue against total tracking, or negotiate strict limits: tracking only during work hours, clear consent, data deleted after 30 days, and punishment for misuse. Use arguments about rights, scams, convenience, and security, and finish with a written agreement both sides can accept."
},
{
  "id": "b2-l19",
  "level": "B2",
  "number": 79,
  "title": "The Gig Economy",
  "iconName": "Bike",
  "objective": "Debate app-based work in Brazil, weighing flexibility and income against lack of labor rights, safety, and social protection.",
  "warmupQuestions": [
    "How often do you order food or rides through apps?",
    "Would you work as a delivery rider or driver for an app? Why or why not?",
    "What is more valuable to you: a fixed salary with rights, or flexible hours without them?",
    "Who should pay if a delivery rider has an accident while working?"
  ],
  "vocabulary": [
    {
      "word": "gig economy",
      "phonetics": "/ɡɪɡ ɪˈkɑːnəmi/",
      "meaning": "economia de trabalhos por aplicativo/bicos",
      "example": "The gig economy grew quickly in Brazilian cities during the pandemic."
    },
    {
      "word": "delivery rider",
      "phonetics": "/dɪˈlɪvəri ˈraɪdər/",
      "meaning": "entregador (motoboy/ciclista)",
      "example": "Delivery riders cross the city in rain and extreme heat."
    },
    {
      "word": "flexible hours",
      "phonetics": "/ˈfleksəbl ˈaʊərz/",
      "meaning": "horários flexíveis",
      "example": "Flexible hours attract students who need to work and study."
    },
    {
      "word": "labor rights",
      "phonetics": "/ˈleɪbər raɪts/",
      "meaning": "direitos trabalhistas",
      "example": "Labor rights include paid vacation, sick leave, and retirement contributions."
    },
    {
      "word": "algorithm",
      "phonetics": "/ˈælɡərɪðəm/",
      "meaning": "algoritmo",
      "example": "An algorithm decides how many deliveries each rider receives."
    },
    {
      "word": "income",
      "phonetics": "/ˈɪnkʌm/",
      "meaning": "renda",
      "example": "His income changes every week depending on demand and weather."
    },
    {
      "word": "insurance",
      "phonetics": "/ɪnˈʃʊrəns/",
      "meaning": "seguro",
      "example": "Accident insurance should be basic protection for people on motorcycles."
    },
    {
      "word": "precarious",
      "phonetics": "/prɪˈkeriəs/",
      "meaning": "precário, instável",
      "example": "Without a contract, app work can become precarious very quickly."
    }
  ],
  "expressions": [
    {
      "phrase": "Flexibility is valuable, but...",
      "meaning": "Usado para reconhecer uma vantagem e apontar seu limite.",
      "example": "Flexibility is valuable, but it should not mean working twelve hours to survive."
    },
    {
      "phrase": "The company controls... so it should...",
      "meaning": "Usado para ligar controle da empresa à responsabilidade dela.",
      "example": "The company controls prices and punishments, so it should also offer protection."
    },
    {
      "phrase": "Workers deserve at least...",
      "meaning": "Usado para defender direitos mínimos.",
      "example": "Workers deserve at least accident insurance and a minimum payment per hour."
    },
    {
      "phrase": "If prices rise, customers might...",
      "meaning": "Usado para prever uma consequência econômica.",
      "example": "If prices rise, customers might order less, and riders could lose income."
    },
    {
      "phrase": "A middle path would be...",
      "meaning": "Usado para propor uma solução intermediária.",
      "example": "A middle path would be social protection without forcing everyone into traditional contracts."
    }
  ],
  "listeningScript": "In every Brazilian city, the gig economy is visible on two wheels. Delivery riders wait outside restaurants with colorful backpacks, and app drivers cross avenues from early morning until late at night. For many workers, these platforms offer something the formal market did not: immediate income and flexible hours. A student can work between classes, a mother can choose shifts around her children, and someone who lost a job can start earning within days. Companies celebrate this freedom and call workers partners or independent entrepreneurs. But the reality is more precarious. The algorithm controls prices, distributes orders, evaluates performance, and can block a worker without a human explanation. There is usually no paid vacation, no sick leave, no retirement contribution, and often no insurance when an accident happens in traffic. To earn enough, many riders work ten or twelve hours a day, accepting risks that customers rarely see when food arrives at the door. The debate is not simple, because heavy regulation could raise prices and reduce opportunities. Still, flexibility should not be an excuse for abandoning protection. Brazil needs a middle path: minimum payment rules, accident insurance, transparency in algorithms, and social security contributions shared by platforms. Technology created this new way of working; society must now create fair rules for it.",
  "listeningQuestions": [
    {
      "q": "What advantages of app work does the speaker mention?",
      "options": [
        "Immediate income and flexible hours",
        "Paid vacation and retirement",
        "A guaranteed fixed salary"
      ],
      "answer": "Immediate income and flexible hours"
    },
    {
      "q": "How do platforms control workers, according to the speaker?",
      "options": [
        "Through weekly meetings with managers",
        "The algorithm controls prices, orders, evaluations, and blocking",
        "Workers vote on all company decisions"
      ],
      "answer": "The algorithm controls prices, orders, evaluations, and blocking"
    },
    {
      "q": "What middle path does the speaker propose for Brazil?",
      "options": [
        "Banning all delivery apps",
        "Minimum payment, accident insurance, algorithm transparency, and shared social security",
        "Letting companies decide everything alone"
      ],
      "answer": "Minimum payment, accident insurance, algorithm transparency, and shared social security"
    }
  ],
  "speakingPrompt": "Negotiation Mission: You represent delivery riders negotiating with a big food-delivery platform in Brazil. Your demands: minimum payment per delivery, accident insurance, and a human review before any rider is blocked. Your teacher plays the platform's manager, who warns that prices will rise and orders will fall. Defend your demands with arguments about safety, income, and fairness, make at least one concession, and reach a written agreement both sides can accept."
},
{
  "id": "b2-l20",
  "level": "B2",
  "number": 80,
  "title": "Mediation: Two Friends, One Fight",
  "iconName": "Scale",
  "objective": "Act as a mediator between two friends in conflict, listening to both sides, identifying interests, and negotiating a fair agreement.",
  "warmupQuestions": [
    "What usually causes serious fights between good friends?",
    "Is it better to solve a conflict immediately or wait until everyone is calm?",
    "Have you ever helped two people make peace? What did you do?",
    "What is harder: apologizing, or forgiving someone who hurt you?"
  ],
  "vocabulary": [
    {
      "word": "mediation",
      "phonetics": "/ˌmiːdiˈeɪʃn/",
      "meaning": "mediação",
      "example": "Mediation helps people solve conflicts without going to court."
    },
    {
      "word": "misunderstanding",
      "phonetics": "/ˌmɪsʌndərˈstændɪŋ/",
      "meaning": "mal-entendido",
      "example": "A simple misunderstanding about money destroyed their partnership."
    },
    {
      "word": "apologize",
      "phonetics": "/əˈpɑːlədʒaɪz/",
      "meaning": "pedir desculpas",
      "example": "He apologized for speaking badly, but not for his opinion."
    },
    {
      "word": "blame",
      "phonetics": "/bleɪm/",
      "meaning": "culpar; culpa",
      "example": "In a fight, each side usually tries to blame the other."
    },
    {
      "word": "point of view",
      "phonetics": "/pɔɪnt əv vjuː/",
      "meaning": "ponto de vista",
      "example": "A good mediator listens to each point of view without taking sides."
    },
    {
      "word": "compromise",
      "phonetics": "/ˈkɑːmprəmaɪz/",
      "meaning": "acordo, meio-termo; ceder",
      "example": "Neither friend got everything, but the compromise saved the friendship."
    },
    {
      "word": "trust",
      "phonetics": "/trʌst/",
      "meaning": "confiança",
      "example": "Rebuilding trust takes longer than solving the original problem."
    },
    {
      "word": "make up",
      "phonetics": "/meɪk ʌp/",
      "meaning": "fazer as pazes, reconciliar-se",
      "example": "After a week of silence, the sisters finally made up."
    }
  ],
  "expressions": [
    {
      "phrase": "Let us hear both sides before...",
      "meaning": "Usado pelo mediador para organizar a conversa.",
      "example": "Let us hear both sides before anyone makes a decision."
    },
    {
      "phrase": "If I understand correctly, you feel...",
      "meaning": "Usado para confirmar o sentimento da outra pessoa.",
      "example": "If I understand correctly, you feel betrayed because he decided without asking you."
    },
    {
      "phrase": "What do you really need here?",
      "meaning": "Usado para descobrir o interesse por trás da posição.",
      "example": "Forget winning for a moment. What do you really need here?"
    },
    {
      "phrase": "Would you be willing to... if...?",
      "meaning": "Usado para propor uma troca justa entre as partes.",
      "example": "Would you be willing to pay half if he apologizes for the delay?"
    },
    {
      "phrase": "So, do we have an agreement?",
      "meaning": "Usado para fechar a mediação e confirmar o acordo.",
      "example": "So, do we have an agreement: a payment plan, an apology, and no more silence?"
    }
  ],
  "listeningScript": "Two friends in Recife opened a small food truck together, full of dreams and borrowed money. For a year, everything worked: Rafael cooked, Lucas dealt with customers and social media, and both celebrated every small victory. Then the truck needed an expensive repair, and Lucas paid for it with his personal credit card without discussing the price first. When Rafael discovered the debt, he felt betrayed and accused Lucas of acting like the only owner. Lucas, exhausted and hurt, answered that Rafael never appreciated his work and only appeared when things were easy. Within a week, two friends of fifteen years were communicating through angry messages and lawyers. A mediator changed the conversation by slowing it down. She asked each man to speak without interruption and then repeated what she had heard, separating facts from feelings. The facts were simple: a repair, a debt, and no agreement about spending limits. The feelings were deeper: fear of failure, shame about money, and sadness at losing trust. Once both understood this, solutions appeared. They divided the debt, created a rule that expenses above a certain amount needed two approvals, and, most importantly, apologized for words spoken in anger. Mediation did not erase the problem, but it saved a friendship and a business. Sometimes people do not need a winner; they need a fair way to continue.",
  "listeningQuestions": [
    {
      "q": "What started the conflict between Rafael and Lucas?",
      "options": [
        "Lucas paid for an expensive repair without discussing it first",
        "Rafael sold the food truck without telling Lucas",
        "Customers stopped coming to the truck"
      ],
      "answer": "Lucas paid for an expensive repair without discussing it first"
    },
    {
      "q": "What did the mediator do to change the conversation?",
      "options": [
        "She decided who was guilty",
        "She slowed it down, let each speak, and separated facts from feelings",
        "She told them to close the business"
      ],
      "answer": "She slowed it down, let each speak, and separated facts from feelings"
    },
    {
      "q": "What agreement did the friends reach?",
      "options": [
        "They divided the debt, created a spending rule, and apologized",
        "Lucas paid everything alone and left the business",
        "They stopped speaking and hired lawyers"
      ],
      "answer": "They divided the debt, created a spending rule, and apologized"
    }
  ],
  "speakingPrompt": "Mediation Mission: Two of your friends, Ana and Pedro, rented an apartment together for a beach trip. Ana cancelled at the last minute for a family emergency, and Pedro had to pay her share; now Pedro demands all the money back, and Ana says a real friend would understand. Your teacher plays both friends, switching roles. Mediate the conversation: let each side speak, identify feelings and real needs, propose at least two compromises, and close with a fair agreement that saves the friendship."
},
{
  id: "c1-l1", level: "C1", number: 81, title: "Artificial Intelligence and Human Judgment", iconName: "BookOpen",
  objective: "Discuss the role of artificial intelligence in decision-making, creativity, critical thinking, and human responsibility, weighing trade-offs and defending a balanced position.",
  warmupQuestions: [
    "In what areas of life do people already rely on artificial intelligence?",
    "Do you think AI makes people more independent or more dependent?",
    "What decisions should always require human judgment?",
    "Can AI be creative, or can it only imitate human creativity?"
  ],
  vocabulary: [
    { word: "human judgment", phonetics: "/ˈhjuːmən ˈdʒʌdʒmənt/", meaning: "julgamento humano; decidir com base em experiência, valores, contexto e pensamento crítico", example: "A hiring decision should never be made without human judgment, because a CV cannot show character." },
    { word: "overreliance", phonetics: "/ˌoʊvərɪˈlaɪəns/", meaning: "dependência excessiva de algo ou alguém", example: "Overreliance on navigation apps has weakened many drivers' sense of direction." },
    { word: "ethical concern", phonetics: "/ˈeθɪkəl kənˈsɜːrn/", meaning: "preocupação ética; algo que levanta dúvida sobre o que é certo ou errado", example: "One ethical concern is that patients may not know an algorithm helped decide their treatment." },
    { word: "bias", phonetics: "/ˈbaɪəs/", meaning: "viés; preferência injusta que pode influenciar decisões", example: "If the training data contains bias, the system may quietly reproduce old inequalities." },
    { word: "accountability", phonetics: "/əˌkaʊntəˈbɪləti/", meaning: "responsabilidade pelas decisões, ações e suas consequências", example: "Accountability cannot be outsourced to a machine when a decision causes real harm." },
    { word: "autonomy", phonetics: "/ɔːˈtɑːnəmi/", meaning: "autonomia; capacidade de tomar decisões independentes", example: "Students lose autonomy when they let a tool choose every word for them." },
    { word: "critical thinking", phonetics: "/ˈkrɪtɪkəl ˈθɪŋkɪŋ/", meaning: "pensamento crítico; analisar informações antes de aceitá-las", example: "Critical thinking means questioning a confident answer instead of simply copying it." },
    { word: "trade-off", phonetics: "/ˈtreɪd ɔːf/", meaning: "compensação; ganhar um benefício aceitando uma desvantagem", example: "The main trade-off is speed: the tool is faster, but it understands far less context." }
  ],
  expressions: [
    { phrase: "One ethical concern is...", meaning: "Uma preocupação ética é...", example: "One ethical concern is that candidates rejected by AI may never learn why." },
    { phrase: "The main trade-off is...", meaning: "A principal compensação é...", example: "The main trade-off is convenience versus the gradual loss of independent thinking." },
    { phrase: "AI should support human judgment by...", meaning: "A IA deveria apoiar o julgamento humano ao...", example: "AI should support human judgment by organising information, not by making the final call." },
    { phrase: "There is a risk of overreliance when...", meaning: "Há risco de dependência excessiva quando...", example: "There is a risk of overreliance when people stop checking sources because answers sound confident." },
    { phrase: "Humans should remain accountable because...", meaning: "Os humanos devem continuar responsáveis porque...", example: "Humans should remain accountable because only people can explain, apologise, and change a policy." }
  ],
  listeningScript: "Artificial intelligence is increasingly present in the way we work, study, communicate, and make decisions. In many situations, AI can be extremely useful: it processes large amounts of information, identifies patterns, and offers suggestions far faster than any human team could. However, the real question is not whether AI is useful. The question is how much judgment we are willing to delegate to it. One concern is overreliance. When an AI tool gives a confident answer, people may accept it without questioning the source, the context, or the limitations behind that answer. Over time, this weakens critical thinking, especially when users treat AI as an authority rather than a tool. Another concern is bias. AI systems are trained on data, and that data may contain human assumptions, social inequalities, or incomplete information. As a result, a recommendation can look neutral while still reflecting unfair patterns. This becomes especially serious in hiring, healthcare, education, and justice, where decisions deeply affect people's lives, opportunities, and rights. In my view, AI should support human judgment, not replace it. Humans should remain accountable for the way AI is used, particularly when the consequences are significant. The challenge is not simply to build more powerful technology; it is to use that technology responsibly, with transparency, critical thinking, and a clear understanding of where human judgment, autonomy, and accountability remain absolutely essential for everyone involved.",
  listeningQuestions: [
    { q: "What is the speaker's main concern about AI?", options: ["AI is never useful for complex tasks", "People may accept AI suggestions without enough critical thinking", "AI will immediately replace all human decision-making"], answer: "People may accept AI suggestions without enough critical thinking" },
    { q: "Why does the speaker mention bias?", options: ["To show that AI systems can reflect problems in the data they are trained on", "To argue that humans are always more objective than machines", "To suggest that bias only exists in human decisions"], answer: "To show that AI systems can reflect problems in the data they are trained on" },
    { q: "What does the speaker suggest about responsibility?", options: ["AI systems should be responsible for all final decisions", "Human beings should remain accountable for how AI is used", "Responsibility becomes irrelevant when technology is advanced"], answer: "Human beings should remain accountable for how AI is used" }
  ],
  speakingPrompt: "MISSION — Ethical Decision Debate: Choose one real situation: (1) a company uses AI to screen job candidates before a human interview, (2) a hospital uses AI to help doctors prioritise patients, or (3) a school uses AI tools to evaluate students' written assignments. Record a 2-minute argument explaining whether AI should be used in that decision. Include your position, one possible benefit, one ethical concern, who should be accountable, and one rule or limit you would create. Example: 'In my view, AI may organise applications, but a human must make the final decision, because one ethical concern is hidden bias...'"
},
{
  id: "c1-l2", level: "C1", number: 82, title: "Digital Well-being and Attention Economy", iconName: "Heart",
  objective: "Discuss digital well-being, screen habits, the attention economy, algorithms, and the impact of technology on focus and mental health, proposing realistic policies.",
  warmupQuestions: [
    "How often do you feel that your attention is being pulled in different directions?",
    "Do you think people control their digital habits, or do apps control people's attention?",
    "What makes it so difficult to disconnect from digital platforms?",
    "Can technology companies be held responsible for users' screen habits?"
  ],
  vocabulary: [
    { word: "digital well-being", phonetics: "/ˈdɪdʒɪtəl ˈwel biːɪŋ/", meaning: "bem-estar digital; usar tecnologia de forma saudável, equilibrada e intencional", example: "Digital well-being is not about deleting every app, but about regaining control of your attention." },
    { word: "attention economy", phonetics: "/əˈtenʃən ɪˈkɑːnəmi/", meaning: "economia da atenção; sistema em que empresas competem pela atenção das pessoas", example: "In the attention economy, your focus is the product being sold to advertisers." },
    { word: "algorithm", phonetics: "/ˈælɡərɪðəm/", meaning: "algoritmo; conjunto de regras que decide o conteúdo que o usuário vê", example: "The algorithm keeps showing me travel videos because I watched one until the end." },
    { word: "dopamine loop", phonetics: "/ˈdoʊpəmiːn luːp/", meaning: "ciclo de dopamina; recompensa e expectativa que fazem a pessoa verificar o app sem parar", example: "Notifications create a dopamine loop: you check, you feel rewarded, and soon you check again." },
    { word: "mindless scrolling", phonetics: "/ˈmaɪndləs ˈskroʊlɪŋ/", meaning: "rolagem automática, sem propósito nem consciência", example: "Ten minutes of mindless scrolling before bed often becomes an hour." },
    { word: "self-regulation", phonetics: "/ˌself ˌreɡjəˈleɪʃən/", meaning: "autorregulação; controlar comportamento, emoções e hábitos", example: "Self-regulation is much harder when every app is engineered to interrupt you." },
    { word: "cognitive load", phonetics: "/ˈkɑːɡnətɪv loʊd/", meaning: "carga cognitiva; esforço mental para processar informações", example: "Constant notifications increase cognitive load and make deep work almost impossible." },
    { word: "intentional use", phonetics: "/ɪnˈtenʃənəl juːs/", meaning: "uso intencional; usar tecnologia com propósito claro, não no automático", example: "Intentional use means opening an app to do one thing, then closing it." }
  ],
  expressions: [
    { phrase: "The attention economy encourages people to...", meaning: "A economia da atenção incentiva as pessoas a...", example: "The attention economy encourages people to stay online longer than they planned." },
    { phrase: "One consequence of mindless scrolling is...", meaning: "Uma consequência da rolagem automática é...", example: "One consequence of mindless scrolling is that fragmented attention becomes your normal state." },
    { phrase: "Digital well-being depends on...", meaning: "O bem-estar digital depende de...", example: "Digital well-being depends on both personal habits and honest platform design." },
    { phrase: "Algorithms can shape our behavior by...", meaning: "Os algoritmos podem moldar nosso comportamento ao...", example: "Algorithms can shape our behavior by rewarding outrage more than calm, thoughtful content." },
    { phrase: "A healthier digital habit would be...", meaning: "Um hábito digital mais saudável seria...", example: "A healthier digital habit would be checking messages at fixed times instead of all day." }
  ],
  listeningScript: "Digital well-being is no longer just a personal lifestyle issue. It has become a serious question about how technology is designed, how attention is monetised, and how much control users actually have over their own habits. Many digital platforms operate within what is often called the attention economy. In this model, attention is valuable because the more time users spend on a platform, the more data, engagement, and advertising revenue the platform can generate. This does not necessarily mean that technology is harmful by nature. Digital tools help us learn, communicate, work, and stay informed. The problem appears when platforms are designed to keep us scrolling, clicking, and checking for as long as possible. Algorithms play a central role in this process: they decide what content appears next, which notifications feel urgent, and what keeps users emotionally engaged. Over time, this can influence not only what people watch, but also how they think, what they believe, and how they feel. Mindless scrolling is one visible consequence, as people open an app for a few minutes and realise much later that they have lost time, focus, and mental energy. A healthier relationship with technology requires intentional use: asking why we are opening an app and whether it supports or distracts from our real priorities. Ultimately, digital well-being is both an individual responsibility and a design responsibility.",
  listeningQuestions: [
    { q: "What does the speaker say about the attention economy?", options: ["It helps people avoid distractions and focus more deeply", "It is based on capturing and keeping users' attention", "It only affects people who work in technology"], answer: "It is based on capturing and keeping users' attention" },
    { q: "Why does the speaker mention algorithms?", options: ["To explain how platforms can influence what people see and how long they stay online", "To argue that algorithms are always neutral and harmless", "To suggest that users have complete control over all digital content"], answer: "To explain how platforms can influence what people see and how long they stay online" },
    { q: "What does the speaker suggest as a healthier approach?", options: ["Avoiding all technology permanently", "Using digital tools with more awareness and intention", "Letting platforms decide how people should spend their time"], answer: "Using digital tools with more awareness and intention" }
  ],
  speakingPrompt: "MISSION — Digital Well-being Policy: Imagine a school, a company, or a social media platform wants to improve digital well-being, and you have been hired to create a responsible policy. Record a 2-minute proposal presenting your policy idea, the problem it solves, one possible benefit, one possible limitation, and how success should be measured. Example: 'Our school will keep phones in lockers during lessons, because the attention economy encourages people to check notifications constantly; we will measure success by students' focus and self-reported stress after one term...'"
},
{
  id: "c1-l3", level: "C1", number: 83, title: "Social Media, Identity and Validation", iconName: "Users",
  objective: "Discuss how social media influences identity, self-esteem, validation, and authentic self-expression, using nuanced opinions and examples.",
  warmupQuestions: [
    "How has social media changed the way people present themselves?",
    "Why do people seek validation online? Is it always negative?",
    "Do you think social media helps or hurts self-esteem more?",
    "Can someone be authentic on social media? Why or why not?"
  ],
  vocabulary: [
    { word: "curated", phonetics: "/kjʊˈreɪtɪd/", meaning: "cuidadosamente selecionado e organizado para criar certa impressão", example: "Her profile is so carefully curated that her life looks permanently perfect." },
    { word: "self-image", phonetics: "/ˌself ˈɪmɪdʒ/", meaning: "autoimagem; a forma como alguém se vê e pensa sobre si", example: "Constant comparison can quietly damage a teenager's self-image." },
    { word: "validation", phonetics: "/ˌvælɪˈdeɪʃən/", meaning: "validação; aprovação que faz a pessoa se sentir aceita", example: "Likes offer quick validation, but the feeling rarely lasts very long." },
    { word: "social comparison", phonetics: "/ˈsoʊʃəl kəmˈpærɪsən/", meaning: "comparação social; comparar-se aos outros em aparência, sucesso ou status", example: "Social comparison is almost unavoidable when everyone's highlights are one tap away." },
    { word: "FOMO (fear of missing out)", phonetics: "/ˈfoʊmoʊ/", meaning: "medo de ficar de fora de experiências gratificantes dos outros", example: "FOMO pushes people to check their phones even during dinner with friends." },
    { word: "online persona", phonetics: "/ˈɑːnlaɪn pərˈsoʊnə/", meaning: "persona online; a identidade que alguém cria ou apresenta na internet", example: "His online persona is confident and funny, although he is quite shy in person." },
    { word: "boundaries", phonetics: "/ˈbaʊndəriz/", meaning: "limites para proteger tempo, energia, privacidade e bem-estar", example: "Setting boundaries might mean never posting about your children or your relationship." },
    { word: "authenticity", phonetics: "/ˌɔːθenˈtɪsəti/", meaning: "autenticidade; ser fiel aos próprios valores, sentimentos e identidade", example: "Authenticity online is not sharing everything; it is refusing to perform a false version of yourself." }
  ],
  expressions: [
    { phrase: "Social media can influence identity by...", meaning: "As redes sociais podem influenciar a identidade ao...", example: "Social media can influence identity by rewarding only the most polished version of a person." },
    { phrase: "One problem is that people often...", meaning: "Um problema é que as pessoas frequentemente...", example: "One problem is that people often compare their ordinary days to someone else's best moments." },
    { phrase: "Validation becomes unhealthy when...", meaning: "A validação se torna prejudicial quando...", example: "Validation becomes unhealthy when your mood depends on how a post performs." },
    { phrase: "A culture of comparison can lead to...", meaning: "Uma cultura de comparação pode levar a...", example: "A culture of comparison can lead to insecurity, even among people who seem successful." },
    { phrase: "A healthier approach would be to...", meaning: "Uma abordagem mais saudável seria...", example: "A healthier approach would be to follow accounts that genuinely add value to your life." }
  ],
  listeningScript: "Social media has changed the way people present themselves and the way they understand their own identity. It allows people to express opinions, share achievements, build communities, and stay connected across distance. However, it also encourages constant comparison and a growing desire for validation. One important point is that social media rarely shows life as it actually is. Most people share selected moments, edited images, celebrations, or opinions that support a particular image of who they are. In other words, online identity is often carefully curated. This can create real pressure: when users compare their everyday reality to someone else's highlights, they may feel inadequate, unsuccessful, or less attractive, even when they know the comparison is unfair. Validation is another powerful factor. Likes, comments, shares, and followers can make people feel noticed and appreciated, and that is not necessarily wrong, because human beings naturally want connection and recognition. The problem begins when a person's self-worth becomes too dependent on external approval. Algorithms can intensify this process by showing content that keeps users emotionally engaged, including content that triggers comparison, insecurity, or fear of missing out. A healthier relationship with social media does not always require deleting every app. It may involve setting boundaries, being intentional about what we consume, and remembering that an online persona is not the whole person. Authenticity, in the end, means making conscious choices that reflect your values rather than performing for approval.",
  listeningQuestions: [
    { q: "What is the speaker's main point about social media?", options: ["It only creates negative experiences for users", "It can be helpful, but it strongly influences identity and self-perception", "It is not powerful enough to affect real self-esteem"], answer: "It can be helpful, but it strongly influences identity and self-perception" },
    { q: "Why does the speaker mention validation?", options: ["To explain why approval online can become addictive", "To argue that people should stop caring about others' opinions", "To suggest that validation only happens offline"], answer: "To explain why approval online can become addictive" },
    { q: "What does the speaker suggest as a healthier approach?", options: ["Spending more time online with positive content", "Setting boundaries, being intentional, and focusing on real connections", "Avoiding social media completely"], answer: "Setting boundaries, being intentional, and focusing on real connections" }
  ],
  speakingPrompt: "MISSION — Healthy Social Media Framework: A school has asked you to record a short audio guide for students on using social media in a healthier, more intentional way. Present your framework in about 2 minutes, including one boundary users should set, one type of content to avoid, one type of content to follow, one way to protect self-esteem, and one reminder about online identity. Example: 'First, decide your boundaries before you open the app; validation becomes unhealthy when a number on a screen decides how you feel about yourself...'"
},
{
  id: "c1-l4", level: "C1", number: 84, title: "Procrastination, Motivation and Self-Discipline", iconName: "Calendar",
  objective: "Discuss procrastination, motivation, emotional avoidance, and the role of self-discipline in long-term achievement.",
  warmupQuestions: [
    "Why do people procrastinate even when they know a task matters?",
    "Is procrastination mainly a time-management problem or an emotional problem?",
    "Do you think motivation is necessary before taking action?",
    "What is the difference between discipline and pressure?"
  ],
  vocabulary: [
    { word: "procrastination", phonetics: "/prəˌkræstɪˈneɪʃən/", meaning: "procrastinação; adiar uma tarefa mesmo esperando consequências negativas", example: "Procrastination gave her one calm evening and three stressful nights." },
    { word: "self-discipline", phonetics: "/ˌself ˈdɪsəplɪn/", meaning: "autodisciplina; agir de forma consistente mesmo com pouca motivação", example: "Self-discipline is doing the small task today instead of promising a heroic effort tomorrow." },
    { word: "emotional avoidance", phonetics: "/ɪˈmoʊʃənəl əˈvɔɪdəns/", meaning: "evitação emocional; fugir de tarefa que gera desconforto, medo ou ansiedade", example: "His emotional avoidance looked like laziness, but he was actually afraid of failing." },
    { word: "perfectionism", phonetics: "/pərˈfekʃənɪzəm/", meaning: "perfeccionismo; acreditar que o trabalho precisa ser impecável para ser aceitável", example: "Perfectionism kept her rewriting the first paragraph for an entire week." },
    { word: "willpower", phonetics: "/ˈwɪlpaʊər/", meaning: "força de vontade; esforço mental para controlar impulsos", example: "Willpower alone is a fragile strategy when you are tired and stressed." },
    { word: "accountability", phonetics: "/əˌkaʊntəˈbɪləti/", meaning: "responsabilidade por cumprir ações e compromissos assumidos", example: "Telling a friend about her deadline created the accountability she needed." },
    { word: "momentum", phonetics: "/moʊˈmentəm/", meaning: "impulso; sensação de progresso que facilita continuar", example: "Once she started, momentum carried her through the whole report." },
    { word: "delayed gratification", phonetics: "/dɪˈleɪd ˌɡrætɪfɪˈkeɪʃən/", meaning: "gratificação adiada; aceitar desconforto de curto prazo por resultado melhor depois", example: "Saving money every month is delayed gratification in its purest form." }
  ],
  expressions: [
    { phrase: "Procrastination often happens when...", meaning: "A procrastinação geralmente acontece quando...", example: "Procrastination often happens when a task feels too big to start." },
    { phrase: "The underlying issue may be...", meaning: "A questão por trás disso pode ser...", example: "The underlying issue may be fear of criticism, not poor organisation." },
    { phrase: "Self-discipline requires...", meaning: "A autodisciplina exige...", example: "Self-discipline requires systems that make the right action the easy action." },
    { phrase: "One way to build momentum is...", meaning: "Uma forma de criar impulso é...", example: "One way to build momentum is to work for just ten minutes without judging the result." },
    { phrase: "Delayed gratification matters because...", meaning: "A gratificação adiada importa porque...", example: "Delayed gratification matters because most meaningful goals pay off slowly." }
  ],
  listeningScript: "Procrastination is often misunderstood. Many people assume it is simply a sign of laziness or poor time management, but in many cases it is more closely connected to emotional discomfort. When a task feels too difficult, too boring, too uncertain, or too important, people may avoid it because starting creates anxiety. The problem is that avoidance brings short-term relief while usually creating far more stress later. Perfectionism can make this worse. If someone believes their work must be excellent from the very beginning, they may delay starting because the first attempt will probably feel imperfect. In that situation, procrastination becomes a way to avoid the discomfort of not meeting unrealistic standards. Motivation is also unreliable. Some people wait until they feel inspired, focused, or confident before they act, yet motivation often appears after we begin, not before. A more effective strategy is to reduce the size of the first step. Instead of saying, 'I need to finish the whole project,' someone might say, 'I will work on this for ten minutes.' Small actions can create momentum, and momentum often makes discipline feel easier. Self-discipline is not about being harsh with yourself all the time; it is the ability to act according to your values even when the immediate feeling is resistance. In the long run, discipline depends less on willpower and more on systems, environment, accountability, and tolerating temporary discomfort for a meaningful goal.",
  listeningQuestions: [
    { q: "What does the speaker suggest about procrastination?", options: ["It is usually caused by laziness alone", "It often involves avoiding uncomfortable emotions", "It can only be solved by working longer hours"], answer: "It often involves avoiding uncomfortable emotions" },
    { q: "Why does the speaker mention perfectionism?", options: ["To show that unrealistic standards can make people delay starting", "To argue that perfectionism always improves performance", "To suggest that mistakes should be avoided at all costs"], answer: "To show that unrealistic standards can make people delay starting" },
    { q: "What does the speaker recommend?", options: ["Waiting until motivation appears naturally", "Starting with small actions that create momentum", "Ignoring long-term goals completely"], answer: "Starting with small actions that create momentum" }
  ],
  speakingPrompt: "MISSION — Self-Discipline Strategy: A friend keeps procrastinating on an important goal — for example, studying English, finishing a thesis, or starting a business — and asks for your help. Record a 2-minute coaching message creating a strategy for them. Include the goal they are avoiding, the emotion behind the procrastination, one small first step, one environment change, and one way to stay accountable. Example: 'The underlying issue may be perfectionism, so forget the whole project: one way to build momentum is to study for ten minutes after breakfast, with your phone in another room...'"
},
{
  id: "c1-l5", level: "C1", number: 85, title: "Decision Making Under Pressure", iconName: "Star",
  objective: "Discuss how people make decisions under pressure and deal with risk, uncertainty, cognitive bias, and long-term consequences.",
  warmupQuestions: [
    "How do you usually react when you need to make a decision quickly?",
    "Do you trust your intuition when you are under pressure?",
    "What kinds of decisions become harder when emotions are involved?",
    "Is it better to make a decision quickly or delay it until you feel certain?"
  ],
  vocabulary: [
    { word: "high-stakes decision", phonetics: "/haɪ steɪks dɪˈsɪʒən/", meaning: "decisão de alto risco, com consequências sérias ou importantes", example: "Choosing a business partner is a high-stakes decision that deserves slow thinking." },
    { word: "uncertainty", phonetics: "/ʌnˈsɜːrtənti/", meaning: "incerteza; situação em que o resultado não é claro nem previsível", example: "Good leaders can act despite uncertainty without pretending it does not exist." },
    { word: "cognitive bias", phonetics: "/ˈkɑːɡnətɪv ˈbaɪəs/", meaning: "viés cognitivo; atalho mental que distorce o julgamento", example: "Confirmation bias is a cognitive bias that makes us notice only evidence we already agree with." },
    { word: "risk assessment", phonetics: "/rɪsk əˈsesmənt/", meaning: "avaliação de riscos; identificar riscos e avaliar sua gravidade", example: "A quick risk assessment would have revealed that the deadline was unrealistic." },
    { word: "intuition", phonetics: "/ˌɪntuˈɪʃən/", meaning: "intuição; julgamento rápido, sem raciocínio consciente detalhado", example: "Her intuition warned her about the contract, and later she found the hidden clause." },
    { word: "impulse", phonetics: "/ˈɪmpʌls/", meaning: "impulso; desejo repentino de agir sem pensar com cuidado", example: "Buying the car was pure impulse, and he regretted it within a month." },
    { word: "trade-off", phonetics: "/ˈtreɪd ɔːf/", meaning: "compensação; escolher uma opção aceitando uma desvantagem", example: "Every career move involves a trade-off between security and growth." },
    { word: "regret", phonetics: "/rɪˈɡret/", meaning: "arrependimento; sentimento negativo sobre decisão passada", example: "Fear of regret can paralyse people more than the decision itself." }
  ],
  expressions: [
    { phrase: "Under pressure, people tend to...", meaning: "Sob pressão, as pessoas tendem a...", example: "Under pressure, people tend to choose whatever brings immediate relief." },
    { phrase: "One possible bias is...", meaning: "Um possível viés é...", example: "One possible bias is overvaluing the most recent information we heard." },
    { phrase: "The main trade-off is...", meaning: "A principal compensação é...", example: "The main trade-off is speed now versus quality later." },
    { phrase: "A high-stakes decision requires...", meaning: "Uma decisão de alto risco exige...", example: "A high-stakes decision requires clarity about what you are willing to sacrifice." },
    { phrase: "The long-term consequence could be...", meaning: "A consequência de longo prazo poderia ser...", example: "The long-term consequence could be losing the team's trust completely." }
  ],
  listeningScript: "Making decisions under pressure is difficult because pressure changes the way we process information. When time is limited or the consequences feel serious, people often focus on immediate relief rather than long-term outcomes. This does not mean that quick decisions are always bad. In some situations, speed is genuinely necessary: a leader, a doctor, or a team member may need to act before all the information is available. The challenge is to avoid confusing speed with impulse. One problem is cognitive bias. Under stress, people may give too much importance to recent information, fear losses more than they value gains, or look only for evidence that confirms what they already believe. Emotions also play a role, because fear, excitement, embarrassment, or pressure from others can make one option feel far more urgent than it really is. A useful strategy is to pause briefly, even if only for a moment, and ask a few questions: What problem am I actually trying to solve? What are the possible consequences? What trade-off am I accepting? And what would I think about this decision tomorrow? In high-stakes situations, perfect certainty is rarely possible. The goal is not to remove all risk, but to make the most responsible choice with the information available. Good decision-making under pressure requires both clarity and humility: clarity to act when action is needed, and humility to recognise uncertainty, limitations, and possible blind spots.",
  listeningQuestions: [
    { q: "What does the speaker say pressure can do?", options: ["It always improves decision-making", "It can make people focus only on short-term relief", "It removes all emotional influence from decisions"], answer: "It can make people focus only on short-term relief" },
    { q: "Why does the speaker mention cognitive bias?", options: ["To show that people may not evaluate options as objectively as they think", "To argue that bias only affects inexperienced people", "To suggest that emotions should always guide decisions"], answer: "To show that people may not evaluate options as objectively as they think" },
    { q: "What strategy does the speaker recommend?", options: ["Making decisions immediately to avoid doubt", "Pausing, identifying trade-offs, and considering long-term consequences", "Ignoring risks and trusting the fastest option"], answer: "Pausing, identifying trade-offs, and considering long-term consequences" }
  ],
  speakingPrompt: "MISSION — Pressure Decision Scenario: Choose one situation and record a 2-minute explanation of how you would decide under pressure: (1) a manager must decide whether to launch a product on time despite quality concerns, (2) a student must choose between a safe opportunity and a risky one that could lead to greater growth, or (3) a team leader must respond quickly after a serious mistake affects the whole group. Include your decision, the main risk, one possible bias, the trade-off involved, and the long-term consequence. Example: 'Under pressure, people tend to protect the deadline, but a high-stakes decision requires asking what the long-term consequence could be for our reputation...'"
},
{
  id: "c1-l6", level: "C1", number: 86, title: "The Future of Work and Human Skills", iconName: "Briefcase",
  objective: "Discuss how automation, AI, hybrid work, and changing industries are reshaping the workplace and increasing the value of human skills.",
  warmupQuestions: [
    "Which jobs do you think are most vulnerable to automation?",
    "What human skills are difficult for technology to replace?",
    "Has remote or hybrid work changed people's relationship with work?",
    "Do you think AI will create more opportunities or more insecurity?"
  ],
  vocabulary: [
    { word: "automation", phonetics: "/ˌɔːtəˈmeɪʃən/", meaning: "automação; uso de tecnologia para tarefas com pouca ou nenhuma intervenção humana", example: "Automation has transformed warehouses, but humans still handle the unexpected problems." },
    { word: "reskilling", phonetics: "/ˌriːˈskɪlɪŋ/", meaning: "requalificação; aprender novas habilidades para outra função ou área", example: "Reskilling allowed the factory worker to move into equipment maintenance." },
    { word: "upskilling", phonetics: "/ʌpˈskɪlɪŋ/", meaning: "aperfeiçoamento; melhorar habilidades atuais para continuar relevante", example: "Upskilling in data analysis made her far more valuable to her team." },
    { word: "job displacement", phonetics: "/dʒɑːb dɪsˈpleɪsmənt/", meaning: "deslocamento de empregos; perda de postos por tecnologia ou reestruturação", example: "Job displacement hits hardest when workers receive no support to retrain." },
    { word: "hybrid work", phonetics: "/ˈhaɪbrɪd wɜːrk/", meaning: "trabalho híbrido; modelo que combina remoto e presencial", example: "Hybrid work gives flexibility, but it can weaken informal collaboration." },
    { word: "human skills", phonetics: "/ˈhjuːmən skɪlz/", meaning: "habilidades humanas como empatia, criatividade, comunicação, liderança e julgamento", example: "Human skills matter most precisely where rules run out and context begins." },
    { word: "adaptability", phonetics: "/əˌdæptəˈbɪləti/", meaning: "adaptabilidade; ajustar-se a novas situações, ferramentas ou expectativas", example: "Adaptability is now mentioned in almost every job advertisement." },
    { word: "job security", phonetics: "/dʒɑːb sɪˈkjʊrəti/", meaning: "segurança no emprego; sensação ou realidade de estabilidade", example: "Job security can no longer depend on doing the same task for thirty years." }
  ],
  expressions: [
    { phrase: "The future of work may require...", meaning: "O futuro do trabalho pode exigir...", example: "The future of work may require learning continuously, not just once at university." },
    { phrase: "One skill that is hard to automate is...", meaning: "Uma habilidade difícil de automatizar é...", example: "One skill that is hard to automate is negotiating with an emotional client." },
    { phrase: "Automation could lead to...", meaning: "A automação poderia levar a...", example: "Automation could lead to shorter working weeks, or simply to fewer jobs." },
    { phrase: "The main concern for workers is...", meaning: "A principal preocupação dos trabalhadores é...", example: "The main concern for workers is being replaced faster than they can retrain." },
    { phrase: "Companies should invest in...", meaning: "As empresas deveriam investir em...", example: "Companies should invest in training before they invest in replacing people." }
  ],
  listeningScript: "The future of work is not only about machines replacing people. It is also about how technology changes the value of different skills. Automation and artificial intelligence can make companies more efficient: they handle repetitive tasks, process data quickly, and support decision-making. For businesses, this can reduce costs and increase productivity. However, these changes also create uncertainty. Some roles may disappear, while others may be transformed, and workers may feel constant pressure to keep learning, adapt quickly, and prove that their skills are still relevant. This is where human skills become increasingly important. Abilities such as communication, empathy, leadership, creativity, ethical judgment, and complex problem-solving are difficult to automate because they depend on context, relationships, and emotional intelligence. Technical skills still matter, but they may become outdated more quickly than before. For that reason, reskilling and upskilling are becoming essential: workers need to learn new tools, but they also need to develop the ability to keep learning throughout their careers. Companies also have a responsibility. If technology changes the nature of work, organisations should not simply expect employees to adapt alone; they can offer training, mentoring, flexible learning opportunities, and clearer career pathways. In my view, the future of work will not be shaped only by technology. It will also be shaped by the choices we make about people: how we train them, protect them, and help them contribute meaningfully in a changing economy.",
  listeningQuestions: [
    { q: "What does the speaker say about automation?", options: ["It will only affect low-skilled jobs", "It can increase efficiency but may also create job insecurity", "It will completely remove the need for human workers"], answer: "It can increase efficiency but may also create job insecurity" },
    { q: "Why does the speaker mention human skills?", options: ["To suggest that technical skills are no longer useful", "To explain why abilities like judgment, empathy, and communication may become more valuable", "To argue that technology cannot support workers in any way"], answer: "To explain why abilities like judgment, empathy, and communication may become more valuable" },
    { q: "What does the speaker recommend?", options: ["Waiting until jobs disappear before learning new skills", "Developing adaptability, reskilling, and lifelong learning habits", "Avoiding technology in order to protect traditional jobs"], answer: "Developing adaptability, reskilling, and lifelong learning habits" }
  ],
  speakingPrompt: "MISSION — Future-Ready Worker Profile: A career podcast has invited you to describe a professional who is truly prepared for the future of work. Record a 2-minute profile including their main technical skill, two human skills, one habit for continuous learning, one risk they need to prepare for, and one way their company could support them. Example: 'The future of work may require constant upskilling, but one skill that is hard to automate is ethical judgment, so companies should invest in mentoring, not only in software...'"
},
{
  id: "c1-l7", level: "C1", number: 87, title: "Professional Identity and Personal Branding", iconName: "Star",
  objective: "Discuss professional identity, personal branding, reputation, authenticity, and self-promotion in modern careers.",
  warmupQuestions: [
    "How do people build a professional image today?",
    "Is personal branding useful, or does it make people seem artificial?",
    "How important is online presence for career opportunities?",
    "Can someone promote themselves and still remain authentic?"
  ],
  vocabulary: [
    { word: "professional identity", phonetics: "/prəˈfeʃənəl aɪˈdentəti/", meaning: "identidade profissional; como alguém se entende e se apresenta profissionalmente", example: "Her professional identity is built on calm problem-solving under pressure." },
    { word: "personal branding", phonetics: "/ˈpɜːrsənəl ˈbrændɪŋ/", meaning: "marca pessoal; apresentação intencional de habilidades, valores e reputação", example: "Personal branding helped the independent consultant attract clients without advertising." },
    { word: "reputation", phonetics: "/ˌrepjəˈteɪʃən/", meaning: "reputação; opinião geral dos outros baseada em ações e comunicação", example: "A reputation takes years to build and one careless post to damage." },
    { word: "self-promotion", phonetics: "/ˌself prəˈmoʊʃən/", meaning: "autopromoção; falar das próprias conquistas, habilidades ou valor", example: "Self-promotion feels uncomfortable for people raised to be modest about success." },
    { word: "credibility", phonetics: "/ˌkredəˈbɪləti/", meaning: "credibilidade; qualidade de ser confiável e acreditado", example: "Credibility grows when your claims are consistently supported by results." },
    { word: "authenticity", phonetics: "/ˌɔːθenˈtɪsəti/", meaning: "autenticidade; ser genuíno e consistente com valores e personalidade", example: "Authenticity does not mean sharing everything; it means not pretending to be someone else." },
    { word: "networking", phonetics: "/ˈnetwɜːrkɪŋ/", meaning: "networking; construir relações profissionais que geram oportunidades", example: "Networking works best when you offer help before asking for favours." },
    { word: "visibility", phonetics: "/ˌvɪzəˈbɪləti/", meaning: "visibilidade; grau em que alguém é notado e lembrado profissionalmente", example: "Visibility without substance attracts attention but rarely earns trust." }
  ],
  expressions: [
    { phrase: "A strong professional identity is based on...", meaning: "Uma identidade profissional forte se baseia em...", example: "A strong professional identity is based on consistent values, not slogans." },
    { phrase: "Personal branding becomes artificial when...", meaning: "A marca pessoal se torna artificial quando...", example: "Personal branding becomes artificial when image matters more than actual work." },
    { phrase: "Credibility is built through...", meaning: "A credibilidade se constrói por meio de...", example: "Credibility is built through evidence, consistency, and how you treat people." },
    { phrase: "Self-promotion can be useful if...", meaning: "A autopromoção pode ser útil se...", example: "Self-promotion can be useful if it helps others understand the value you offer." },
    { phrase: "Authenticity matters because...", meaning: "A autenticidade importa porque...", example: "Authenticity matters because audiences eventually notice a performance." }
  ],
  listeningScript: "Personal branding has become a common part of modern professional life. People are often encouraged to build a strong online presence, share their achievements, and communicate their value clearly. For some people, this feels empowering: it gives them more control over how they are perceived and can help them access opportunities that might not appear through traditional paths. For others, personal branding feels deeply uncomfortable. It can seem artificial, self-centred, or even exhausting, especially when it becomes a constant performance rather than a genuine expression of professional identity. The key question is not whether people should have a personal brand. In reality, everyone already has some kind of reputation. The real question is whether that reputation is intentional, accurate, and supported by real evidence. Credibility is built over time through consistency. It is not enough to claim that you are reliable, creative, strategic, or experienced; people need to see examples of your work, your decisions, your communication style, and the way you treat others. Self-promotion can be useful when it helps others understand what you do and what value you can offer. However, it becomes a problem when image becomes more important than substance. In my view, authentic personal branding is not about pretending to be impressive all the time. It is about communicating your strengths, values, and professional direction honestly, while continuing to develop the skills that make your reputation meaningful.",
  listeningQuestions: [
    { q: "What does the speaker say personal branding should not be?", options: ["A way to communicate value clearly", "A performance based on exaggeration", "A tool for professional visibility"], answer: "A performance based on exaggeration" },
    { q: "Why does the speaker mention credibility?", options: ["To show that reputation depends on consistency, skills, and trust", "To argue that confidence is more important than ability", "To suggest that people should avoid showing their work"], answer: "To show that reputation depends on consistency, skills, and trust" },
    { q: "What does the speaker recommend?", options: ["Copying other professionals' online identities", "Building visibility through honest communication and real evidence", "Promoting yourself as much as possible regardless of substance"], answer: "Building visibility through honest communication and real evidence" }
  ],
  speakingPrompt: "MISSION — Professional Brand Statement: You are introducing yourself at a professional networking event, or presenting a fictional professional you admire. Record a 2-minute brand statement including the professional area, one key strength, one value you want to communicate, one piece of evidence, and one way to build visibility without losing authenticity. Example: 'A strong professional identity is based on trust, so credibility is built through results: last year I led a project that... and I share what I learn so others can benefit too.'"
},
{
  id: "c1-l8", level: "C1", number: 88, title: "Lifelong Learning in a Fast-Changing World", iconName: "BookOpen",
  objective: "Discuss lifelong learning, adaptability, critical thinking, skill obsolescence, and self-directed learning in a rapidly changing world.",
  warmupQuestions: [
    "Why has lifelong learning become more important today?",
    "What skills can become outdated quickly in modern careers?",
    "Do you prefer structured learning or self-directed learning?",
    "How can people stay motivated to keep learning after formal education?"
  ],
  vocabulary: [
    { word: "lifelong learning", phonetics: "/ˈlaɪflɔːŋ ˈlɜːrnɪŋ/", meaning: "aprendizagem ao longo da vida; desenvolvimento contínuo de conhecimento e habilidades", example: "Lifelong learning is now a career requirement, not a personal hobby." },
    { word: "skill obsolescence", phonetics: "/skɪl ˌɑːbsəˈlesəns/", meaning: "obsolescência de habilidades; uma habilidade perde utilidade com mudanças tecnológicas ou sociais", example: "Skill obsolescence can quietly turn twenty years of experience into a disadvantage." },
    { word: "self-directed learning", phonetics: "/ˌself dəˈrektɪd ˈlɜːrnɪŋ/", meaning: "aprendizagem autodirigida; guiada pelos objetivos e escolhas do próprio aluno", example: "Self-directed learning works when learners set clear goals and seek feedback." },
    { word: "adaptability", phonetics: "/əˌdæptəˈbɪləti/", meaning: "adaptabilidade; ajustar-se a novas condições, ferramentas ou expectativas", example: "Adaptability protects experienced professionals when their industry changes direction." },
    { word: "critical thinking", phonetics: "/ˈkrɪtɪkəl ˈθɪŋkɪŋ/", meaning: "pensamento crítico; avaliar informações e fazer julgamentos fundamentados", example: "Critical thinking helps learners separate reliable knowledge from fashionable nonsense." },
    { word: "learning curve", phonetics: "/ˈlɜːrnɪŋ kɜːrv/", meaning: "curva de aprendizagem; processo de melhorar gradualmente em algo novo", example: "The learning curve is steep at first, then progress suddenly accelerates." },
    { word: "intellectual humility", phonetics: "/ˌɪntəˈlektʃuəl hjuːˈmɪləti/", meaning: "humildade intelectual; reconhecer limites do próprio conhecimento e seguir aberto a aprender", example: "Intellectual humility allows experts to say 'I don't know yet' without shame." },
    { word: "feedback literacy", phonetics: "/ˈfiːdbæk ˈlɪtərəsi/", meaning: "capacidade de entender, avaliar e usar feedback de forma eficaz", example: "Feedback literacy turns criticism from a threat into useful information." }
  ],
  expressions: [
    { phrase: "Lifelong learning matters because...", meaning: "A aprendizagem contínua importa porque...", example: "Lifelong learning matters because knowledge now expires faster than careers do." },
    { phrase: "One skill that may become outdated is...", meaning: "Uma habilidade que pode se tornar obsoleta é...", example: "One skill that may become outdated is memorising information that AI retrieves instantly." },
    { phrase: "Self-directed learning requires...", meaning: "A aprendizagem autodirigida exige...", example: "Self-directed learning requires discipline, curiosity, and honest self-assessment." },
    { phrase: "A steep learning curve can...", meaning: "Uma curva de aprendizagem íngreme pode...", example: "A steep learning curve can discourage beginners unless they receive good feedback early." },
    { phrase: "Intellectual humility helps people...", meaning: "A humildade intelectual ajuda as pessoas a...", example: "Intellectual humility helps people update their opinions instead of defending old mistakes." }
  ],
  listeningScript: "In the past, many people imagined education as a stage of life: you studied, graduated, found a career, and then applied what you had learned for many years. That model is becoming less realistic. Technology, industries, and social expectations are changing so quickly that knowledge can become outdated faster than people expect. This does not mean that experience has no value. Experience can provide judgment, perspective, and confidence; however, experience becomes less useful when it turns into resistance to new ideas. One challenge today is skill obsolescence. A tool, method, or professional routine that was valuable a few years ago may no longer be enough, and workers may need to reskill, update their knowledge, or rethink how they solve problems. Lifelong learning requires more than taking occasional courses. It involves curiosity, self-direction, feedback, and intellectual humility, which means recognising that you do not know everything and that your current knowledge may need to change. Feedback is also essential: it can reveal blind spots and help people improve faster, but only if they are willing to listen and apply it. In my view, the most valuable professionals are not necessarily those who already know the most. They are the ones who can keep learning, question assumptions, adapt to change, and remain open without losing depth or critical thinking. In a fast-changing world, the ability to learn may be the skill that protects all the others.",
  listeningQuestions: [
    { q: "What does the speaker say about learning today?", options: ["It mainly ends after school or university", "It has become a continuous process throughout life", "It is only necessary for people in technical careers"], answer: "It has become a continuous process throughout life" },
    { q: "Why does the speaker mention intellectual humility?", options: ["To show that learning requires recognizing what we do not know", "To argue that confidence is unnecessary", "To suggest that experienced people do not need feedback"], answer: "To show that learning requires recognizing what we do not know" },
    { q: "What does the speaker recommend?", options: ["Avoiding new tools until they become easy", "Developing learning habits, adaptability, and openness to feedback", "Focusing only on one skill for an entire career"], answer: "Developing learning habits, adaptability, and openness to feedback" }
  ],
  speakingPrompt: "MISSION — Lifelong Learning Roadmap: A colleague worries about becoming professionally irrelevant and asks you to design a learning roadmap for them. Record a 2-minute plan including one skill to develop, one reason it matters, one learning method, one source of feedback, and one habit to maintain progress. Example: 'Lifelong learning matters because your current software skills may become outdated, so self-directed learning requires a weekly routine: two focused sessions, plus feedback from a mentor who will tell you the truth...'"
},
{
  id: "c1-l9", level: "C1", number: 89, title: "Feedback, Criticism and Emotional Intelligence", iconName: "Heart",
  objective: "Discuss how people give and receive feedback, manage criticism, regulate emotions, and use emotional intelligence for growth.",
  warmupQuestions: [
    "Why do people often react defensively to feedback?",
    "What is the difference between useful feedback and harmful criticism?",
    "Do you find it easier to give feedback or receive it?",
    "Can criticism be uncomfortable and still be valuable?"
  ],
  vocabulary: [
    { word: "constructive feedback", phonetics: "/kənˈstrʌktɪv ˈfiːdbæk/", meaning: "feedback construtivo; específico, respeitoso e focado em melhoria", example: "Constructive feedback names the problem and suggests a concrete next step." },
    { word: "destructive criticism", phonetics: "/dɪˈstrʌktɪv ˈkrɪtɪsɪzəm/", meaning: "crítica destrutiva; ataca a pessoa em vez de ajudá-la a melhorar", example: "Calling someone lazy is destructive criticism, not useful information." },
    { word: "emotional intelligence", phonetics: "/ɪˈmoʊʃənəl ɪnˈtelɪdʒəns/", meaning: "inteligência emocional; entender, gerenciar e responder às emoções com eficácia", example: "Emotional intelligence helps leaders deliver hard truths without humiliating anyone." },
    { word: "defensiveness", phonetics: "/dɪˈfensɪvnəs/", meaning: "postura defensiva; proteger-se em vez de ouvir abertamente", example: "Defensiveness often appears before we have even understood the criticism." },
    { word: "self-awareness", phonetics: "/ˌself əˈwernəs/", meaning: "autoconsciência; perceber as próprias emoções, hábitos e reações", example: "Self-awareness lets you notice irritation before it becomes an argument." },
    { word: "emotional regulation", phonetics: "/ɪˈmoʊʃənəl ˌreɡjəˈleɪʃən/", meaning: "regulação emocional; gerenciar reações emocionais antes de responder", example: "Emotional regulation is pausing to breathe instead of replying in anger." },
    { word: "blind spot", phonetics: "/blaɪnd spɑːt/", meaning: "ponto cego; algo sobre você que os outros percebem, mas você não vê facilmente", example: "Her blind spot was interrupting people whenever she felt enthusiastic." },
    { word: "growth mindset", phonetics: "/ɡroʊθ ˈmaɪndset/", meaning: "mentalidade de crescimento; acreditar que habilidades melhoram com esforço e feedback", example: "A growth mindset treats a failed presentation as data, not as a verdict." }
  ],
  expressions: [
    { phrase: "Constructive feedback should...", meaning: "O feedback construtivo deveria...", example: "Constructive feedback should describe behaviour, not attack personality." },
    { phrase: "People become defensive when...", meaning: "As pessoas ficam defensivas quando...", example: "People become defensive when criticism feels like a judgment of their worth." },
    { phrase: "One blind spot might be...", meaning: "Um ponto cego pode ser...", example: "One blind spot might be assuming silence in a meeting means agreement." },
    { phrase: "Emotional intelligence helps people...", meaning: "A inteligência emocional ajuda as pessoas a...", example: "Emotional intelligence helps people pause before reacting and choose a mature response." },
    { phrase: "Criticism becomes harmful when...", meaning: "A crítica se torna prejudicial quando...", example: "Criticism becomes harmful when it is vague, public, and offers no path forward." }
  ],
  listeningScript: "Feedback is one of the most important tools for growth, but it is also one of the most difficult things to receive well. Part of the difficulty is that feedback often challenges the way we see ourselves. If someone tells us that our presentation was unclear, our communication was too direct, or our work needs more structure, we may hear more than the actual message; we may hear, 'I am not good enough.' That is where defensiveness begins. Instead of listening, people may explain, justify, interrupt, or reject the comment immediately. This reaction is understandable, but it can prevent learning. Of course, not all criticism is useful. Constructive feedback is specific, respectful, and focused on behaviour or improvement, whereas destructive criticism attacks the person, uses vague judgment, or offers no path forward. Emotional intelligence matters because it helps people pause before reacting: a person with emotional awareness can notice discomfort without letting it control the entire conversation. A useful response is to ask: What part of this feedback is accurate? What can I learn from it? Is there a specific action I can take? Sometimes feedback reveals blind spots, patterns we do not notice in ourselves but that affect other people, and although this can be uncomfortable, it can also be extremely valuable. Receiving feedback well does not mean agreeing with everything; it means listening carefully, asking questions, separating your self-worth from your performance, and deciding what to improve.",
  listeningQuestions: [
    { q: "What does the speaker say about feedback?", options: ["It is only useful when it is positive", "It can feel uncomfortable because it challenges self-image", "It should always be ignored if it feels personal"], answer: "It can feel uncomfortable because it challenges self-image" },
    { q: "Why does the speaker mention emotional regulation?", options: ["To show that people should suppress all emotions", "To explain how people can pause before reacting defensively", "To argue that emotions make feedback impossible"], answer: "To explain how people can pause before reacting defensively" },
    { q: "What does the speaker recommend?", options: ["Rejecting criticism that feels uncomfortable", "Asking questions, looking for useful information, and responding calmly", "Agreeing with all feedback without thinking"], answer: "Asking questions, looking for useful information, and responding calmly" }
  ],
  speakingPrompt: "MISSION — Feedback Conversation Strategy: You must handle a difficult feedback conversation at work — either giving criticism to a colleague or receiving it from your manager. Record a 2-minute strategy describing the situation, the emotional challenge, one constructive phrase you will use, one question you will ask, and one action you will take after the conversation. Example: 'People become defensive when they feel attacked, so I will start with a specific observation: constructive feedback should focus on behaviour, and I will ask, what would help you most next time?'"
},
{
  id: "c1-l10", level: "C1", number: 90, title: "Career Reinvention and the Fear of Starting Over", iconName: "Plane",
  objective: "Discuss career reinvention, professional identity, risk, purpose, stability, and the emotional challenge of starting over.",
  warmupQuestions: [
    "Why do some people feel the need to reinvent their careers?",
    "What makes starting over professionally so intimidating?",
    "Is career stability still realistic in today's job market?",
    "Would you rather stay in a safe career or take a risk for more purpose?"
  ],
  vocabulary: [
    { word: "career reinvention", phonetics: "/kəˈrɪr ˌriːɪnˈvenʃən/", meaning: "reinvenção de carreira; mudar ou redefinir trajetória, identidade ou objetivos profissionais", example: "Career reinvention at forty-five felt terrifying, but staying felt worse." },
    { word: "starting over", phonetics: "/ˈstɑːrtɪŋ ˈoʊvər/", meaning: "começar de novo, em nova área, muitas vezes com menos certeza ou status", example: "Starting over does not erase experience; it redirects it." },
    { word: "transferable skills", phonetics: "/trænsˈfɜːrəbəl skɪlz/", meaning: "habilidades transferíveis; aplicáveis a diferentes funções, setores ou contextos", example: "Teaching gave her transferable skills in communication, patience, and planning." },
    { word: "professional identity", phonetics: "/prəˈfeʃənəl aɪˈdentəti/", meaning: "identidade profissional; como alguém se vê e se apresenta em relação ao trabalho", example: "Leaving law meant grieving a professional identity she had built for decades." },
    { word: "stability", phonetics: "/stəˈbɪləti/", meaning: "estabilidade; segurança e previsibilidade no trabalho ou na vida", example: "Stability matters more once you have children and a mortgage." },
    { word: "purpose", phonetics: "/ˈpɜːrpəs/", meaning: "propósito; razão mais profunda por trás das escolhas ou do trabalho", example: "Purpose cannot pay the bills alone, but its absence has a cost too." },
    { word: "opportunity cost", phonetics: "/ˌɑːpərˈtuːnəti kɔːst/", meaning: "custo de oportunidade; o que se abre mão ao escolher um caminho em vez de outro", example: "The opportunity cost of the safe job was ten more years of quiet frustration." },
    { word: "resilience", phonetics: "/rɪˈzɪliəns/", meaning: "resiliência; recuperar-se, adaptar-se e continuar após contratempos ou incerteza", example: "Resilience grows when setbacks are treated as information, not identity." }
  ],
  expressions: [
    { phrase: "Career reinvention often requires...", meaning: "A reinvenção de carreira geralmente exige...", example: "Career reinvention often requires accepting a temporary loss of status." },
    { phrase: "The fear of starting over comes from...", meaning: "O medo de começar de novo vem de...", example: "The fear of starting over comes from imagining that previous years were wasted." },
    { phrase: "A transferable skill could be...", meaning: "Uma habilidade transferível poderia ser...", example: "A transferable skill could be leading a team through a difficult change." },
    { phrase: "The opportunity cost is...", meaning: "O custo de oportunidade é...", example: "The opportunity cost is the promotion you would probably receive next year." },
    { phrase: "A meaningful career should...", meaning: "Uma carreira significativa deveria...", example: "A meaningful career should respect both your values and your financial reality." }
  ],
  listeningScript: "Career reinvention is not always about failure. Sometimes it happens because a person's values, goals, or circumstances have changed. From the outside, a career may look successful: someone may have a stable position, professional experience, and a clear identity in their field. But internally, they may feel disconnected from the work they are doing or from the future they are building. Starting over can feel frightening because work is not only a source of income; it is also connected to identity, status, routine, confidence, and how other people see us. One fear is the idea of losing progress, as people ask themselves, 'Did I waste years building this career?' or 'Will I have to begin from zero?' But starting over does not necessarily mean starting from zero. Many skills are transferable: communication, problem-solving, leadership, organisation, creativity, and emotional intelligence can be valuable across very different careers. At the same time, career reinvention should not be romanticised, because a major transition may involve financial risk, uncertainty, extra training, and temporary discomfort. That is why planning matters. Before changing paths, people can research the new field, speak to professionals, test small projects, identify transferable skills, and understand the opportunity cost. In my view, meaningful career change requires both courage and realism: courage helps people question a path that no longer fits, while realism helps them prepare for the consequences of choosing something new.",
  listeningQuestions: [
    { q: "What does the speaker say about career reinvention?", options: ["It is always a sign that someone failed in their previous career", "It can be a response to changing values, goals, or circumstances", "It should only happen when someone has no other option"], answer: "It can be a response to changing values, goals, or circumstances" },
    { q: "Why does the speaker mention transferable skills?", options: ["To show that people may carry valuable experience into a new path", "To argue that previous experience becomes useless after a career change", "To suggest that career changes require no preparation"], answer: "To show that people may carry valuable experience into a new path" },
    { q: "What is the speaker's main message?", options: ["Starting over means losing everything you built before", "Career reinvention is possible when people combine courage with planning", "Stability should always be chosen over purpose"], answer: "Career reinvention is possible when people combine courage with planning" }
  ],
  speakingPrompt: "MISSION — Career Reinvention Plan: A friend is considering a major professional change and asks for your advice. Record a 2-minute realistic plan including the career they want to leave, the new direction they are considering, two transferable skills, one risk to prepare for, and one first step to test the transition before quitting. Example: 'Career reinvention often requires patience, so do not resign yet: a transferable skill could be your project management, and the opportunity cost is smaller if you test the new field with one small project first...'"
},
{
  "id": "c1-l11",
  "level": "C1",
  "number": 91,
  "title": "The Art of Saying No",
  "iconName": "Hand",
  "objective": "Decline requests with clarity and warmth, set boundaries without guilt, and negotiate alternatives in professional and personal contexts.",
  "warmupQuestions": [
    "When did you last say yes when you meant no? What did it cost you?",
    "In Brazilian culture, is a direct 'no' considered rude? How do people soften it?",
    "Who finds it hardest to hear your no — family, friends, or your boss? Why?",
    "Is saying no a skill or a personality trait? Can it be learned late in life?"
  ],
  "vocabulary": [
    {
      "word": "boundary",
      "phonetics": "/ˈbaʊndəri/",
      "meaning": "limite pessoal",
      "example": "Setting a boundary early prevents resentment later."
    },
    {
      "word": "overcommit",
      "phonetics": "/ˌoʊvərkəˈmɪt/",
      "meaning": "comprometer-se além da conta",
      "example": "She tends to overcommit in December and burns out by January."
    },
    {
      "word": "resentment",
      "phonetics": "/rɪˈzɛntmənt/",
      "meaning": "ressentimento",
      "example": "Unspoken resentment quietly poisons even good relationships."
    },
    {
      "word": "assertive",
      "phonetics": "/əˈsɜːrtɪv/",
      "meaning": "assertivo, firme sem agressividade",
      "example": "An assertive no is short, kind, and final."
    },
    {
      "word": "obligation",
      "phonetics": "/ˌɑːblɪˈɡeɪʃn/",
      "meaning": "obrigação",
      "example": "He helps out of obligation, not out of joy."
    },
    {
      "word": "decline",
      "phonetics": "/dɪˈklaɪn/",
      "meaning": "recusar educadamente",
      "example": "She declined the invitation without over-explaining."
    },
    {
      "word": "bandwidth",
      "phonetics": "/ˈbændwɪdθ/",
      "meaning": "capacidade, tempo disponível (figurado)",
      "example": "I simply don't have the bandwidth for another project."
    },
    {
      "word": "guilt-trip",
      "phonetics": "/ˈɡɪlt trɪp/",
      "meaning": "fazer chantagem emocional",
      "example": "Don't let anyone guilt-trip you into lending money."
    }
  ],
  "expressions": [
    {
      "phrase": "I'd love to, but I can't",
      "meaning": "Eu adoraria, mas não posso",
      "example": "I'd love to help you move, but I can't this weekend."
    },
    {
      "phrase": "That doesn't work for me",
      "meaning": "Isso não funciona para mim",
      "example": "Saturday morning doesn't work for me; how about Sunday?"
    },
    {
      "phrase": "Let me think about it and get back to you",
      "meaning": "Deixa eu pensar e te respondo",
      "example": "Let me think about it and get back to you tomorrow."
    },
    {
      "phrase": "I'm going to have to pass",
      "meaning": "Vou ter que passar / recusar",
      "example": "I'm going to have to pass on the extra shift."
    },
    {
      "phrase": "Not this time, but keep me in mind",
      "meaning": "Desta vez não, mas lembre de mim",
      "example": "Not this time, but keep me in mind for the next one."
    }
  ],
  "listeningScript": "For years, Marina was the person everyone called. A colleague needed a shift covered, a cousin needed a ride to the airport, a neighbour needed help moving a sofa up three flights of stairs. She said yes so automatically that the word had stopped meaning anything. Then, one Sunday, exhausted and quietly furious, she realised the resentment she felt was not really aimed at other people. It was aimed at herself, for never giving them the chance to hear an honest answer. Psychologists call this the approval trap: we imagine a no will cost us love or respect, so we pay with our time instead. Yet research on relationships suggests the opposite. People who set clear boundaries are usually trusted more, not less, because their yes actually means something. The trick, Marina discovered, was not becoming cold or blunt. A good no, she learned, has three parts: gratitude, clarity, and, when possible, an alternative. 'Thanks for thinking of me. I can't take this on this week. Have you tried Rafael?' What surprised her most was how rarely people reacted badly. Most simply said, 'No problem,' and moved on. The catastrophe she had rehearsed in her head almost never happened. Saying no, it turned out, was not rejection. It was information — and honest information, delivered kindly, is a form of respect. And there is a quieter dividend she had not expected: her calendar, once a record of other people's priorities, finally began to reflect her own, and the few commitments she kept received the energy they deserved.",
  "listeningQuestions": [
    {
      "q": "Why did Marina resent other people at first?",
      "options": [
        "They demanded too much",
        "She never gave honest answers",
        "They never thanked her"
      ],
      "answer": "She never gave honest answers"
    },
    {
      "q": "According to the script, people with clear boundaries are usually...",
      "options": [
        "trusted less",
        "avoided by friends",
        "trusted more"
      ],
      "answer": "trusted more"
    },
    {
      "q": "What are the three parts of a good no?",
      "options": [
        "Gratitude, clarity, alternative",
        "Apology, excuse, promise",
        "Silence, delay, refusal"
      ],
      "answer": "Gratitude, clarity, alternative"
    }
  ],
  "speakingPrompt": "Your mission: A close friend asks you to co-sign a loan / lend a large sum, and your boss asks you to work every weekend for a month. Persuade each of them that your no is final — without damaging the relationship. Use gratitude, clarity, and an alternative for both, and convince your teacher that you have not simply avoided conflict."
},
{
  "id": "c1-l12",
  "level": "C1",
  "number": 92,
  "title": "Impostor Syndrome",
  "iconName": "Drama",
  "objective": "Discuss self-doubt at work, distinguish competence from confidence, and reframe achievements using evidence-based language.",
  "warmupQuestions": [
    "Have you ever felt like a fraud despite clear evidence you were qualified?",
    "Why might high achievers be more vulnerable to impostor feelings than beginners?",
    "Does social media make impostor syndrome worse, or does it expose everyone equally?",
    "Should leaders admit self-doubt publicly? What are the risks?"
  ],
  "vocabulary": [
    {
      "word": "impostor",
      "phonetics": "/ɪmˈpɑːstər/",
      "meaning": "impostor",
      "example": "He felt like an impostor at the conference."
    },
    {
      "word": "competence",
      "phonetics": "/ˈkɑːmpɪtəns/",
      "meaning": "competência",
      "example": "Competence grows quietly through repetition."
    },
    {
      "word": "attribute",
      "phonetics": "/əˈtrɪbjuːt/",
      "meaning": "atribuir",
      "example": "She attributes her success entirely to luck."
    },
    {
      "word": "fraud",
      "phonetics": "/frɔːd/",
      "meaning": "fraude; farsante",
      "example": "Nobody had called her a fraud except herself."
    },
    {
      "word": "reassurance",
      "phonetics": "/ˌriːəˈʃʊrəns/",
      "meaning": "tranquilização, confirmação",
      "example": "Constant reassurance rarely cures deep insecurity."
    },
    {
      "word": "undermine",
      "phonetics": "/ˌʌndərˈmaɪn/",
      "meaning": "minar, enfraquecer",
      "example": "Self-doubt can undermine even strong performance."
    },
    {
      "word": "merit",
      "phonetics": "/ˈmɛrɪt/",
      "meaning": "mérito",
      "example": "The promotion was based on merit, not connections."
    },
    {
      "word": "vulnerable",
      "phonetics": "/ˈvʌlnərəbl/",
      "meaning": "vulnerável",
      "example": "Admitting doubt makes a leader seem vulnerable — and human."
    }
  ],
  "expressions": [
    {
      "phrase": "I just got lucky",
      "meaning": "Foi só sorte",
      "example": "I just got lucky with that presentation, honestly."
    },
    {
      "phrase": "Any day now they'll figure me out",
      "meaning": "Qualquer dia vão me descobrir",
      "example": "Any day now they'll figure me out and fire me."
    },
    {
      "phrase": "Fake it till you make it",
      "meaning": "Finja até conseguir",
      "example": "Fake it till you make it is terrible advice for surgeons."
    },
    {
      "phrase": "Out of my depth",
      "meaning": "Fora da minha profundidade / além da capacidade",
      "example": "In that meeting I felt completely out of my depth."
    },
    {
      "phrase": "Give yourself some credit",
      "meaning": "Reconheça seu mérito",
      "example": "Give yourself some credit — you earned this."
    }
  ],
  "listeningScript": "When Daniel, a surgeon with fifteen years of experience, was invited to teach at a university hospital, his first thought was not pride. It was panic. 'They've made a mistake,' he told his wife. 'Any day now they'll figure me out.' Daniel suffers from what psychologists call impostor syndrome: the persistent belief that your success is undeserved and that exposure is imminent. Paradoxically, it rarely afflicts the genuinely incompetent. It targets conscientious high achievers who attribute every success to luck or timing, while treating every setback as proof of inadequacy. A compliment is discounted; a criticism is memorised. Interestingly, the feeling often intensifies after promotion, because the new role resets the sense of mastery. What helps is not empty reassurance — 'You're amazing!' — which the impostor mind dismisses instantly. What helps is evidence. Therapists suggest keeping a record of concrete achievements, feedback, and problems actually solved, then reading it when the voice of doubt gets loud. Another strategy is to separate feelings from facts: feeling like a fraud is not the same as being one. Daniel now tells his students that doubt, in moderation, is not a defect. It keeps doctors careful. The goal is not to eliminate it, but to stop letting it make the decisions. Over time, he noticed something else: naming the feeling aloud, especially to peers he respected, robbed it of its power, because nearly everyone confessed to hearing exactly the same inner voice.",
  "listeningQuestions": [
    {
      "q": "Who is most affected by impostor syndrome?",
      "options": [
        "The genuinely incompetent",
        "Conscientious high achievers",
        "New employees only"
      ],
      "answer": "Conscientious high achievers"
    },
    {
      "q": "Why does empty reassurance fail?",
      "options": [
        "It is too expensive",
        "The impostor mind dismisses it",
        "It arrives too late"
      ],
      "answer": "The impostor mind dismisses it"
    },
    {
      "q": "What strategy does the script recommend?",
      "options": [
        "Avoid promotions",
        "Keep a record of evidence",
        "Work longer hours"
      ],
      "answer": "Keep a record of evidence"
    }
  ],
  "speakingPrompt": "Your mission: A brilliant colleague wants to refuse a promotion because she feels like a fraud. Persuade her to accept it. Use evidence, not empty compliments, separate feelings from facts, and convince her that doubt can coexist with competence."
},
{
  "id": "c1-l13",
  "level": "C1",
  "number": 93,
  "title": "Nostalgia: Was It Really Better?",
  "iconName": "History",
  "objective": "Evaluate nostalgic claims critically, discuss memory bias, and argue whether the past was genuinely better or merely remembered selectively.",
  "warmupQuestions": [
    "What do you miss most from childhood that no longer exists?",
    "When older people say 'in my time it was better', what might they be forgetting?",
    "Has technology made friendships shallower, or just different?",
    "Would you trade today's medicine and comfort for the simplicity of the past?"
  ],
  "vocabulary": [
    {
      "word": "nostalgia",
      "phonetics": "/nɑːˈstældʒə/",
      "meaning": "nostalgia, saudade idealizada",
      "example": "Nostalgia paints the past in warmer colours."
    },
    {
      "word": "selective memory",
      "phonetics": "/sɪˈlɛktɪv ˈmɛməri/",
      "meaning": "memória seletiva",
      "example": "Selective memory keeps the parties, drops the boredom."
    },
    {
      "word": "rosy",
      "phonetics": "/ˈroʊzi/",
      "meaning": "cor-de-rosa, idealizado",
      "example": "His rosy view of the 1980s ignores the inflation."
    },
    {
      "word": "long for",
      "phonetics": "/lɔːŋ fɔːr/",
      "meaning": "ansiar por, sentir falta de",
      "example": "She longs for the slow Sundays of her childhood."
    },
    {
      "word": "bygone",
      "phonetics": "/ˈbaɪɡɔːn/",
      "meaning": "de tempos passados",
      "example": "Bygone eras always look simpler from a distance."
    },
    {
      "word": "hindsight",
      "phonetics": "/ˈhaɪndsaɪt/",
      "meaning": "visão retrospectiva",
      "example": "In hindsight, the warning signs were obvious."
    },
    {
      "word": "decline",
      "phonetics": "/dɪˈklaɪn/",
      "meaning": "declínio",
      "example": "Every generation announces the decline of the next."
    },
    {
      "word": "tangible",
      "phonetics": "/ˈtændʒəbl/",
      "meaning": "tangível, concreto",
      "example": "Vinyl records offer a tangible ritual streaming lacks."
    }
  ],
  "expressions": [
    {
      "phrase": "Back in my day",
      "meaning": "Na minha época",
      "example": "Back in my day, we walked to school."
    },
    {
      "phrase": "The good old days",
      "meaning": "Os bons velhos tempos",
      "example": "The good old days weren't good for everyone."
    },
    {
      "phrase": "They don't make them like they used to",
      "meaning": "Não fazem mais como antigamente",
      "example": "They don't make cars like they used to."
    },
    {
      "phrase": "Rose-tinted glasses",
      "meaning": "Óculos cor-de-rosa",
      "example": "Take off the rose-tinted glasses for a second."
    },
    {
      "phrase": "A simpler time",
      "meaning": "Um tempo mais simples",
      "example": "It was a simpler time — or so we tell ourselves."
    }
  ],
  "listeningScript": "Every generation, it seems, believes the world peaked just after its own childhood. Music was real, neighbours knew each other, children played outside until dark. And some of that is true. Streets in many Brazilian towns genuinely were quieter, and a cassette tape forced you to listen to an album in order, whether you liked every track or not. But nostalgia is a ruthless editor. It keeps the summer holidays and cuts the hours of boredom, the unreliable buses, the inflation that devoured a salary before the end of the month. Psychologists call this rosy retrospection: we remember the past more positively than we experienced it at the time. There is also a simpler mechanism at work. We do not miss the past itself so much as we miss being young in it — having living grandparents, fewer responsibilities, a body that forgave everything. That is why the same decade can be paradise to one person and a nightmare to another who lived it with less money or less freedom. None of this means nostalgia is worthless. It tells us what we value now: slowness, presence, tangible things. The wise response is not to move back, which is impossible, but to smuggle the best of then into now — a phone-free dinner, a handwritten letter, an afternoon with no plan at all. Perhaps that is why old photographs move us so much: they prove that ordinary moments, unremarkable while they were happening, were quietly becoming the very things we would one day ache to recover.",
  "listeningQuestions": [
    {
      "q": "What is rosy retrospection?",
      "options": [
        "Remembering the past more positively than it felt",
        "Forgetting childhood entirely",
        "Preferring old music"
      ],
      "answer": "Remembering the past more positively than it felt"
    },
    {
      "q": "What do we really miss, according to the script?",
      "options": [
        "Old technology",
        "Being young in the past",
        "Inflation"
      ],
      "answer": "Being young in the past"
    },
    {
      "q": "What is the wise response to nostalgia?",
      "options": [
        "Move back in time",
        "Ignore the past",
        "Bring its best values into the present"
      ],
      "answer": "Bring its best values into the present"
    }
  ],
  "speakingPrompt": "Your mission: Your grandfather insists everything was better in his youth and wants to convince the family. Persuade him — respectfully — that some things improved, while conceding what was genuinely lost. Win him over without mocking his memories."
},
{
  "id": "c1-l14",
  "level": "C1",
  "number": 94,
  "title": "The Ethics of Lying",
  "iconName": "Scale",
  "objective": "Debate white lies, honesty versus kindness, and the moral frameworks behind deception in everyday and professional life.",
  "warmupQuestions": [
    "Is a white lie ever the right thing to do? Give a concrete example.",
    "Would you lie to protect a friend's feelings, or a friend's safety? Is there a difference?",
    "Do politicians have a different moral licence to lie than ordinary people?",
    "Can a relationship survive complete, unfiltered honesty?"
  ],
  "vocabulary": [
    {
      "word": "deception",
      "phonetics": "/dɪˈsɛpʃn/",
      "meaning": "engano, decepção",
      "example": "Small deceptions accumulate into distrust."
    },
    {
      "word": "white lie",
      "phonetics": "/waɪt laɪ/",
      "meaning": "mentirinha social",
      "example": "A white lie about the haircut spared her feelings."
    },
    {
      "word": "integrity",
      "phonetics": "/ɪnˈtɛɡrəti/",
      "meaning": "integridade",
      "example": "Integrity means your words match your actions."
    },
    {
      "word": "consequentialism",
      "phonetics": "/ˌkɑːnsəˈkwɛnʃəlɪzəm/",
      "meaning": "consequencialismo",
      "example": "Consequentialism judges actions by their outcomes."
    },
    {
      "word": "blunt",
      "phonetics": "/blʌnt/",
      "meaning": "direto, sem rodeios",
      "example": "His blunt honesty often sounds like cruelty."
    },
    {
      "word": "justify",
      "phonetics": "/ˈdʒʌstɪfaɪ/",
      "meaning": "justificar",
      "example": "Does a good outcome justify a dishonest method?"
    },
    {
      "word": "omission",
      "phonetics": "/oʊˈmɪʃn/",
      "meaning": "omissão",
      "example": "A lie by omission is still a choice to mislead."
    },
    {
      "word": "credibility",
      "phonetics": "/ˌkrɛdəˈbɪləti/",
      "meaning": "credibilidade",
      "example": "One discovered lie destroys years of credibility."
    }
  ],
  "expressions": [
    {
      "phrase": "Honesty is the best policy",
      "meaning": "A honestidade é a melhor política",
      "example": "Honesty is the best policy — usually."
    },
    {
      "phrase": "Spare someone's feelings",
      "meaning": "Poupar os sentimentos de alguém",
      "example": "She lied to spare his feelings."
    },
    {
      "phrase": "A slippery slope",
      "meaning": "Uma ladeira escorregadia",
      "example": "Small lies are a slippery slope to bigger ones."
    },
    {
      "phrase": "The truth hurts",
      "meaning": "A verdade dói",
      "example": "The truth hurts, but lies hurt longer."
    },
    {
      "phrase": "Come clean",
      "meaning": "Confessar, abrir o jogo",
      "example": "He finally came clean about the debt."
    }
  ],
  "listeningScript": "Imagine your friend has cooked all afternoon and asks, beaming, whether you loved the meal. You did not. Do you tell the truth? Most of us lie, instantly and without guilt, and philosophers have argued about that small moment for centuries. Kant insisted that lying is always wrong, because if everyone lied whenever convenient, language itself would collapse — nobody could trust a promise. Consequentialists disagree: what matters is the outcome, and a kind lie that harms no one and spares real pain is not merely permitted, it is good. Between these poles lies everyday life, which is messier than either theory. A doctor softening a prognosis, a parent hiding financial trouble from a child, an employee who stays silent about a colleague's mistake — each case mixes protection, fear, and self-interest in different proportions. Perhaps the most useful question is not 'Is lying wrong?' but 'Who benefits from this lie?' A lie told to protect someone else carries a different moral weight from one told to protect yourself, and both differ from the lie that protects your image. There is also the cost nobody calculates in the moment: credibility. Trust accumulates slowly and evaporates instantly. The friend who discovers three kind lies begins to wonder about the fourth statement, which happened to be true. In the end, the honest person is not the one who blurts out every thought, but the one whose words can be relied upon when reliance truly matters, in a crisis, a contract, or a confession.",
  "listeningQuestions": [
    {
      "q": "Why did Kant oppose all lying?",
      "options": [
        "It is impolite",
        "Universal lying would collapse trust in language",
        "It causes pain"
      ],
      "answer": "Universal lying would collapse trust in language"
    },
    {
      "q": "What question does the script suggest asking?",
      "options": [
        "Is lying wrong?",
        "Who benefits from this lie?",
        "Will I be caught?"
      ],
      "answer": "Who benefits from this lie?"
    },
    {
      "q": "What is the hidden cost of kind lies?",
      "options": [
        "Money",
        "Loss of credibility",
        "Bad cooking"
      ],
      "answer": "Loss of credibility"
    }
  ],
  "speakingPrompt": "Your mission: A friend wants to lie on a CV about a degree he almost finished, arguing nobody will check and he can do the job. Persuade him not to — or, if you disagree, persuade your teacher the lie is justified. Defend your position against hard counter-arguments."
},
{
  "id": "c1-l15",
  "level": "C1",
  "number": 95,
  "title": "Charisma: Born or Built?",
  "iconName": "Sparkles",
  "objective": "Analyse the components of charisma, debate nature versus nurture, and practise persuasive presence techniques.",
  "warmupQuestions": [
    "Who is the most charismatic person you know? What exactly do they do?",
    "Can a shy person become charismatic, or only imitate it?",
    "Is charisma dangerous in politics? Why?",
    "Does charisma work differently online than in person?"
  ],
  "vocabulary": [
    {
      "word": "charisma",
      "phonetics": "/kəˈrɪzmə/",
      "meaning": "carisma",
      "example": "Her charisma filled the room before she spoke."
    },
    {
      "word": "presence",
      "phonetics": "/ˈprɛzns/",
      "meaning": "presença",
      "example": "Presence is attention made visible."
    },
    {
      "word": "magnetism",
      "phonetics": "/ˈmæɡnətɪzəm/",
      "meaning": "magnetismo pessoal",
      "example": "His magnetism drew strangers into conversation."
    },
    {
      "word": "authenticity",
      "phonetics": "/ˌɔːθɛnˈtɪsəti/",
      "meaning": "autenticidade",
      "example": "Audiences detect a lack of authenticity quickly."
    },
    {
      "word": "rapport",
      "phonetics": "/ræˈpɔːr/",
      "meaning": "sintonia, conexão",
      "example": "Small talk builds rapport before business begins."
    },
    {
      "word": "demeanour",
      "phonetics": "/dɪˈmiːnər/",
      "meaning": "postura, comportamento",
      "example": "Her calm demeanour reassured the whole team."
    },
    {
      "word": "influence",
      "phonetics": "/ˈɪnfluəns/",
      "meaning": "influência",
      "example": "Influence without integrity is manipulation."
    },
    {
      "word": "gravitas",
      "phonetics": "/ˈɡrævɪtɑːs/",
      "meaning": "gravidade, peso e seriedade",
      "example": "Gravitas comes from speaking slowly and meaning it."
    }
  ],
  "expressions": [
    {
      "phrase": "Light up a room",
      "meaning": "Iluminar o ambiente",
      "example": "She lights up a room just by arriving."
    },
    {
      "phrase": "Win people over",
      "meaning": "Conquistar as pessoas",
      "example": "He won the sceptics over with humour."
    },
    {
      "phrase": "Hold the floor",
      "meaning": "Dominar a palavra",
      "example": "She held the floor for ten minutes without notes."
    },
    {
      "phrase": "Gift of the gab",
      "meaning": "Dom da palavra",
      "example": "He has the gift of the gab, no doubt."
    },
    {
      "phrase": "Larger than life",
      "meaning": "Maior que a vida, marcante",
      "example": "A larger-than-life figure in Brazilian football."
    }
  ],
  "listeningScript": "We tend to treat charisma as magic — a quality some people are born with, like perfect pitch or green eyes. Watch a charismatic person closely, though, and the magic dissolves into learnable behaviour. Researchers who study influence usually name three ingredients: presence, warmth, and power. Presence means giving someone your full attention, which has become so rare that it feels like a gift. Warmth signals goodwill — I am on your side. Power signals capability — I can actually do something about it. Miss one ingredient and the effect collapses. Warmth without power reads as sweet but ineffectual. Power without warmth reads as impressive and faintly threatening. The encouraging news is that all three can be practised: putting the phone away, remembering names, pausing before answering, lowering the voice at the end of a sentence instead of letting it rise into a question. The caution is that charisma is morally neutral. It amplifies whatever is already there, which is why history's most destructive leaders were rarely dull. So the better question may not be whether charisma can be built — it plainly can — but what we intend to build it for. Technique without character produces a performer. Technique in service of something real produces a leader people follow willingly, long after the performance ends. Charisma, then, is less a gift than a discipline of attention, and like any discipline it reveals character over time, because nobody can perform warmth convincingly for very long without actually feeling some of it.",
  "listeningQuestions": [
    {
      "q": "What are the three ingredients of charisma?",
      "options": [
        "Beauty, wealth, fame",
        "Presence, warmth, power",
        "Humour, speed, volume"
      ],
      "answer": "Presence, warmth, power"
    },
    {
      "q": "What does power without warmth look like?",
      "options": [
        "Sweet but ineffectual",
        "Impressive and threatening",
        "Invisible"
      ],
      "answer": "Impressive and threatening"
    },
    {
      "q": "Why is charisma morally neutral?",
      "options": [
        "It cannot be learned",
        "It amplifies what is already there",
        "It only works online"
      ],
      "answer": "It amplifies what is already there"
    }
  ],
  "speakingPrompt": "Your mission: You are a shy engineer who must pitch a project to sceptical directors tomorrow. Persuade your teacher — acting as your coach — that your plan to build presence, warmth, and power in 24 hours will work. Demonstrate the opening minute of your pitch."
},
{
  "id": "c1-l16",
  "level": "C1",
  "number": 96,
  "title": "Cancel Culture and Second Chances",
  "iconName": "RotateCcw",
  "objective": "Debate accountability, public shaming, proportionality, and whether people deserve redemption after serious mistakes.",
  "warmupQuestions": [
    "Should a mistake from ten years ago end someone's career today?",
    "Where is the line between accountability and mob punishment?",
    "Who should decide when someone has 'paid enough'?",
    "Can an apology ever be sincere in public, or is it always strategy?"
  ],
  "vocabulary": [
    {
      "word": "accountability",
      "phonetics": "/əˌkaʊntəˈbɪləti/",
      "meaning": "responsabilização",
      "example": "Accountability means consequences, not just apologies."
    },
    {
      "word": "proportionality",
      "phonetics": "/prəˌpɔːrʃəˈnæləti/",
      "meaning": "proporcionalidade",
      "example": "Punishment without proportionality is revenge."
    },
    {
      "word": "redemption",
      "phonetics": "/rɪˈdɛmpʃn/",
      "meaning": "redenção",
      "example": "Redemption requires changed behaviour over time."
    },
    {
      "word": "boycott",
      "phonetics": "/ˈbɔɪkɑːt/",
      "meaning": "boicote",
      "example": "Fans organised a boycott of the brand."
    },
    {
      "word": "mob",
      "phonetics": "/mɑːb/",
      "meaning": "multidão enfurecida, linchamento virtual",
      "example": "A digital mob rarely waits for the full story."
    },
    {
      "word": "atone",
      "phonetics": "/əˈtoʊn/",
      "meaning": "expiar, reparar",
      "example": "He tried to atone by funding the victims' charity."
    },
    {
      "word": "reputation",
      "phonetics": "/ˌrɛpjəˈteɪʃn/",
      "meaning": "reputação",
      "example": "A reputation takes decades to build, minutes to lose."
    },
    {
      "word": "forgiveness",
      "phonetics": "/fərˈɡɪvnəs/",
      "meaning": "perdão",
      "example": "Forgiveness is not the same as forgetting."
    }
  ],
  "expressions": [
    {
      "phrase": "Cancel someone",
      "meaning": "Cancelar alguém (boicote público)",
      "example": "The internet tried to cancel him overnight."
    },
    {
      "phrase": "Hold someone accountable",
      "meaning": "Cobrar responsabilidade de alguém",
      "example": "Voters held the mayor accountable."
    },
    {
      "phrase": "Second chance",
      "meaning": "Segunda chance",
      "example": "Everyone deserves a second chance — once."
    },
    {
      "phrase": "Trial by social media",
      "meaning": "Julgamento pelas redes sociais",
      "example": "Trial by social media has no judge or evidence rules."
    },
    {
      "phrase": "Own up to it",
      "meaning": "Assumir o erro",
      "example": "He owned up to it instead of making excuses."
    }
  ],
  "listeningScript": "When a famous singer's decade-old offensive tweets resurfaced, the reaction was swift: sponsors dropped her, concerts were cancelled, and millions demanded she disappear permanently. Her defenders called it a witch hunt. Her critics called it long-overdue accountability. Both descriptions capture something real, which is why the argument never settles. Public shaming is not new — communities have always policed behaviour — but social media changed its scale and its memory. A mistake that once faded now lives forever, searchable in seconds, stripped of context. The central question is proportionality. Should the punishment fit the offence, the person, and the time elapsed? A teenager's cruel joke and a powerful executive's pattern of harassment are not the same act, yet the machinery of outrage treats them identically. There is also the question of purpose. If the goal is better behaviour, then a path back must exist; people who believe redemption is impossible have no incentive to change. If the goal is pure punishment, we should at least admit it honestly. Societies that believe in rehabilitation build it into their justice systems. Perhaps our digital culture needs the same: consequences that are real, finite, and followed — eventually, after genuine repair — by the radical possibility of a second chance. The hardest part, of course, is that mercy feels unsatisfying in the moment, whereas outrage feels like action, even when it changes nothing except the temperature of the room and the safety of everyone in it.",
  "listeningQuestions": [
    {
      "q": "What did social media change about public shaming?",
      "options": [
        "Its scale and memory",
        "Its existence",
        "Its language"
      ],
      "answer": "Its scale and memory"
    },
    {
      "q": "What happens if redemption seems impossible?",
      "options": [
        "People change faster",
        "No incentive to change",
        "Sponsors return"
      ],
      "answer": "No incentive to change"
    },
    {
      "q": "What does the script propose?",
      "options": [
        "No consequences",
        "Real, finite consequences with a path back",
        "Permanent bans for all"
      ],
      "answer": "Real, finite consequences with a path back"
    }
  ],
  "speakingPrompt": "Your mission: A local business owner made an offensive comment years ago, apologised, and now seeks sponsors for a community project. Persuade a sceptical sponsor either to give him a second chance or to refuse — arguing proportionality, evidence of change, and risk."
},
{
  "id": "c1-l17",
  "level": "C1",
  "number": 97,
  "title": "The Paradox of Choice",
  "iconName": "GitFork",
  "objective": "Explore why more options can reduce satisfaction, and argue for strategies to decide well in a world of abundance.",
  "warmupQuestions": [
    "When did having too many options paralyse you instead of helping?",
    "Would you rather choose from 5 restaurants or 500? Why?",
    "Does streaming make us enjoy music and film more, or less?",
    "Is freedom mainly about having options, or about committing to one?"
  ],
  "vocabulary": [
    {
      "word": "paradox",
      "phonetics": "/ˈpærədɑːks/",
      "meaning": "paradoxo",
      "example": "The paradox is that abundance can impoverish experience."
    },
    {
      "word": "paralysis",
      "phonetics": "/pəˈræləsɪs/",
      "meaning": "paralisia (decisória)",
      "example": "Choice paralysis left her staring at the menu."
    },
    {
      "word": "satisficing",
      "phonetics": "/ˈsætɪsfaɪsɪŋ/",
      "meaning": "contentar-se com o bom o suficiente",
      "example": "Satisficing beats endless optimising for happiness."
    },
    {
      "word": "maximiser",
      "phonetics": "/ˈmæksɪmaɪzər/",
      "meaning": "maximizador, perfeccionista da escolha",
      "example": "A maximiser checks every review before buying socks."
    },
    {
      "word": "regret",
      "phonetics": "/rɪˈɡrɛt/",
      "meaning": "arrependimento",
      "example": "Every unchosen option becomes a source of regret."
    },
    {
      "word": "abundance",
      "phonetics": "/əˈbʌndəns/",
      "meaning": "abundância",
      "example": "Abundance of choice is a modern luxury."
    },
    {
      "word": "commit",
      "phonetics": "/kəˈmɪt/",
      "meaning": "comprometer-se, decidir-se",
      "example": "Commit to the plan and stop browsing alternatives."
    },
    {
      "word": "overwhelming",
      "phonetics": "/ˌoʊvərˈwɛlmɪŋ/",
      "meaning": "esmagador, excessivo",
      "example": "Five hundred channels is simply overwhelming."
    }
  ],
  "expressions": [
    {
      "phrase": "Spoilt for choice",
      "meaning": "Com opções demais",
      "example": "With this menu, we're spoilt for choice."
    },
    {
      "phrase": "The grass is always greener",
      "meaning": "A grama do vizinho é sempre mais verde",
      "example": "The grass is always greener on the other app."
    },
    {
      "phrase": "Fear of missing out",
      "meaning": "Medo de ficar de fora (FOMO)",
      "example": "Fear of missing out keeps him scrolling."
    },
    {
      "phrase": "Good enough",
      "meaning": "Bom o suficiente",
      "example": "Good enough, chosen today, beats perfect next year."
    },
    {
      "phrase": "Second-guess yourself",
      "meaning": "Questionar a própria decisão",
      "example": "Stop second-guessing yourself after ordering."
    }
  ],
  "listeningScript": "In a famous experiment, shoppers were offered either six flavours of jam or twenty-four. The larger display attracted more browsers, but the smaller one sold ten times as much. Faced with twenty-four options, people simply walked away. Psychologist Barry Schwartz calls this the paradox of choice: beyond a certain point, more options produce less freedom, not more. The mechanism is subtle. With few choices, a disappointing outcome is bad luck. With endless choices, it feels like a personal failure — the perfect option existed, and you failed to find it. Every unchosen alternative becomes a ghost haunting the one you picked. Schwartz distinguishes maximisers, who must find the absolute best and suffer accordingly, from satisficers, who set criteria, choose something good enough, and move on. Satisficers, on average, report greater happiness, even when their objective outcomes are slightly worse. The modern economy, of course, profits from maximising: comparison sites, endless catalogues, one more episode autoplaying. None of this means choice is bad. A village with one shop and no alternatives is not paradise. It means choice is a tool with an optimal dose. The skill worth cultivating is not choosing perfectly, but choosing deliberately — and then, crucially, closing the door behind you. So before your next big decision, try an experiment: limit yourself to three good options, choose within a week, and notice how much mental space returns when the search finally, deliberately, comes to an end.",
  "listeningQuestions": [
    {
      "q": "What happened in the jam experiment?",
      "options": [
        "More flavours sold more",
        "Fewer flavours sold far more",
        "Nobody bought jam"
      ],
      "answer": "Fewer flavours sold far more"
    },
    {
      "q": "Why does endless choice increase regret?",
      "options": [
        "Bad luck feels like personal failure",
        "Options are expensive",
        "Shops close early"
      ],
      "answer": "Bad luck feels like personal failure"
    },
    {
      "q": "Who reports greater happiness?",
      "options": [
        "Maximisers",
        "Satisficers",
        "Browsers"
      ],
      "answer": "Satisficers"
    }
  ],
  "speakingPrompt": "Your mission: Your partner has spent three months unable to choose a career change, a house, or even a holiday because a better option might exist. Persuade them to satisfice: set criteria, a deadline, and close the door. Win agreement on one real decision today."
},
{
  "id": "c1-l18",
  "level": "C1",
  "number": 98,
  "title": "Storytelling to Persuade",
  "iconName": "BookOpen",
  "objective": "Use narrative structure, tension, and concrete detail to persuade audiences in pitches, teaching, and leadership.",
  "warmupQuestions": [
    "What story from your life do you tell most often? Why that one?",
    "Why do facts alone rarely change anyone's mind?",
    "What makes a story memorable — the ending, the character, or the conflict?",
    "Should a teacher or a salesperson be a storyteller first?"
  ],
  "vocabulary": [
    {
      "word": "narrative",
      "phonetics": "/ˈnærətɪv/",
      "meaning": "narrativa",
      "example": "A strong narrative carries dry data into memory."
    },
    {
      "word": "tension",
      "phonetics": "/ˈtɛnʃn/",
      "meaning": "tensão",
      "example": "Tension is the engine that keeps listeners listening."
    },
    {
      "word": "protagonist",
      "phonetics": "/proʊˈtæɡənɪst/",
      "meaning": "protagonista",
      "example": "Make your customer the protagonist, not your product."
    },
    {
      "word": "anecdote",
      "phonetics": "/ˈænɪkdoʊt/",
      "meaning": "anedota, caso breve",
      "example": "One honest anecdote beats ten statistics."
    },
    {
      "word": "resonate",
      "phonetics": "/ˈrɛzəneɪt/",
      "meaning": "ressoar, tocar emocionalmente",
      "example": "The story resonated because everyone had lived it."
    },
    {
      "word": "arc",
      "phonetics": "/ɑːrk/",
      "meaning": "arco narrativo",
      "example": "Every persuasive arc needs a moment of crisis."
    },
    {
      "word": "vivid",
      "phonetics": "/ˈvɪvɪd/",
      "meaning": "vívido",
      "example": "Vivid detail — the smell of rain — makes it real."
    },
    {
      "word": "moral",
      "phonetics": "/ˈmɔːrəl/",
      "meaning": "moral da história",
      "example": "Let the audience discover the moral themselves."
    }
  ],
  "expressions": [
    {
      "phrase": "Once upon a time",
      "meaning": "Era uma vez",
      "example": "Once upon a time, our school had one student."
    },
    {
      "phrase": "Show, don't tell",
      "meaning": "Mostre, não conte",
      "example": "Show, don't tell: describe the empty classroom."
    },
    {
      "phrase": "Hook the audience",
      "meaning": "Prender a atenção do público",
      "example": "Hook the audience in the first thirty seconds."
    },
    {
      "phrase": "The turning point",
      "meaning": "O ponto de virada",
      "example": "The turning point came when she said no."
    },
    {
      "phrase": "Leave them wanting more",
      "meaning": "Deixar querendo mais",
      "example": "End early and leave them wanting more."
    }
  ],
  "listeningScript": "A charity once tested two fundraising letters. One presented statistics: millions of children lacked clean water. The other told the story of a single girl who walked two hours each morning to fetch it. The story raised far more money, even though the statistics described a vastly bigger problem. This is not because people are irrational. It is because the brain is built for narrative. A story gives abstract facts a face, a sequence, and a stakes-raising question: what happens next? Effective persuasive stories share a skeleton. A protagonist wants something. An obstacle blocks the way. Tension rises until a turning point forces a choice, and the resolution reveals a meaning the audience can carry home. Notice what is missing: the moral, announced in advance. Listeners resist being lectured, but they love discovering a conclusion themselves, because a conclusion you reach feels like your own. The craft lies in selection. One vivid, specific detail — the cracked yellow bucket, the shoes worn through — does more work than a paragraph of adjectives. And honesty matters strategically, not just ethically: audiences forgive a modest story, but they never forgive discovering they were manipulated. Data tells people what is true. A well-told story makes them care that it is. Try it this week: replace one list of arguments with one true story, told slowly, with a real person at its centre, and watch how the room changes when people stop defending themselves and start listening.",
  "listeningQuestions": [
    {
      "q": "Which fundraising letter worked better?",
      "options": [
        "The statistics letter",
        "The single girl's story",
        "Neither"
      ],
      "answer": "The single girl's story"
    },
    {
      "q": "Why do listeners resist an announced moral?",
      "options": [
        "It is too long",
        "They prefer discovering conclusions themselves",
        "Morals are illegal"
      ],
      "answer": "They prefer discovering conclusions themselves"
    },
    {
      "q": "What does one vivid detail do?",
      "options": [
        "Slows the story",
        "Does more work than many adjectives",
        "Confuses listeners"
      ],
      "answer": "Does more work than many adjectives"
    }
  ],
  "speakingPrompt": "Your mission: Pitch your English school / a project you believe in to a sceptical parent or investor using a story, not a price list. Hook in 30 seconds, build tension, reach a turning point, and let the listener discover the moral. Persuade them to sign up."
},
{
  "id": "c1-l19",
  "level": "C1",
  "number": 99,
  "title": "Aging Well in Brazil",
  "iconName": "HeartHandshake",
  "objective": "Discuss longevity, family care, pensions, and dignity in old age in the Brazilian context, arguing for humane policy and personal planning.",
  "warmupQuestions": [
    "What does aging well look like in your family?",
    "Should adult children be legally or morally obliged to care for parents?",
    "Is Brazil prepared — hospitals, pensions, cities — for an older population?",
    "What would you change today to age better at eighty?"
  ],
  "vocabulary": [
    {
      "word": "longevity",
      "phonetics": "/lɔːnˈdʒɛvəti/",
      "meaning": "longevidade",
      "example": "Longevity without health is a hollow victory."
    },
    {
      "word": "pension",
      "phonetics": "/ˈpɛnʃn/",
      "meaning": "aposentadoria, pensão",
      "example": "Her pension barely covers rent and medicine."
    },
    {
      "word": "dignity",
      "phonetics": "/ˈdɪɡnəti/",
      "meaning": "dignidade",
      "example": "Dignity in old age means choice, not just care."
    },
    {
      "word": "frail",
      "phonetics": "/freɪl/",
      "meaning": "frágil",
      "example": "He became frail after the second fall."
    },
    {
      "word": "caregiver",
      "phonetics": "/ˈkɛrɡɪvər/",
      "meaning": "cuidador",
      "example": "Family caregivers rarely get a day off."
    },
    {
      "word": "ageism",
      "phonetics": "/ˈeɪdʒɪzəm/",
      "meaning": "etarismo, preconceito de idade",
      "example": "Ageism wastes decades of experience."
    },
    {
      "word": "retirement",
      "phonetics": "/rɪˈtaɪərmənt/",
      "meaning": "aposentadoria (fase)",
      "example": "Retirement should be a beginning, not an ending."
    },
    {
      "word": "multigenerational",
      "phonetics": "/ˌmʌltidʒɛnəˈreɪʃənl/",
      "meaning": "multigeracional",
      "example": "Multigenerational households share costs and stories."
    }
  ],
  "expressions": [
    {
      "phrase": "Golden years",
      "meaning": "Anos dourados, velhice",
      "example": "The golden years need planning, not just hope."
    },
    {
      "phrase": "Age gracefully",
      "meaning": "Envelhecer com graça",
      "example": "She is determined to age gracefully and actively."
    },
    {
      "phrase": "Sandwich generation",
      "meaning": "Geração sanduíche (filhos e pais)",
      "example": "The sandwich generation cares for children and parents."
    },
    {
      "phrase": "In good shape for his age",
      "meaning": "Em boa forma para a idade",
      "example": "He's in great shape for his age."
    },
    {
      "phrase": "A burden on the family",
      "meaning": "Um peso para a família",
      "example": "No grandmother wants to feel a burden on the family."
    }
  ],
  "listeningScript": "Brazil is aging faster than it is getting rich, and that single sentence contains most of the country's coming challenges. Within a few decades, older Brazilians will outnumber children, yet pensions, hospitals, and city pavements were designed for a young nation. The statistics, however, hide a cultural strength. In Mossoró as in São Paulo, grandparents are rarely invisible: they raise grandchildren, anchor Sunday lunches, and hold family memory. The question is whether that warmth can survive economic pressure. A daughter working two jobs, raising children, and caring for a frail mother belongs to the sandwich generation, squeezed from both sides, and love alone does not pay for medicine or respite. Aging well, researchers insist, rests on three pillars: health, connection, and purpose. Money matters, but loneliness predicts decline as reliably as many diseases. That is why the most promising policies are unglamorous — walkable streets, preventive care, community centres, protection against ageism at work. And it is why personal planning cannot wait for retirement: strength training at fifty is independence at eighty. A society reveals its values not in how it treats the young and productive, but in whether its oldest members remain participants in life, rather than spectators of it. The measure of a country, in the end, may be how it treats citizens who can no longer offer productivity in return, and whether gratitude for a lifetime of work is expressed in policy, not merely in speeches.",
  "listeningQuestions": [
    {
      "q": "What is Brazil's central aging challenge?",
      "options": [
        "Aging faster than getting rich",
        "Too many children",
        "Empty hospitals"
      ],
      "answer": "Aging faster than getting rich"
    },
    {
      "q": "What are the three pillars of aging well?",
      "options": [
        "Money, fame, rest",
        "Health, connection, purpose",
        "Pension, house, car"
      ],
      "answer": "Health, connection, purpose"
    },
    {
      "q": "What does strength training at fifty protect?",
      "options": [
        "Vanity",
        "Independence at eighty",
        "A career"
      ],
      "answer": "Independence at eighty"
    }
  ],
  "speakingPrompt": "Your mission: Your city council will fund only one project: a community centre for older adults, or a new sports complex for youth. Persuade the council to fund the elders' centre, addressing cost, loneliness, and dignity — and answer the youth argument head-on."
},
{
  "id": "c1-l20",
  "level": "C1",
  "number": 100,
  "title": "What Success Really Means",
  "iconName": "Trophy",
  "objective": "Redefine success beyond money and status, weigh ambition against contentment, and articulate a personal philosophy of a good life.",
  "warmupQuestions": [
    "When you imagine success at sixty, what does an ordinary Tuesday look like?",
    "Can someone be successful and unhappy at the same time?",
    "Whose definition of success have you inherited — your parents', society's, your own?",
    "Would you trade fame for anonymity plus financial security?"
  ],
  "vocabulary": [
    {
      "word": "status",
      "phonetics": "/ˈsteɪtəs/",
      "meaning": "status, prestígio",
      "example": "Status is a currency that inflates quickly."
    },
    {
      "word": "contentment",
      "phonetics": "/kənˈtɛntmənt/",
      "meaning": "contentamento",
      "example": "Contentment is wanting what you already have."
    },
    {
      "word": "ambition",
      "phonetics": "/æmˈbɪʃn/",
      "meaning": "ambição",
      "example": "Ambition without direction becomes restlessness."
    },
    {
      "word": "legacy",
      "phonetics": "/ˈlɛɡəsi/",
      "meaning": "legado",
      "example": "Her legacy is the students she believed in."
    },
    {
      "word": "fulfilment",
      "phonetics": "/fʊlˈfɪlmənt/",
      "meaning": "realização pessoal",
      "example": "Fulfilment rarely arrives with a job title."
    },
    {
      "word": "comparison",
      "phonetics": "/kəmˈpærɪsn/",
      "meaning": "comparação",
      "example": "Comparison turns enough into not enough."
    },
    {
      "word": "milestone",
      "phonetics": "/ˈmaɪlstoʊn/",
      "meaning": "marco, conquista importante",
      "example": "Every milestone immediately becomes the new normal."
    },
    {
      "word": "worth",
      "phonetics": "/wɜːrθ/",
      "meaning": "valor, merecimento",
      "example": "Self-worth outsourced to applause is fragile."
    }
  ],
  "expressions": [
    {
      "phrase": "Make it big",
      "meaning": "Fazer sucesso, estourar",
      "example": "He dreams of making it big in music."
    },
    {
      "phrase": "Climb the ladder",
      "meaning": "Subir na carreira",
      "example": "She climbed the ladder and disliked the view."
    },
    {
      "phrase": "Enough is enough",
      "meaning": "Basta; o suficiente é suficiente",
      "example": "Enough is enough — time for family."
    },
    {
      "phrase": "A life well lived",
      "meaning": "Uma vida bem vivida",
      "example": "A life well lived needs witnesses, not trophies."
    },
    {
      "phrase": "Keep up with the Joneses",
      "meaning": "Acompanhar os vizinhos (status)",
      "example": "Keeping up with the Joneses is exhausting."
    }
  ],
  "listeningScript": "Ask a room of twenty-year-olds what success means and you will hear a list: money, a house, recognition, freedom. Ask the same people at fifty and the list has quietly changed. Health appears. Time appears. The phrase 'people I love, still alive and nearby' appears. This is not failure of ambition; it is ambition educated by experience. Psychologists distinguish between extrinsic goals, pursued for approval — wealth, fame, image — and intrinsic ones, pursued for their own sake: mastery, connection, contribution. The research is remarkably consistent. Extrinsic goals, even when achieved, deliver a brief sugar rush followed by a new, higher target, a treadmill researchers call hedonic adaptation. Intrinsic goals compound. A skill deepens, a friendship thickens, work that helps others keeps meaning something on bad days too. None of this requires romanticising poverty. Money matters enormously up to the point where it buys security and choice; beyond that point, its power to improve a Tuesday afternoon fades surprisingly fast. Perhaps success is best defined not as a destination but as alignment: your days, spent mostly on what you would defend as important if nobody were watching. By that measure, some celebrated lives are failures, and some invisible ones — a teacher in Mossoró, say, whose students remember him decades later — are triumphs. The question worth asking tonight, then, is not whether you are winning by somebody else's scoreboard, but whether the life you are building, day by ordinary day, is one you would consciously choose again.",
  "listeningQuestions": [
    {
      "q": "How does the definition of success change by fifty?",
      "options": [
        "More fame",
        "Health, time, loved ones appear",
        "Bigger houses"
      ],
      "answer": "Health, time, loved ones appear"
    },
    {
      "q": "What happens after achieving extrinsic goals?",
      "options": [
        "Permanent happiness",
        "A brief rush, then a higher target",
        "Retirement"
      ],
      "answer": "A brief rush, then a higher target"
    },
    {
      "q": "How does the script define success?",
      "options": [
        "Alignment of days with what matters",
        "Wealth",
        "Recognition"
      ],
      "answer": "Alignment of days with what matters"
    }
  ],
  "speakingPrompt": "Your mission: A talented 22-year-old wants to abandon teaching / a meaningful path for a lucrative job he will hate, purely for status. Persuade him to reconsider — without romanticising poverty. Offer a definition of success he can test against an ordinary Tuesday."
}
];

// filter(Boolean): stray double commas create undefined holes in the
// blueprints array; Array.find visits holes and reading .id throws,
// breaking student login. Never let a hole into LESSONS.
const LESSONS = LESSON_BLUEPRINTS.filter(Boolean).map((bp, idx) => ({
  ...bp,
  defaultLocked: idx > 1
}));

// Listening options are authored with the correct answer in the middle
// 61% of the time (184/300) — a student could game +15 XP/question by
// always tapping the middle. Deterministic per lesson+question shuffle:
// stable across renders/reloads, answer string comparison unchanged.
const shuffledOptions = (options, seedKey) => {
  const arr = [...(options || [])];
  let h = 2166136261;
  for (const ch of String(seedKey)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  for (let i = arr.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 16777619);
    const j = Math.abs(h) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const EMPTY_STUDENT = {
  id: "__none__", name: "—", level: "A1", pin: "", activeLessonId: "a1-l1",
  unlockedLessons: ["a1-l1"], completedLessons: [], lessonGrades: {},
  homeworkLessons: [], xp: 0, streak: 0, submissions: [], activityLog: [],
  mistakeBank: [], reviewItems: []
};

// ============================================================================
// SPEAKING RECORDER CARD COMPONENT
// ============================================================================
// Pre-recording guidance. QUESTION LOCK applies here too: a warm-up tip
// must help the student answer THAT exact question in 1-3 sentences — it
// must never push lesson vocabulary, expressions or the speaking mission
// (that made students answer a different question than the one asked).
// Branch order matters: the specific exercise shapes (speed / vocabulary /
// expression / listening retell / warm-up) are matched BEFORE any topical
// or lesson-mission guidance, so each card gets its own correct tip.
const buildSpeakingTipForPrompt = (promptQuestion, level = "A1", lesson = null, promptTitle = "") => {
  const q = String(promptQuestion || "").toLowerCase();
  const title = String(promptTitle || "").toLowerCase();
  // Speed challenge: brevity above all — answer the exact question fast.
  if (title.includes("speed") || q.startsWith("quick!")) {
    return {
      tip: "Speed round: answer this exact question right away in 1–2 short sentences. Short and clear wins — do not stop to build a long answer.",
      starter: "Yes, I do. For example, ..."
    };
  }
  // Vocabulary card: say the word, then use it.
  if (q.includes('say "') && q.includes("use it in your own sentence")) {
    const match = promptQuestion.match(/Say "([^"]+)"/);
    const targetWord = match ? match[1] : "the word";
    return {
      tip: `Pronounce "${targetWord}" slowly and clearly first, pause for one second, then put it inside a complete everyday sentence.`,
      starter: `${targetWord}. In my daily life, I use "${targetWord}" when I talk about my routine with friends.`
    };
  }
  // Expression card: use that expression in a real sentence.
  if (q.includes("spoken sentence using")) {
    const match = promptQuestion.match(/using "([^"]+)"/);
    const targetExpr = match ? match[1] : "the expression";
    return {
      tip: `Imagine a real situation with a friend or coworker and weave "${targetExpr}" naturally into a 1–2 sentence story.`,
      starter: `Yesterday I was talking to my friend, and I told them, "${targetExpr}" because it fit the moment perfectly!`
    };
  }
  // Listening retell: 'Summarize the "..." listening ...' must land here.
  if (q.includes("summarize")) {
    return {
      tip: "Retell what you heard in your own words: the main idea plus 1 or 2 key details. You do not need every word — faithful and clear is perfect.",
      starter: "In the listening, the speaker talked about ... and mentioned ..."
    };
  }
  // Warm-up: answer the exact question, 1-3 sentences, nothing else.
  if (title.includes("warm-up") || title.includes("warmup")) {
    return {
      tip: `Answer this exact question in 1–3 clear sentences (${level}). Just your own true answer — you do not need lesson vocabulary, expressions or the speaking mission here.`,
      starter: "In my case, ..."
    };
  }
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
  if (q.includes("if i could")) {
    return {
      tip: "Use the structure 'If I could [verb], I would [verb]...' and give one vivid reason why that dream would be exciting.",
      starter: "If I could travel anywhere right now, I would fly to Japan because I've always wanted to try authentic street food there."
    };
  }
  // Lesson mission cards (Guided Answer / Speaking Studio recorder): here
  // the lesson language IS the task, so pointing at it is correct.
  if (lesson) {
    const words = (lesson.vocabulary || []).map((v) => v.word).slice(0, 3).join(", ");
    const expr = (lesson.expressions || [])[0]?.phrase;
    return {
      tip: `Stay on this lesson — "${lesson.title}". Aim for 2–3 clear sentences (${level}) using its words${words ? ` (${words})` : ""}${expr ? ` and expressions like "${expr}"` : ""}.`,
      starter: expr ? `${expr} ...` : `In this lesson, "${lesson.title}", I can say...`
    };
  }
  return {
    tip: `Answer the question in 1–3 clear, complete sentences at a calm, steady pace (${level} level).`,
    starter: "In my case, ... because ..."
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
  onGraded = null,
  graderReference = null,
  onRecorded = null
}) => {
  const myPreviousAnswers = (existingSubmissions || []).filter(
    (s) => (reviewItemId && s.reviewItemId === reviewItemId) ||
      (s.promptQuestion === promptQuestion && s.promptTitle === promptTitle)
  );
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState(null);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [evalError, setEvalError] = useState(null);

  const guidance = useMemo(
    () => buildSpeakingTipForPrompt(promptQuestion, level, LESSONS.find((l) => l.id === lessonId), promptTitle),
    [promptQuestion, level, lessonId, promptTitle]
  );

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  // 30 prompts (B1 11-20, B2/C1 1-10) ask for 1-2 / 2 minutes of
  // speaking; the old hard 60s cap cut those answers in half.
  const maxRecordSeconds = /\b(?:1\s*(?:[\u2013-]|\bto\b)\s*2|2|two)[-\s]*minutes?\b/i.test(String(promptQuestion || ""))
    ? 120 : 60;

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const startingRef = useRef(false);
  const generationRef = useRef(0);
  useEffect(() => {
    // Switching question/lesson mid-recording must STOP the recorder:
    // otherwise the audio recorded for the previous prompt was attached
    // to the new one (and the mic kept running).
    generationRef.current += 1;
    if (timerRef.current) clearInterval(timerRef.current);
    try {
      const mr = mediaRecorderRef.current;
      if (mr && mr.state !== "inactive") { mr.onstop = null; mr.stop(); }
    } catch (e) {}
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
    setSubmittedResult(null);
    setEvalError(null);
    setRecordedUrl(null);
    setRecordedBlob(null);
    setRecordSeconds(0);
  }, [promptQuestion, lessonId]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      // Leaving the screen mid-recording must release the microphone.
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive")
          mediaRecorderRef.current.stop();
      } catch (e) {}
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleStartRecording = async () => {
    // Synchronous guard: state only flips after getUserMedia resolves,
    // so a double-tap opened two streams/recorders and leaked one mic.
    if (isEvaluating || isRecording || startingRef.current) return;
    startingRef.current = true;
    const gen = generationRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (gen !== generationRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        startingRef.current = false;
        return;
      }
      streamRef.current = stream;
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        if (gen !== generationRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
        setRecordedBlob(blob);
        setRecordedUrl((prev) => {
          if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (onRecorded) onRecorded();
      };
      mediaRecorderRef.current = mr;
      mr.start();
      startingRef.current = false;
      setIsRecording(true);
      setEvalError(null);
      setRecordedUrl(null);
      setRecordedBlob(null);
      setSubmittedResult(null);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev + 1 >= maxRecordSeconds) {
            setTimeout(() => handleStopRecording(), 0);
            return maxRecordSeconds;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      startingRef.current = false;
      setIsRecording(false);
      setEvalError("Microphone blocked 🎙️ Allow microphone access for this site in your browser settings, then tap Record again.");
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
    if (!recordedBlob || isEvaluating) return;
    const gen = generationRef.current;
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
      lessonContextForGrader(LESSONS.find((l) => l.id === lessonId)),
      graderReference
    );
    setIsEvaluating(false);
    if (!aiEvaluation || aiEvaluation.error || clampScore(aiEvaluation.score) === null) {
      // No invented grade, no XP, nothing saved — keep the recording so
      // the student can simply submit the same audio again.
      setEvalError((aiEvaluation && aiEvaluation.feedback) ||
        "The AI grader could not evaluate this recording — please submit again.");
      return;
    }
    setEvalError(null);
    // Re-record cycle: XP rewards IMPROVEMENT over the student's previous
    // best on this same prompt, not just the first score.
    // Historical best, not just the surviving attempt: re-records replace
    // the old submission, so carry the best-ever score through
    // prevBestScore — otherwise alternating a bad/good recording would
    // farm the improvement bonus forever.
    const prevBest = myPreviousAnswers.reduce(
      (m, x) => Math.max(m, Number(x.aiEvaluation?.score) || 0, Number(x.prevBestScore) || 0), 0);
    const newScore = Number(aiEvaluation?.score) || 0;
    // A previous best of exactly 0 is still a previous attempt:
    // 0 -> 100 must earn the improvement bonus.
    const improvement = myPreviousAnswers.length > 0 ? newScore - prevBest : 0;
    const improvementXp = improvement > 0 ? Math.min(20, Math.max(5, Math.round(improvement / 2))) : 0;
    const submissionEntry = {
      id: uniqueLocalId("sub"),
      lessonId,
      promptTitle: promptTitle || "Speaking Response",
      promptQuestion,
      audioUrl: universalWavUrl,
      audioDataUrl,
      durationSeconds: recordSeconds,
      submittedAt: new Date().toLocaleString(),
      submittedAtIso: new Date().toISOString(),
      aiEvaluation,
      // Anti-farm: the base XP is earned once per exercise; a re-record
      // earns ONLY the improvement bonus (0 if the score did not improve).
      xpReward: myPreviousAnswers.length > 0 ? improvementXp : xpReward + improvementXp,
      improvement,
      prevBestScore: myPreviousAnswers.length > 0 ? prevBest : null,
      kind: submissionKind,
      reviewItemId
    };
    if (onSaveSubmission) {
      onSaveSubmission(submissionEntry);
    }
    if (onGraded) onGraded(submissionEntry);
    // Prompt may have changed while grading: the answer is saved under
    // its own prompt, but must not paint its result on the new card.
    if (gen === generationRef.current) {
      setSubmittedResult(submissionEntry);
      setRecordedUrl(null);
      setRecordedBlob(null);
    }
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
          <p className="text-[11px] font-bold text-emerald-700">Want to improve? Record again below — your newest attempt replaces the old one, and Teacher Bruno's feedback above is kept.</p>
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
              Recording... {formatTimer(recordSeconds)} / {formatTimer(maxRecordSeconds)}
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${recordSeconds >= maxRecordSeconds - 10 ? "bg-rose-500" : "bg-[#FFC72C]"}`}
                style={{ width: `${Math.min(100, (recordSeconds / maxRecordSeconds) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] font-bold text-slate-500">
              {recordSeconds >= maxRecordSeconds - 10
                ? "Almost there — wrap up your idea! 🎯"
                : maxRecordSeconds > 60 ? "Aim for 1–2 minutes — this prompt asks for a longer answer." : "Aim for 30–60 seconds. Short and clear wins!"}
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

        {evalError && !isRecording && (
          <p className="w-full max-w-md text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
            ⚠️ {evalError}
          </p>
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
                disabled={isEvaluating}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-rose-600 px-3 py-1.5 rounded-lg hover:bg-rose-50 disabled:opacity-50"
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
                    <Send className="w-4 h-4" /> Submit & Get AI Feedback{myPreviousAnswers.length > 0 ? " (improvement bonus XP)" : ` (+${xpReward} XP)`}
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
const sendPushToStudent = async (student, title, body) => {
  if (!student || !student.pushSubscription) return;
  // /api/push is teacher-only: send Bruno's Firebase token, refresh once on 401.
  const attempt = () => fetch("/api/push", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      subscription: student.pushSubscription, title, body,
      teacherIdToken: platformAuth.teacherIdToken || undefined
    })
  });
  try {
    let res = await attempt();
    if (res.status === 401 && platformAuth.teacherRefreshToken) {
      await refreshTeacherToken();
      res = await attempt();
    }
  } catch (e) { /* push is best-effort; the reply itself is already saved */ }
};

// A student's starting lesson must be UNLOCKED: if activeLessonId points
// at a locked lesson (teacher locked it, homework of a locked lesson,
// stale data), fall back to their first unlocked lesson instead of
// opening locked content.
const studentUnlockedSetOf = (studentObj) => {
  if (studentObj && Array.isArray(studentObj.unlockedLessons))
    return new Set(studentObj.unlockedLessons);
  return new Set(LESSONS.filter((l) => !l.defaultLocked).map((l) => l.id));
};
const pickStudentStartLesson = (studentObj) => {
  const unlocked = studentUnlockedSetOf(studentObj);
  const active = LESSONS.find((l) => l.id === studentObj?.activeLessonId);
  if (active && unlocked.has(active.id)) return active;
  return LESSONS.find((l) => unlocked.has(l.id)) || active || LESSONS[0];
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
      label: "Aula experimental gratuita",
      sub: "Entre na lista de espera — crianças de 5 a 8 anos",
      href: "/panfleto#experimental",
      icon: Star,
      primary: true
    },
    {
      label: "Aulas para adultos — online ou presencial",
      sub: "Aulas individuais no seu ritmo, com plataforma de prática entre os encontros",
      href: "/panfleto#adultos",
      icon: GraduationCap,
      primary: true,
      light: true
    },
    {
      label: "Matrícula 2027",
      sub: "Crianças e adultos · turmas infantis R$200/mês até 18 de janeiro",
      href: "/matricula",
      icon: ClipboardCheck
    },
    {
      label: "Saiba como tudo funciona e os locais",
      sub: "Método, turmas infantis e adultos online ou presencial",
      href: "/panfleto#metodo",
      icon: Sparkles
    },
    {
      label: "Fale comigo no WhatsApp",
      sub: "Tire dúvidas e garanta sua vaga 2027",
      href: "https://wa.me/5584998158863?text=Oi%2C%20Teacher%20Bruno!%20Quero%20saber%20das%20turmas%202027",
      icon: MessageCircle
    }
  ];
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#0E234B] text-white relative flex flex-col">
      <TeacherBrunoBrandWaves subtle />
      <main className="relative z-10 w-full max-w-md mx-auto px-5 pt-10 pb-8 flex flex-col items-center flex-1">
        <TeacherBrunoLogo className="h-36 sm:h-44" />
        <p className="mt-3 text-center text-sm sm:text-base text-blue-100 font-semibold leading-relaxed">
          Inglês para crianças em Mossoró e adultos online ou presencial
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
                link.light
                  ? "flex items-center gap-4 w-full px-5 py-4 rounded-2xl bg-white text-[#0E234B] shadow-xl hover:bg-blue-50 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  : link.primary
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
        <a
          href="/"
          className="mt-5 inline-flex items-center gap-2 text-[13px] font-bold text-blue-100 underline decoration-[#FFC72C] decoration-2 underline-offset-4 hover:text-white transition-colors"
        >
          <GraduationCap className="w-4 h-4 text-[#FFC72C]" />
          Plataforma de inglês para adultos — área do aluno
        </a>
        <p className="mt-auto pt-10 text-[11px] font-bold text-blue-300/80 text-center leading-relaxed">
          Quintal Lúdico • Spazio di Florença • Único — Mossoró/RN · Adultos online ou presencial
          <br />
          Turmas 2027 começam 18 de janeiro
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

  const [students, setStudents] = useState([]);
  const persistInFlightRef = useRef(0);
  const audioDocCacheRef = useRef({});
  // Cache is scoped by student: identical audioIds across students
  // (same-ms submissions) must never serve another student's voice.
  const audioCacheKey = (studentId, audioId) => `${studentId}:${audioId}`;
  // Safe-save state: last synced snapshot per student (merge baseline),
  // students with unsaved/failed changes (poll must not overwrite them),
  // and a per-student queue so saves never race each other.
  const syncedBaselineRef = useRef({});
  // Pending saves as a COUNTER per student (not a Set): two queued saves
  // for the same student must both finish before the poll may replace
  // state — a Set let the first finisher clear the flag for both.
  const pendingSaveRef = useRef(new Map());
  const pendingSaveTotal = () =>
    Array.from(pendingSaveRef.current.values()).reduce((a, b) => a + b, 0);
  const persistQueueRef = useRef({});
  // Save versioning: every persist call bumps the student's version. A
  // retry of an older snapshot that has been superseded by a newer save
  // is discarded instead of re-applying stale state over fresh work.
  const saveVersionRef = useRef({});
  const studentsRef = useRef([]);
  const syncInFlightRef = useRef(false);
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
  const [installPrompt, setInstallPrompt] = useState(
    () => (typeof window !== "undefined" ? window.__tbInstallPrompt || null : null)
  );
  // Bruno: Install App must ALWAYS show (unless already installed).
  // "Not now" hides the banner for this session only — never permanently.
  const [installDismissed, setInstallDismissed] = useState(false);
  useEffect(() => { try { localStorage.removeItem("tb-install-dismissed"); } catch (e) {} }, []);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [appInstalled, setAppInstalled] = useState(false);
  const isStandaloneApp =
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true);
  const isIOSDevice =
    typeof navigator !== "undefined" &&
    (/iphone|ipad|ipod/i.test(navigator.userAgent) ||
      // iPadOS Safari reports as MacIntel — it needs the iOS steps too.
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
  useEffect(() => {
    const sync = () => setInstallPrompt(window.__tbInstallPrompt || null);
    const onInstalled = () => { setAppInstalled(true); setInstallPrompt(null); setShowInstallHelp(false); };
    sync();
    window.addEventListener("tb-install-available", sync);
    window.addEventListener("tb-app-installed", onInstalled);
    return () => {
      window.removeEventListener("tb-install-available", sync);
      window.removeEventListener("tb-app-installed", onInstalled);
    };
  }, []);
  // Clicking Install must NEVER be a no-op: fire the native prompt when
  // Chrome gave us one; otherwise open clear per-platform instructions.
  const handleInstallClick = async () => {
    const promptEvent = installPrompt || window.__tbInstallPrompt;
    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        window.__tbInstallPrompt = null;
        setInstallPrompt(null);
        if (choice && choice.outcome === "accepted") return;
        setShowInstallHelp(true);
        return;
      } catch (e) {
        window.__tbInstallPrompt = null;
        setInstallPrompt(null);
      }
    }
    setShowInstallHelp(true);
  };
  const installHelpModal = showInstallHelp && !isStandaloneApp && !appInstalled && (
    <div className="fixed inset-0 z-[90] bg-black/60 flex items-end sm:items-center justify-center p-4" onClick={() => setShowInstallHelp(false)}>
      <div className="bg-white text-[#0E234B] rounded-3xl max-w-sm w-full p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-black mb-1">📲 Install the Teacher Bruno app</h3>
        <p className="text-sm text-slate-600 mb-4">Put it on your home screen — it opens like a real app, with notifications.</p>
        {isIOSDevice ? (
          <ol className="text-sm font-bold space-y-2.5 list-none">
            <li>1. Tap the <span className="text-[#0E234B] font-black">Share</span> button <span aria-hidden="true">⬆️</span> at the bottom of Safari</li>
            <li>2. Scroll down and tap <span className="font-black">"Add to Home Screen"</span></li>
            <li>3. Tap <span className="font-black">"Add"</span> — done!</li>
          </ol>
        ) : (
          <ol className="text-sm font-bold space-y-2.5 list-none">
            <li>1. Tap the <span className="font-black">⋮ menu</span> in the top corner of Chrome</li>
            <li>2. Tap <span className="font-black">"Install app"</span> (or "Add to Home screen")</li>
            <li>3. Tap <span className="font-black">"Install"</span> — done!</li>
          </ol>
        )}
        <button
          type="button"
          onClick={() => setShowInstallHelp(false)}
          className="mt-5 w-full py-3 rounded-2xl bg-[#FFC72C] text-[#0E234B] font-black text-sm hover:bg-amber-300 transition-colors"
        >
          Got it!
        </button>
      </div>
    </div>
  );
  const [selectedStudentId, setSelectedStudentId] = useState(null);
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
  const roleplayStartingRef = useRef(false);
  const roleplayStreamRef = useRef(null);
  const roleplayChunksRef = useRef([]);
  const roleplayGenerationRef = useRef(0);
  const draftGenerationRef = useRef(0);

  // 15-Second Speed Challenge States
  const [speedPromptIdx, setSpeedPromptIdx] = useState(0);
  const [speedTimer, setSpeedTimer] = useState(15);
  const [isSpeedRunning, setIsSpeedRunning] = useState(false);
  const speedIntervalRef = useRef(null);

  // Teacher Dashboard States
  const [teacherSubTab, setTeacherSubTab] = useState("students"); // 'students' | 'progress' | 'lessons' | 'submissions' | 'homework'
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentLevel, setNewStudentLevel] = useState("A1");
  const [newStudentPin, setNewStudentPin] = useState(() => generateRandomPin());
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
  const [teacherNoteText, setTeacherNoteTextState] = useState("");
  const teacherNoteTextRef = useRef("");
  const setTeacherNoteText = (v) => { teacherNoteTextRef.current = v; setTeacherNoteTextState(v); };
  const teacherRecorderRef = useRef(null);
  const teacherStartingRef = useRef(false);
  const teacherChunksRef = useRef([]);

  const [replyingActivityId, setReplyingActivityId] = useState(null);
  const [isTeacherActivityRecording, setIsTeacherActivityRecording] = useState(false);
  const [teacherActivityNoteText, setTeacherActivityNoteTextState] = useState("");
  const teacherActivityNoteTextRef = useRef("");
  const setTeacherActivityNoteText = (v) => { teacherActivityNoteTextRef.current = v; setTeacherActivityNoteTextState(v); };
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
  const playGenerationRef = useRef(0);
  const settingsFetchedRef = useRef(false);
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
  const [reviewRevealedIds, setReviewRevealedIds] = useState([]);

  studentsRef.current = students;
  const activeStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || students[0] || EMPTY_STUDENT,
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
    // Invalidate any in-flight ("thinking") role-play turn too: its
    // reply/XP/log must not land on the new lesson's conversation.
    roleplayGenerationRef.current += 1;
    setIsRoleplayThinking(false);
    // Lesson switch mid-turn: stop the recorder so the old lesson's
    // turn is not appended to the new lesson's conversation.
    try {
      const mr = roleplayRecorderRef.current;
      if (mr && mr.state !== "inactive") { mr.onstop = null; mr.stop(); }
    } catch (e) {}
    if (roleplayStreamRef.current) {
      roleplayStreamRef.current.getTracks().forEach((t) => t.stop());
      roleplayStreamRef.current = null;
    }
    setIsRoleplayRecording(false);
    setRoleplayHistory([]);
    setSpeedPromptIdx(0);
    setSelectedWarmupIdx(0);
    setSelectedVocabIdx(0);
    setSelectedExprIdx(0);
    setPersonalExpandedIdx(0);
    setShadowExpandedIdx(0);
    setQuizSelections({});
    draftGenerationRef.current += 1;
    setPracticeInput("");
    setPracticeCompleted(false);
    setPracticeAiFeedback(null);
  }, [currentLessonId]);

  // LIVE PRESENCE: the student continuously reports which lesson + part
  // (1-6) is on their screen, so Área do Professor mirrors exactly where
  // they are, in seconds, with no reload on either side.
  useEffect(() => {
    if (authSession !== "student" || !activeStudent?.id) return undefined;
    const report = () => {
      // Never report (or persist) a locked lesson as the student's place.
      if (!studentUnlockedSetOf(activeStudent).has(currentLessonId)) return;
      setStudents((prev) => prev.map((s) => {
        if (s.id !== activeStudent.id) return s;
        const updated = { ...s, activeLessonId: currentLessonId,
          livePresence: { lessonId: currentLessonId, part: activeTab,
            studioMode: activeTab === "speaking" ? studioMode : null,
            at: new Date().toISOString() } };
        persistStudentToCloud(updated);
        return updated;
      }));
    };
    const t = setTimeout(report, 1200);
    // Heartbeat: presence "at" must stay fresh while the student sits on
    // the same part, otherwise the teacher side cannot tell live (<30s)
    // from "last seen" — it used to claim "ao vivo" forever.
    const beat = setInterval(report, 15000);
    return () => { clearTimeout(t); clearInterval(beat); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authSession, activeStudent?.id, currentLessonId, activeTab, studioMode]);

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

  // LOCK GUARD (student UI): if the lesson on screen becomes locked
  // (teacher locked it live, level/homework/activeLesson pointed at a
  // locked lesson), move the student to their first unlocked lesson.
  // If nothing is unlocked, the locked screen below replaces content.
  useEffect(() => {
    if (authSession !== "student" || !activeStudent?.id) return;
    const unlocked = getStudentUnlockedSet(activeStudent);
    if (unlocked.has(currentLessonId)) return;
    const fallback = LESSONS.find((l) => unlocked.has(l.id));
    if (fallback) {
      setSelectedLevelFilter(fallback.level);
      setCurrentLessonId(fallback.id);
      setSaveToast("🔒 That lesson is locked for now — Teacher Bruno will unlock it for you.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authSession, activeStudent?.id, activeStudent?.unlockedLessons, currentLessonId]);

  const openLessonGuarded = (lesson, tab = "warmup") => {
    if (!lesson) return false;
    if (authSession === "student" && !getStudentUnlockedSet(activeStudent).has(lesson.id)) {
      setSaveToast("🔒 This lesson is locked — Teacher Bruno will unlock it for you.");
      return false;
    }
    setSelectedLevelFilter(lesson.level);
    setCurrentLessonId(lesson.id);
    setActiveTab(tab);
    return true;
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
      if (item.audioRef && !item.audioDataUrl && audioDocCacheRef.current[audioCacheKey(stu.id, item.audioRef)])
        next = { ...next, audioDataUrl: audioDocCacheRef.current[audioCacheKey(stu.id, item.audioRef)] };
      if (item.teacherFeedback?.audioRef && !item.teacherFeedback.audioDataUrl &&
          audioDocCacheRef.current[audioCacheKey(stu.id, item.teacherFeedback.audioRef)])
        next = { ...next, teacherFeedback: { ...next.teacherFeedback, audioDataUrl: audioDocCacheRef.current[audioCacheKey(stu.id, item.teacherFeedback.audioRef)] } };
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
    if (persistInFlightRef.current === 0 && pendingSaveTotal() === 0) {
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
      // In-flight guard: a slow poll must never stack up overlapping
      // syncs that then apply out of order.
      if (syncInFlightRef.current) return;
      syncInFlightRef.current = true;
      try {
        if (platformAuth.teacherIdToken || platformAuth.teacherRefreshToken) {
          if (!settingsFetchedRef.current) {
            settingsFetchedRef.current = true;
            const settingsRes = await firestoreFetch(FIRESTORE_ADMIN_URL);
            if (settingsRes.ok && isMounted) {
              // Key stays server-side: never copy it into browser state.
              await settingsRes.json().catch(() => null);
            }
          }
          // Paginate: pageSize=100 alone hid student #101+ from the teacher.
          let allDocs = [];
          let pageToken = "";
          let listOk = true;
          for (let page = 0; page < 20; page++) {
            const res = await firestoreFetch(
              `${FIRESTORE_STUDENTS_URL}?pageSize=100${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ""}`);
            if (!res.ok) { listOk = false; break; }
            const pageData = await res.json();
            allDocs = allDocs.concat(pageData.documents || []);
            pageToken = pageData.nextPageToken || "";
            if (!pageToken) break;
          }
          if (listOk) {
            if (isMounted) {
              const loaded = allDocs.map((doc) => {
                const parsed = fromFirestoreDocument(doc);
                const docId = doc.name.split("/").pop();
                return { ...parsed, id: parsed.id || docId };
              });
              if (persistInFlightRef.current === 0 && pendingSaveTotal() === 0) {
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
                    const keyOf = (x) => `${x.lessonId}|${x.promptQuestion || x.promptTitle || x.title || ""}`;
                    const freshByKey = Object.fromEntries(fresh.map((x) => [keyOf(x), x]));
                    // Re-recorded answer replaces the old one and carries
                    // Bruno's feedback with it — keeping the old copy too
                    // showed a duplicate and a later save resurrected it.
                    // Keep the old copy only if the fresh one somehow
                    // arrived WITHOUT the feedback.
                    const kept = (localArr || []).filter((x) =>
                      cloudById[x.id] ||
                      !freshByKey[keyOf(x)] ||
                      (x.teacherFeedback && !freshByKey[keyOf(x)].teacherFeedback));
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
      } finally {
        syncInFlightRef.current = false;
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
            const activeLes = pickStudentStartLesson(data.student);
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
          if (!["brunogurgelcutrim@gmail.com", "srcutrim@gmail.com"]
            .includes(String(parsed.email || "").trim().toLowerCase())) {
            sessionStorage.removeItem("tb-teacher-session");
            return;
          }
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
      // blob: URLs are dead outside the recording tab — never persist
      // them (teacher mirror showed a broken player for legacy entries).
      if (typeof next.audioUrl === "string" && next.audioUrl.startsWith("blob:"))
        delete next.audioUrl;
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
    // Remote DELETION wins when we did not touch the item since baseline:
    // otherwise a stale save (e.g. the student's presence heartbeat)
    // resurrects a recording the teacher just deleted. An item we DID
    // change survives (edit beats delete — never lose fresh work).
    const mergedLocal = local
      .filter((x) => !(baseById[x.id] && !remoteById[x.id] && stableEq(x, baseById[x.id])))
      .map((x) => mergeItemById(baseById[x.id], x, remoteById[x.id]));
    // Items the other side created since baseline (not deletions of ours):
    const remoteNew = remote.filter((x) => !baseById[x.id] && !localIds.has(x.id));
    return [...remoteNew, ...mergedLocal];
  };
  // Union merge for the no-baseline case: items from BOTH sides survive
  // (by id; local fields win, remote teacherFeedback is never lost).
  const mergeArrayUnion = (localArr, remoteArr) => {
    const local = Array.isArray(localArr) ? localArr : [];
    const remote = Array.isArray(remoteArr) ? remoteArr : [];
    if (![...local, ...remote].every((x) => x && x.id)) return local.length ? local : remote;
    const remoteById = Object.fromEntries(remote.map((x) => [x.id, x]));
    const localIds = new Set(local.map((x) => x.id));
    const mergedLocal = local.map((x) => {
      const r = remoteById[x.id];
      if (!r) return x;
      const out = { ...r, ...x };
      if (!x.teacherFeedback && r.teacherFeedback) out.teacherFeedback = r.teacherFeedback;
      return out;
    });
    return [...remote.filter((x) => !localIds.has(x.id)), ...mergedLocal];
  };
  const mergeStudentDocs = (base, local, remote, opts = {}) => {
    if (!remote) return local;
    // NO BASELINE (first save before any sync snapshot): remote becomes
    // the baseline, arrays/sets merge as a UNION and XP takes the max —
    // a local snapshot must never erase work the cloud already has.
    const noBaseline = !base;
    const b = base || remote;
    const out = { ...remote };
    // Fields a STUDENT save may never move (teacher controls them); the
    // API enforces the same whitelist server-side.
    const studentProtected = ["unlockedLessons", "homeworkLessons", "name", "level", "pin", "teacherNotes"];
    const keys = new Set([...Object.keys(local), ...Object.keys(remote)]);
    keys.forEach((k) => {
      if (k === "_updateTime") return;
      if (opts.asStudent && studentProtected.includes(k)) { out[k] = remote[k]; return; }
      if (["submissions", "activityLog", "mistakeBank", "reviewItems", "teacherNotes"].includes(k)) {
        out[k] = noBaseline ? mergeArrayUnion(local[k], remote[k]) : mergeArrayById(b[k], local[k], remote[k]);
      } else if (["unlockedLessons", "completedLessons", "homeworkLessons"].includes(k)) {
        if (noBaseline || !Array.isArray(b[k])) {
          out[k] = Array.from(new Set([...(remote[k] || []), ...(local[k] || [])]));
        } else {
          // 3-way set merge: additions from either side survive, but a
          // REMOVAL vs baseline also wins — a plain union made the
          // teacher's "Bloquear aula" silently revert (remote still had
          // the lesson, so the union re-added it on every save/poll).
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
        if (noBaseline) {
          Object.entries(local[k] || {}).forEach(([lesson, g]) => {
            grades[lesson] = Math.max(Number(grades[lesson] || 0), Number(g || 0));
          });
        } else {
          // 3-way: a grade WE changed vs baseline wins (including the
          // teacher lowering/clearing it — max() made that impossible);
          // untouched grades keep the remote value.
          const baseGrades = b[k] || {};
          Object.entries(local[k] || {}).forEach(([lesson, g]) => {
            if (!stableEq(g, baseGrades[lesson])) grades[lesson] = g;
          });
          Object.keys(baseGrades).forEach((lesson) => {
            if (!(lesson in (local[k] || {})) && stableEq(remote[k]?.[lesson], baseGrades[lesson]))
              delete grades[lesson];
          });
        }
        out[k] = grades;
      } else if (k === "xp") {
        if (noBaseline) {
          out.xp = Math.max(Number(local.xp || 0), Number(remote.xp || 0));
        } else if (Number(remote.xp || 0) === Number(b.xp || 0)) out.xp = Number(local.xp || 0);
        // Only we changed it (incl. teacher manually lowering XP): ours wins.
        // Both sides changed: apply our delta on top of remote's.
        else if (Number(local.xp || 0) === Number(b.xp || 0)) out.xp = Number(remote.xp || 0);
        else out.xp = Number(remote.xp || 0) + (Number(local.xp || 0) - Number(b.xp || 0));
      } else if (!stableEq(local[k], b[k])) {
        out[k] = local[k];
      }
    });
    out.id = local.id;
    delete out._updateTime;
    return out;
  };

  const persistStudentOnce = async (studentObj, isSuperseded = () => false) => {
    const { clean, audios } = extractAudios(studentObj);
    delete clean._updateTime;
    const asStudent = Boolean(platformAuth.sessionToken && platformAuth.studentId === studentObj.id);
    for (const a of audios) {
      if (audioDocCacheRef.current[audioCacheKey(studentObj.id, a.audioId)] === a.audioDataUrl) continue;
      // 30-60s answers (what the UI asks for) exceed one Firestore doc:
      // split the data URL into <=600k chunks; the API reassembles.
      const audioChunks = [];
      for (let i = 0; i < a.audioDataUrl.length; i += 600000)
        audioChunks.push(a.audioDataUrl.slice(i, i + 600000));
      if (asStudent || platformAuth.teacherIdToken) {
        if (audioChunks.length > 1) {
          // One chunk per request (staging + commit server-side): all
          // chunks in one JSON body exceeded Vercel's ~4.5MB limit for
          // 90-120s recordings, so long answers silently failed to save.
          const uploadId = Math.random().toString(36).slice(2, 10);
          for (let i = 0; i < audioChunks.length; i++) {
            const r = await platformApi("audio-put-chunk", {
              studentId: studentObj.id, audioId: a.audioId, uploadId,
              chunkIndex: i, totalChunks: audioChunks.length, chunk: audioChunks[i]
            });
            if (!r.ok) throw new Error(`audio save failed: ${r.status}`);
          }
          const r = await platformApi("audio-put-commit", {
            studentId: studentObj.id, audioId: a.audioId, uploadId,
            totalChunks: audioChunks.length
          });
          if (!r.ok) throw new Error(`audio save failed: ${r.status}`);
        } else {
          const { ok, status } = await platformApi("audio-put", {
            studentId: studentObj.id, audioId: a.audioId, audioDataUrl: a.audioDataUrl
          });
          if (!ok) throw new Error(`audio save failed: ${status}`);
        }
      } else {
        const base = `${FIRESTORE_STUDENTS_URL}/${encodeURIComponent(studentObj.id)}/audios/${encodeURIComponent(a.audioId)}`;
        const putDoc = (url, fields) => firestoreFetch(url, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toFirestoreFields(fields))
        });
        for (let i = audioChunks.length - 1; i >= 1; i--) {
          const r = await putDoc(`${base}-${i}`, { audioDataUrl: audioChunks[i] });
          if (!r.ok) throw new Error(`audio save failed: ${r.status}`);
        }
        const r = await putDoc(base, { audioDataUrl: audioChunks[0], chunks: audioChunks.length });
        if (!r.ok) throw new Error(`audio save failed: ${r.status}`);
      }
      audioDocCacheRef.current[audioCacheKey(studentObj.id, a.audioId)] = a.audioDataUrl;
    }
    // Read -> merge -> PATCH guarded by the document updateTime we read
    // (currentDocument.updateTime precondition). If the other side wrote
    // in between, Firestore/API answers conflict and we re-read + re-merge
    // instead of silently overwriting their newer work.
    let merged = null;
    let remote = null;
    for (let conflictAttempt = 0; conflictAttempt < 4; conflictAttempt++) {
      if (isSuperseded()) throw new Error("superseded");
      remote = null;
      let remoteUpdateTime = null;
      if (asStudent) {
        const { ok, status, data } = await platformApi("me");
        if (!ok) throw new Error(`student read failed: ${status}`);
        remote = { ...data.student, id: studentObj.id };
        remoteUpdateTime = data.student._updateTime || null;
        delete remote._updateTime;
      } else {
        const docUrl = `${FIRESTORE_STUDENTS_URL}/${encodeURIComponent(studentObj.id)}`;
        const getRes = await firestoreFetch(docUrl);
        if (getRes.ok) {
          const docJson = await getRes.json();
          remote = { ...fromFirestoreDocument(docJson), id: studentObj.id };
          remoteUpdateTime = docJson.updateTime || null;
        } else if (getRes.status !== 404) throw new Error(`student read failed: ${getRes.status}`);
      }
      merged = mergeStudentDocs(syncedBaselineRef.current[studentObj.id], clean, remote, { asStudent });
      const changed = remote
        ? Object.keys(merged).filter((k) => !stableEq(merged[k], remote[k]))
        : Object.keys(merged);
      if (changed.length === 0) break;
      if (isSuperseded()) throw new Error("superseded");
      const body = {};
      changed.forEach((k) => { body[k] = merged[k]; });
      let conflict = false;
      if (asStudent) {
        const { ok, status } = await platformApi("save", {
          fields: body,
          expectedUpdateTime: remoteUpdateTime || undefined
        });
        if (status === 409) conflict = true;
        else if (!ok) throw new Error(`student save failed: ${status}`);
      } else {
        const docUrl = `${FIRESTORE_STUDENTS_URL}/${encodeURIComponent(studentObj.id)}`;
        const mask = changed.map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join("&");
        const pre = remote && remoteUpdateTime
          ? `&currentDocument.updateTime=${encodeURIComponent(remoteUpdateTime)}` : "";
        const res = await firestoreFetch(remote ? `${docUrl}?${mask}${pre}` : docUrl, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toFirestoreFields(body))
        });
        if (res.status === 412 || res.status === 409) conflict = true;
        else if (!res.ok) throw new Error(`student save failed: ${res.status}`);
      }
      if (!conflict) break;
      if (conflictAttempt === 3) throw new Error("student save conflict");
      // loop: re-read fresh remote and re-merge against the same baseline
    }
    syncedBaselineRef.current[studentObj.id] = merged;
    // Bring in anything the other side added (new submissions/feedback)
    // without clobbering local audio data URLs.
    if (remote && merged && (!stableEq(merged.submissions, clean.submissions) || !stableEq(merged.activityLog, clean.activityLog))) {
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

  const persistStudentToCloud = (studentObj, opts = {}) => {
    const id = studentObj.id;
    const version = (saveVersionRef.current[id] || 0) + 1;
    saveVersionRef.current[id] = version;
    const isSuperseded = () => saveVersionRef.current[id] !== version;
    if (!opts._retry) pendingSaveRef.current.set(id, (pendingSaveRef.current.get(id) || 0) + 1);
    const releasePending = () => {
      const left = (pendingSaveRef.current.get(id) || 0) - 1;
      if (left <= 0) pendingSaveRef.current.delete(id);
      else pendingSaveRef.current.set(id, left);
    };
    const run = async () => {
      // A newer save for this student is queued behind us and carries the
      // freshest state — this stale snapshot must not write at all.
      if (isSuperseded()) { releasePending(); return false; }
      persistInFlightRef.current += 1;
      const delays = [0, 1200, 3000, 7000];
      try {
        for (let attempt = 0; attempt < delays.length; attempt++) {
          if (delays[attempt]) await new Promise((r) => setTimeout(r, delays[attempt]));
          if (isSuperseded()) { releasePending(); return false; }
          try {
            // Retry with the CURRENT state, never the snapshot captured
            // when this save was first queued.
            const fresh = studentsRef.current.find((x) => x.id === id) || studentObj;
            await persistStudentOnce(attempt === 0 ? studentObj : fresh, isSuperseded);
            releasePending();
            setCloudSyncStatus("synced");
            if (attempt > 0) setSaveToast("✅ Salvo! Tudo sincronizado.");
            return true;
          } catch (e) {
            if (e && e.message === "superseded") { releasePending(); return false; }
            if (attempt === 0) setSaveToast("⚠️ Não salvou ainda — tentando de novo, não feche a página…");
          }
        }
        setCloudSyncStatus("offline");
        setSaveToast("⚠️ Não consegui salvar agora. Suas alterações estão nesta tela e vou continuar tentando.");
        // Keep retrying in the background with the LATEST state; the
        // pending count stays held (transferred to the retry) so the
        // poll cannot overwrite unsaved local work meanwhile. If a newer
        // save superseded us by then, the retry is discarded.
        setTimeout(() => {
          if (isSuperseded()) { releasePending(); return; }
          const fresh = studentsRef.current.find((x) => x.id === id) || studentObj;
          persistStudentToCloud(fresh, { _retry: true });
        }, 15000);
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
      if (audioDocCacheRef.current[audioCacheKey(stu.id, audioId)]) continue;
      try {
        const { ok, data } = await platformApi("audio-get", { studentId: stu.id, audioId });
        if (ok && data.audioDataUrl) audioDocCacheRef.current[audioCacheKey(stu.id, audioId)] = data.audioDataUrl;
      } catch (e) {}
    }
    const fill = (item) => {
      if (!item) return item;
      const next = { ...item };
      if (next.audioRef && !next.audioDataUrl && audioDocCacheRef.current[audioCacheKey(stu.id, next.audioRef)])
        next.audioDataUrl = audioDocCacheRef.current[audioCacheKey(stu.id, next.audioRef)];
      if (next.teacherFeedback && next.teacherFeedback.audioRef && !next.teacherFeedback.audioDataUrl && audioDocCacheRef.current[audioCacheKey(stu.id, next.teacherFeedback.audioRef)])
        next.teacherFeedback = { ...next.teacherFeedback, audioDataUrl: audioDocCacheRef.current[audioCacheKey(stu.id, next.teacherFeedback.audioRef)] };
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
      // Firestore does NOT cascade: delete the audios subcollection first,
      // or the student's recordings survive the "excluir definitivamente".
      const audiosUrl = `${FIRESTORE_STUDENTS_URL}/${encodeURIComponent(studentId)}/audios`;
      let pageToken = "";
      do {
        const listRes = await firestoreFetch(`${audiosUrl}?pageSize=100${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ""}`);
        if (!listRes.ok) break;
        const listData = await listRes.json().catch(() => ({}));
        for (const doc of listData.documents || []) {
          const audioId = doc.name.split("/").pop();
          await firestoreFetch(`${audiosUrl}/${encodeURIComponent(audioId)}`, { method: "DELETE" });
        }
        pageToken = listData.nextPageToken || "";
      } while (pageToken);
      const res = await firestoreFetch(`${FIRESTORE_STUDENTS_URL}/${encodeURIComponent(studentId)}`, {
        method: "DELETE"
      });
      setCloudSyncStatus(res.ok ? "synced" : "offline");
      return res.ok;
    } catch (e) {
      setCloudSyncStatus("offline");
      return false;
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

  // Cap a newest-first list WITHOUT ever dropping an item that carries
  // teacher feedback (the student's record of Bruno's replies).
  const capKeepingFeedback = (list, cap) => {
    const arr = list || [];
    if (arr.length <= cap) return arr;
    return [...arr.slice(0, cap), ...arr.slice(cap).filter((x) => x && x.teacherFeedback)];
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
            ]
          : s.activityLog || [];
        const cappedLog = capKeepingFeedback(nextLog, 600);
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
          activityLog: cappedLog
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
        ]
      };
      updated.activityLog = capKeepingFeedback(updated.activityLog, 600);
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
    // Generation token: tapping B while A is still loading must win —
    // without it, A finished loading later and played over/after B.
    const generation = ++playGenerationRef.current;
    const stale = () => generation !== playGenerationRef.current;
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
      if (stale()) return;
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

    if (stale()) return;
    if (wavUrl) {
      setCachedAudioKeys((prev) => ({ ...prev, [cacheKey]: true }));
      stopAudioLoadProgress(!isAlreadyCached);
      setPlayingTextId(itemId);
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const resp = await fetch(wavUrl);
          const arrBuf = await resp.arrayBuffer();
          if (stale()) return;
          const ctx = new AudioCtx();
          const decoded = await ctx.decodeAudioData(arrBuf);
          if (stale()) { try { ctx.close(); } catch (e) {} return; }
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
    const evalScore = clampScore(submissionObj.aiEvaluation?.score) ?? 0;
    const xpToAward = submissionObj.xpReward === undefined || submissionObj.xpReward === null
      ? 30 : Math.max(0, Number(submissionObj.xpReward) || 0);
    const speakingMeta = {
      type: "speaking",
      lessonId: targetLessonId,
      title: submissionObj.promptTitle || "Speaking Recording",
      detail: submissionObj.aiEvaluation?.transcript || "Spoken response recorded",
      score: evalScore
    };
    if (xpToAward > 0) awardStudentXp(xpToAward, "Speaking Submission & AI Evaluation", speakingMeta);
    else logStudentActivity(speakingMeta);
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
                  id: uniqueLocalId("mistake"),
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
          const sameItem = existingReview.find((i) => i.corrected.trim().toLowerCase() === corr.trim().toLowerCase());
          if (sameItem && sameItem.mastered) {
            // Same error again after mastery: reactivate the SRS item
            // instead of ignoring it forever.
            const today = dayKeyOf();
            nextReviewItems = existingReview.map((i) => i === sameItem
              ? { ...i, mastered: false, stage: 0, intervalDays: SRS_INTERVALS[0],
                  dueDay: addDays(today, SRS_INTERVALS[0]), lastResult: null }
              : i);
          } else if (!sameItem) {
            const today = dayKeyOf();
            nextReviewItems = [
              {
                id: uniqueLocalId("rev"),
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
            ].slice(0, 300);
          }
        }

        const prevGrades = s.lessonGrades || {};
        const bestLessonGrade = Math.max(Number(prevGrades[targetLessonId]) || 0, evalScore);
        const completedSet = new Set(s.completedLessons || []);
        const targetLesson = LESSONS.find((l) => l.id === targetLessonId);
        // Re-record of the SAME exercise (title+question) replaces it;
        // different exercises sharing a prompt (Part 4 Guided Answer vs
        // Part 5 Recorder, same speakingPrompt) must BOTH survive.
        // Re-record of the same exercise: Bruno's feedback on the previous
        // attempt is PRESERVED on the new submission (never erased), and
        // the new attempt is flagged as awaiting a fresh reply.
        const replacedWithFeedback = existingSubs.find(
          (old) => old.teacherFeedback &&
            old.lessonId === submissionObj.lessonId &&
            old.promptQuestion === submissionObj.promptQuestion &&
            old.promptTitle === submissionObj.promptTitle);
        const submissionToSave = replacedWithFeedback
          ? { ...submissionObj, teacherFeedback: replacedWithFeedback.teacherFeedback,
              awaitingTeacherReply: true }
          : submissionObj;
        const subsAfterSave = [
          submissionToSave,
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
          submissions: capKeepingFeedback([
            submissionToSave,
            ...existingSubs.filter(
              (old) =>
                !(
                  old.lessonId === submissionObj.lessonId &&
                  old.promptQuestion === submissionObj.promptQuestion &&
                  old.promptTitle === submissionObj.promptTitle
                )
            )
          ], 800),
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
        : "💪 Not yet — this one comes back tomorrow for another try from memory."
    );
    setTimeout(() => setSaveToast(null), 4500);
  };

  // Live AI Role-Play Voice Turn
  const handleStartRoleplayTurn = async () => {
    if (isRoleplayRecording || isRoleplayThinking || roleplayStartingRef.current) return;
    roleplayStartingRef.current = true;
    const lessonAtStart = currentLesson;
    const studentAtStart = activeStudent;
    const genAtStart = roleplayGenerationRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      roleplayStreamRef.current = stream;
      const mr = new MediaRecorder(stream);
      roleplayChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) roleplayChunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        const blob = new Blob(roleplayChunksRef.current, { type: mr.mimeType || "audio/webm" });
        stream.getTracks().forEach((t) => t.stop());
        setIsRoleplayThinking(true);
        const scenario = buildLessonRoleplayScenario(lessonAtStart);
        const aiTurn = await generateRoleplayReplyWithGemini(
          blob,
          scenario,
          roleplayHistory,
          lessonAtStart.level
        );
        if (genAtStart !== roleplayGenerationRef.current) return;
        setIsRoleplayThinking(false);
        setRoleplayHistory((prev) => [
          ...prev,
          { speaker: studentAtStart.name, text: aiTurn.studentTranscript, isStudent: true },
          { speaker: scenario.partnerRole, text: aiTurn.partnerReply, coachTip: aiTurn.coachTip, isStudent: false }
        ]);
        // Anti-farm: role-play XP is capped at 5 turns per lesson per day
        // (100 XP); extra turns still get the AI partner + coach tip and
        // are logged for Bruno, just without XP.
        const roleplayXpToday = (activeStudent.activityLog || []).filter(
          (a) => a.type === "roleplay" && a.lessonId === lessonAtStart.id &&
            Number(a.xp) > 0 && dayKeyOf(a.timestampIso || a.timestamp) === dayKeyOf()
        ).length;
        if (!aiTurn.error && roleplayXpToday < 5) awardStudentXp(20, "Live AI Role-Play Turn", {
          type: "roleplay",
          lessonId: lessonAtStart.id,
          title: `Role-Play: ${scenario.title}`,
          detail: `Student said: "${aiTurn.studentTranscript}"`
        });
        else if (!aiTurn.error) logStudentActivity({
          type: "roleplay",
          lessonId: lessonAtStart.id,
          title: `Role-Play: ${scenario.title}`,
          detail: `Student said: "${aiTurn.studentTranscript}" (daily role-play XP cap reached)`
        });
        else logStudentActivity({
          type: "roleplay",
          lessonId: lessonAtStart.id,
          title: `Role-Play: ${scenario.title}`,
          detail: "AI partner unavailable this turn (no XP awarded)"
        });
        playNaturalVoice(aiTurn.partnerReply, `rp-${Date.now()}`);
      };
      roleplayRecorderRef.current = mr;
      mr.start();
      roleplayStartingRef.current = false;
      setIsRoleplayRecording(true);
      // 60s cap on student role-play turns too (focused answers, lower cost).
      setTimeout(() => {
        if (roleplayRecorderRef.current === mr && mr.state !== "inactive") {
          mr.stop();
          setIsRoleplayRecording(false);
        }
      }, 60000);
    } catch (e) {
      roleplayStartingRef.current = false;
      setIsRoleplayRecording(false);
      setSaveToast("🎙️ Microphone blocked — allow microphone access for this site in your browser settings, then try again.");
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
    if (isTeacherRecording || isTeacherActivityRecording || teacherStartingRef.current) return;
    teacherStartingRef.current = true;
    // Capture the note NOW: the shared note field must not let a note
    // typed on another card ride along with this audio.
    const noteAtStart = teacherNoteTextRef.current.trim();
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
        // Student may have re-recorded while Bruno recorded: the old
        // subId is gone. Never claim success / push for a lost reply.
        const targetNow = studentsRef.current.find((x) => x.id === targetStudentId);
        if (!targetNow || !(targetNow.submissions || []).some((x) => x.id === subId)) {
          setSaveToast("⚠️ O aluno regravou essa resposta — seu áudio não foi anexado. Abra a nova gravação e responda nela.");
          setTimeout(() => setSaveToast(null), 6000);
          setReplyingSubId(null);
          return;
        }
        setStudents((prev) =>
          prev.map((stu) => {
            if (stu.id !== targetStudentId) return stu;
            const updatedSubs = (stu.submissions || []).map((sub) =>
              sub.id === subId
                ? {
                    ...sub,
                    awaitingTeacherReply: false,
                    teacherFeedback: {
                      audioDataUrl: dataUrl,
                      note: noteAtStart || sub.teacherFeedback?.note || "Listen to Teacher Bruno's pronunciation & grammar tip!",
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
              if (ok) sendPushToStudent(updatedStu, "Teacher Bruno replied! 🎧", "You have a new voice message waiting in the app.");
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
      teacherStartingRef.current = false;
      setIsTeacherRecording(true);
      // 120s cap: longer WAV replies exceed the 16-chunk save limit
      // and the feedback silently failed to persist.
      setTimeout(() => {
        if (teacherRecorderRef.current === mr && mr.state !== "inactive") {
          mr.stop();
          setIsTeacherRecording(false);
        }
      }, 120000);
    } catch (e) {
      teacherStartingRef.current = false;
      setIsTeacherRecording(false);
      setReplyingSubId(null);
      setSaveToast("🎙️ Microfone bloqueado — permita o acesso ao microfone nas configurações do navegador e tente de novo.");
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
    const targetNow = studentsRef.current.find((x) => x.id === targetStudentId);
    if (!targetNow || !(targetNow.submissions || []).some((x) => x.id === subId)) {
      setSaveToast("⚠️ O aluno regravou essa resposta — responda na nova gravação.");
      setTimeout(() => setSaveToast(null), 6000);
      return;
    }
    setStudents((prev) => prev.map((stu) => {
      if (stu.id !== targetStudentId) return stu;
      const updatedStu = { ...stu, submissions: (stu.submissions || []).map((sub) =>
        sub.id === subId ? { ...sub, awaitingTeacherReply: false, teacherFeedback: {
          ...(sub.teacherFeedback?.audioDataUrl ? { audioDataUrl: sub.teacherFeedback.audioDataUrl } : {}),
          ...(sub.teacherFeedback?.audioRef ? { audioRef: sub.teacherFeedback.audioRef } : {}),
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
    if (isTeacherRecording || isTeacherActivityRecording || teacherStartingRef.current) return;
    teacherStartingRef.current = true;
    const noteAtStart = teacherActivityNoteTextRef.current.trim();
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
        const targetNow = studentsRef.current.find((x) => x.id === targetStudentId);
        if (!targetNow || !(targetNow.activityLog || []).some((x) => x.id === activityId)) {
          setSaveToast("⚠️ Essa atividade não está mais aqui — seu áudio não foi anexado. Abra a atividade atual e responda nela.");
          setTimeout(() => setSaveToast(null), 6000);
          setReplyingActivityId(null);
          return;
        }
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
                        noteAtStart ||
                        act.teacherFeedback?.note ||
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
              if (ok) sendPushToStudent(updatedStu, "Teacher Bruno replied! 🎧", "You have a new voice message waiting in the app.");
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
      teacherStartingRef.current = false;
      setIsTeacherActivityRecording(true);
      setTimeout(() => {
        if (teacherActivityRecorderRef.current === mr && mr.state !== "inactive") {
          mr.stop();
          setIsTeacherActivityRecording(false);
        }
      }, 120000);
    } catch (e) {
      teacherStartingRef.current = false;
      setIsTeacherActivityRecording(false);
      setReplyingActivityId(null);
      setSaveToast("🎙️ Microfone bloqueado — permita o acesso ao microfone nas configurações do navegador e tente de novo.");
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
    if (lesson && authSession === "student" &&
        !getStudentUnlockedSet(activeStudent).has(lesson.id)) {
      setSaveToast("🔒 That lesson is locked right now — Teacher Bruno will unlock it for you.");
      return;
    }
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
    // Remove the stored audio docs too — orphaned chunks kept student
    // voice data in Firestore after Bruno deleted the recording.
    const prefix = kind === "submission" ? "sub" : "act";
    const ownerId = activeStudent.id;
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== ownerId) return stu;
        const updated = {
          ...stu,
          submissions: kind === "submission" ? (stu.submissions || []).filter((s) => s.id !== itemId) : stu.submissions,
          activityLog: kind === "activity" ? (stu.activityLog || []).filter((a) => a.id !== itemId) : stu.activityLog
        };
        // Persist FIRST, delete audio only after: deleting audio first
        // left a live item with dead audio when the save failed. Clear
        // the local cache so a poll cannot resurrect the deleted audio.
        persistStudentToCloud(updated).then((ok) => {
          if (ok) {
            delete audioDocCacheRef.current[audioCacheKey(ownerId, `${prefix}-${itemId}`)];
            delete audioDocCacheRef.current[audioCacheKey(ownerId, `${prefix}-${itemId}-teacher`)];
            platformApi("audio-delete", { studentId: ownerId, audioId: `${prefix}-${itemId}` }).catch(() => {});
            platformApi("audio-delete", { studentId: ownerId, audioId: `${prefix}-${itemId}-teacher` }).catch(() => {});
          }
          setSaveToast(ok ? "Deleted." : "Could not delete — check connection.");
          setTimeout(() => setSaveToast(null), 4000);
        });
        return updated;
      })
    );
  };

  const deleteTeacherReply = (kind, itemId) => {
    if (typeof window !== "undefined" && !window.confirm("Delete your voice reply? The student will no longer see it.")) return;
    const prefix = kind === "submission" ? "sub" : "act";
    const ownerId = activeStudent.id;
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== ownerId) return stu;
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
          if (ok) {
            delete audioDocCacheRef.current[audioCacheKey(ownerId, `${prefix}-${itemId}-teacher`)];
            platformApi("audio-delete", { studentId: ownerId, audioId: `${prefix}-${itemId}-teacher` }).catch(() => {});
          }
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
    if (!loginStudentPin.trim()) {
      setLoginError("Please enter your student password.");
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
            : status === 409
              ? "More than one student has that first name — type your FULL name and password."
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
      const activeLes = pickStudentStartLesson(data.student);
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
    const allowed = ["brunogurgelcutrim@gmail.com", "srcutrim@gmail.com"]
      .includes(String(data.email || loginTeacherEmail).trim().toLowerCase());
    if (!allowed) {
      setLoginError("This account is not the teacher account.");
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
    setStudents([]);
    studentsRef.current = [];
    setSelectedStudentId(null);
    settingsFetchedRef.current = false;
    setNewGeminiKeyDraft("");
    setLoginStudentName("");
    setLoginStudentPin("");
    setLoginTeacherPassword("");
    setLoginError("");
    // Shared-device hygiene: no student data/audio/drafts survive logout,
    // and pending saves are superseded so retries cannot fire unauthenticated.
    setLeagueStudents([]);
    audioDocCacheRef.current = {};
    syncedBaselineRef.current = {};
    pendingSaveRef.current = new Map();
    Object.keys(saveVersionRef.current).forEach((id) => { saveVersionRef.current[id] += 1; });
    roleplayGenerationRef.current += 1;
    draftGenerationRef.current += 1;
    // Mic/TTS must not survive logout on a shared device: teacher/roleplay
    // recorders live in App refs (no unmount cleanup) and TTS audio keeps
    // playing over the login screen otherwise.
    [roleplayRecorderRef, teacherRecorderRef, teacherActivityRecorderRef].forEach((ref) => {
      try {
        const mr = ref.current;
        if (mr && mr.state !== "inactive") { mr.onstop = null; mr.stop(); }
        if (mr && mr.stream) mr.stream.getTracks().forEach((t) => t.stop());
      } catch (e) {}
      ref.current = null;
    });
    try {
      if (roleplayStreamRef.current)
        roleplayStreamRef.current.getTracks().forEach((t) => t.stop());
    } catch (e) {}
    roleplayStreamRef.current = null;
    setIsRoleplayRecording(false);
    setIsTeacherRecording(false);
    setIsTeacherActivityRecording(false);
    playGenerationRef.current += 1;
    if (activeAudioElRef.current) {
      try { activeAudioElRef.current.pause(); } catch (e) {}
      activeAudioElRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis)
      window.speechSynthesis.cancel();
    setPlayingTextId(null);
    setRoleplayHistory([]);
    setIsRoleplayThinking(false);
    setProfileDraft({});
    setShowProfileModal(false);
    setTeacherNoteText("");
    setTeacherActivityNoteText("");
    setReplyingSubId(null);
    setReplyingActivityId(null);
    setQuizSelections({});
    setPracticeInput("");
    setPracticeAiFeedback(null);
    setCelebration(null);
    setXpToast(null);
    setShowNotifications(false);
    setSaveToast(null);
  };

  // ==========================================================================
  // FRONT PAGE: DUAL ROLE LOGIN + TEACHER BRUNO VISUAL BRAND IDENTITY
  // ==========================================================================
  if (!authSession) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden bg-[#0E234B] text-white relative flex flex-col justify-between">
        {installHelpModal}
        <TeacherBrunoBrandWaves />

        <header className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-5 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 sm:h-14 shrink-0 flex items-center">
              <TeacherBrunoLogo className="h-full" variant="horizontal" />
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
            {!isStandaloneApp && !appInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="shrink-0 whitespace-nowrap px-3.5 py-2 rounded-full bg-[#FFC72C] text-[#0E234B] text-xs font-black shadow-md hover:bg-amber-300 transition-colors"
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
              Practice real-life English across 100 guided lessons — 20 in A1 alone, from the
              coffee shop to the family WhatsApp group. Listen, speak, re-record with focused
              feedback, negotiate in live role plays, and review a little every day!
            </p>

            {!isStandaloneApp && !appInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-[#FFC72C] text-[#0E234B] text-sm sm:text-base font-black shadow-lg hover:bg-amber-300 transition-colors"
              >
                📲 Install App — put it on your home screen
              </button>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 max-w-2xl">
              <div className="bg-[#0A1B3A]/90 border border-white/15 rounded-2xl p-4">
                <div className="w-9 h-9 rounded-xl bg-[#FFC72C]/20 text-[#FFC72C] flex items-center justify-center mb-2">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-sm text-white">100 Structured Lessons</h3>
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
            <div className="h-10 sm:h-12 shrink-0 flex items-center">
              <TeacherBrunoLogo className="h-full" variant="horizontal" />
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
                  setNewGeminiKeyDraft("");
                  setShowChangePassModal(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#0E234B]/90 hover:bg-[#0A1B3A] text-[11px] sm:text-xs font-bold text-[#FFC72C] border border-white/20 transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin PIN & API</span>
                <span className="sm:hidden">API</span>
              </button>
            )}

            {!isStandaloneApp && !appInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-[#FFC72C] hover:bg-amber-300 text-[#0E234B] text-sm font-black shadow-sm transition-all shrink-0 whitespace-nowrap"
              >
                📲 <span className="hidden sm:inline">Install App</span><span className="sm:hidden">Install</span>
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


      {installHelpModal}
      {/* Install app banner */}
      {!isStandaloneApp && !appInstalled && !installDismissed && (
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
              <button
                type="button"
                onClick={handleInstallClick}
                className="text-xs font-black bg-[#FFC72C] text-[#0E234B] px-3.5 py-2 rounded-xl hover:bg-amber-300 transition-colors"
              >
                Install App
              </button>
              <button
                onClick={() => setInstallDismissed(true)}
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
                      const pinToUse = newStudentPin.trim();
                      if (!/^\d{4}$/.test(pinToUse)) {
                        setSaveToast("⚠️ O PIN precisa ter exatamente 4 dígitos.");
                        setTimeout(() => setSaveToast(null), 5000);
                        return;
                      }
                      const normName = (n) => String(n || "").normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
                      if (students.some((x) => normName(x.name) === normName(newStudentName) &&
                          String(x.pin || "").trim() === pinToUse)) {
                        setSaveToast("⚠️ Já existe aluno com esse nome e PIN — o login ficaria ambíguo.");
                        setTimeout(() => setSaveToast(null), 5000);
                        return;
                      }
                      const firstLessonForLevel =
                        LESSONS.find((l) => l.level === newStudentLevel)?.id || "a1-l1";
                      const created = {
                        id: `stu-${Date.now()}`,
                        name: newStudentName.trim(),
                        level: newStudentLevel,
                        pin: pinToUse,
                        activeLessonId: firstLessonForLevel,
                        unlockedLessons: Array.from(new Set(["a1-l1", firstLessonForLevel])),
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
                      setNewStudentPin(generateRandomPin());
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
                          placeholder="PIN aleatório"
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
                                    if (!/^\d{4}$/.test(String(editStudentDraft.pin || "").trim())) {
                                      setSaveToast("⚠️ O PIN precisa ter exatamente 4 dígitos.");
                                      setTimeout(() => setSaveToast(null), 5000);
                                      return;
                                    }
                                    const normEditName = (n) => String(n || "").normalize("NFD")
                                      .replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
                                    if (students.some((x) => x.id !== stu.id &&
                                        normEditName(x.name) === normEditName(editStudentDraft.name))) {
                                      setSaveToast("⚠️ Já existe um aluno com esse nome — o login por nome ficaria ambíguo.");
                                      setTimeout(() => setSaveToast(null), 5000);
                                      return;
                                    }
                                    setStudents((prev) =>
                                      prev.map((item) => {
                                        if (item.id !== stu.id) return item;
                                        const updated = {
                                          ...item,
                                          name: editStudentDraft.name.trim(),
                                          level: editStudentDraft.level,
                                          pin: String(editStudentDraft.pin).trim(),
                                          xp: Math.max(0, Number(editStudentDraft.xp) || 0),
                                          streak: Math.max(0, Number(editStudentDraft.streak) || 0)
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
                                    PIN: {stu.pin || "— definir em Edit Info"}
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
                                      pin: String(stu.pin || generateRandomPin()),
                                      xp: Number(stu.xp) || 0,
                                      streak: Number.isFinite(Number(stu.streak)) ? Number(stu.streak) : 1
                                    });
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#0E234B] hover:bg-slate-100"
                                >
                                  Edit Info
                                </button>
                                {students.length >= 1 && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const okConfirm = window.confirm(
                                        `Excluir ${stu.name} definitivamente?\n\nIsso apaga o aluno, o progresso e todas as gravações dele. Não dá para desfazer.`);
                                      if (!okConfirm) return;
                                      const removed = await removeStudentFromCloud(stu.id);
                                      if (!removed) {
                                        setSaveToast("⚠️ Não consegui excluir na nuvem — o aluno foi mantido. Confira a conexão e tente de novo.");
                                        return;
                                      }
                                      setStudents((prev) => prev.filter((item) => item.id !== stu.id));
                                      if (selectedStudentId === stu.id) {
                                        const nextStu = students.find((item) => item.id !== stu.id);
                                        if (nextStu) setSelectedStudentId(nextStu.id);
                                      }
                                      setSaveToast(`Aluno ${stu.name} excluído.`);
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
                              {doneInLvl}/{lvlLessons.length}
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
                                        if (typeof nextGrades[lesson.id] !== "number") {
                                          setSaveToast("⚠️ Digite a nota (0–100) antes de marcar como avaliado.");
                                          setTimeout(() => setSaveToast(null), 5000);
                                          return stu;
                                        }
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
                                            disabled={isTeacherRecording}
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
                                          disabled={isTeacherActivityRecording}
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
                            const fallbackActive = LESSONS.find((l) => nextSet.has(l.id));
                            const updated = {
                              ...stu,
                              unlockedLessons: Array.from(nextSet),
                              activeLessonId: nextSet.has(stu.activeLessonId)
                                ? stu.activeLessonId
                                : fallbackActive ? fallbackActive.id : stu.activeLessonId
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
                                const fallbackActive = LESSONS.find((l) => currentList.has(l.id));
                                const updated = {
                                  ...stu,
                                  unlockedLessons: Array.from(currentList),
                                  activeLessonId:
                                    wasUnlocked && stu.activeLessonId === lesson.id && fallbackActive
                                      ? fallbackActive.id
                                      : stu.activeLessonId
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
                                const unlockedSet = getStudentUnlockedSet(stu);
                                if (hwSet.has(lesson.id)) {
                                  hwSet.delete(lesson.id);
                                } else {
                                  hwSet.add(lesson.id);
                                  // Homework implies access: assigning also
                                  // unlocks, so the student never hits a
                                  // locked homework lesson.
                                  unlockedSet.add(lesson.id);
                                }
                                const updated = {
                                  ...stu,
                                  homeworkLessons: Array.from(hwSet),
                                  unlockedLessons: Array.from(unlockedSet)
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
                  .filter((sub) => String(sub.promptTitle || "").startsWith("My 20 Questions") && (!sub.teacherFeedback || sub.awaitingTeacherReply))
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
                                disabled={isTeacherRecording}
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
                      const hwUnlocked = isLessonUnlocked(hwLesson);
                      return (
                        <button
                          key={hwId}
                          aria-disabled={!hwUnlocked}
                          onClick={() => openLessonGuarded(hwLesson, "speaking")}
                          className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between ${
                            hwUnlocked
                              ? "bg-white hover:bg-[#FFC72C]/20 border-amber-200 text-[#0E234B]"
                              : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                          }`}
                        >
                          <span className="truncate">
                            {hwLesson.level} L{hwLesson.number}: {hwLesson.title}
                            {!hwUnlocked && " (locked)"}
                          </span>
                          {hwUnlocked
                            ? <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                            : <Lock className="w-3.5 h-3.5 shrink-0" />}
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
                        const unlockedSet = getStudentUnlockedSet(activeStudent);
                        const firstOpen = LESSONS.find(
                          (l) => l.level === lvl && unlockedSet.has(l.id));
                        if (firstOpen) {
                          setCurrentLessonId(firstOpen.id);
                          setActiveTab("warmup");
                        } else {
                          setSaveToast(`🔒 Level ${lvl} is locked for now — Teacher Bruno will unlock it for you.`);
                        }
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
              {authSession === "student" && !isLessonUnlocked(currentLesson) ? (
                <div className="bg-white rounded-3xl border-2 border-[#0E234B] p-8 text-center space-y-3">
                  <Lock className="w-10 h-10 mx-auto text-[#0E234B]" />
                  <h2 className="text-lg font-black text-[#0E234B]">This lesson is locked 🔒</h2>
                  <p className="text-sm text-slate-600">
                    Teacher Bruno unlocks your lessons one by one. Pick an unlocked
                    lesson on the left — your next one is coming soon!
                  </p>
                </div>
              ) : (
              <>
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
                    key={`${currentLesson.id}-${selectedVoice}`}
                    script={currentLesson.listeningScript}
                    loadAudio={() => fetchGeminiTtsUrl(currentLesson.listeningScript, selectedVoice)}
                  />

                  <div className="space-y-4">
                    {currentLesson.listeningQuestions.map((lq, qIdx) => {
                      const key = `${currentLesson.id}-q${qIdx}`;
                      const chosen = quizSelections[key];
                      const isCorrect = chosen === lq.answer;
                      const quizXpEarned = (activeStudent.activityLog || []).some(
                        (a) => a.type === "quiz" && a.lessonId === currentLesson.id &&
                          a.title === `Listening Question #${qIdx + 1}`);
                      return (
                        <div key={qIdx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                          <p className="font-bold text-sm text-slate-800">
                            {qIdx + 1}. {lq.q}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {shuffledOptions(lq.options, `${currentLesson.id}-q${qIdx}`).map((opt) => (
                              <button
                                key={opt}
                                onClick={() => {
                                  if (chosen === lq.answer || quizXpEarned) {
                                    setQuizSelections((prev) => ({ ...prev, [key]: lq.answer }));
                                    return;
                                  }
                                  setQuizSelections((prev) => ({ ...prev, [key]: opt }));
                                  if (opt === lq.answer && chosen !== lq.answer && !quizXpEarned) {
                                    awardStudentXp(15, "Listening Comprehension Correct!", {
                                      type: "quiz",
                                      lessonId: currentLesson.id,
                                      title: `Listening Question #${qIdx + 1}`,
                                      detail: `Answered "${opt}" correctly for "${lq.q}"`
                                    });
                                  } else if (opt !== lq.answer && chosen !== opt &&
                                      !(activeStudent.activityLog || []).some(
                                        (a) => a.type === "quiz-attempt" &&
                                          a.lessonId === currentLesson.id &&
                                          a.title === `Listening Question #${qIdx + 1}` &&
                                          a.detail === `Chose "${opt}" (wrong) for "${lq.q}"`)) {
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
                                ? quizXpEarned ? " Spot on! (XP already earned for this question)" : " Spot on! +15 XP"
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
                      promptQuestion={`Summarize the "${currentLesson.title}" listening in your own words, or read the passage aloud with natural rhythm!`}
                      lessonId={currentLesson.id}
                      level={currentLesson.level}
                      onSaveSubmission={handleSaveStudentSubmission}
                      onPlayVoice={playNaturalVoice}
                        existingSubmissions={(activeStudent.submissions || []).filter((s) => s.lessonId === currentLesson.id)}
                      evaluationMode="retell"
                      graderReference={currentLesson.listeningScript}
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
                      maxLength={2000}
                      value={practiceInput}
                      onChange={(e) => {
                        setPracticeInput(e.target.value);
                        setPracticeCompleted(false);
                        setPracticeAiFeedback(null);
                      }}
                      placeholder="Write your answer here in your own words..."
                      className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E234B]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={isCheckingDraft || !practiceInput.trim()}
                        onClick={async () => {
                          if (!practiceInput.trim()) return;
                          const draftGen = draftGenerationRef.current;
                          setIsCheckingDraft(true);
                          const res = await evaluateWrittenDraftWithGemini(
                            practiceInput,
                            currentLesson.speakingPrompt,
                            currentLesson.level,
                            lessonContextForGrader(currentLesson)
                          );
                          setIsCheckingDraft(false);
                          // Lesson switched mid-check: XP/log still belong
                          // to the original lesson, but the feedback must
                          // not paint on the new lesson's screen.
                          if (draftGen === draftGenerationRef.current)
                            setPracticeAiFeedback(res);
                          if (!res.error && clampScore(res.score) !== null) {
                            const draftXpEarned = practiceCompleted ||
                              (activeStudent.activityLog || []).some(
                                (a) => a.type === "draft" && a.lessonId === currentLesson.id &&
                                  Number(a.xp) > 0);
                            if (draftGen === draftGenerationRef.current)
                              setPracticeCompleted(true);
                            const draftMeta = {
                              type: "draft",
                              lessonId: currentLesson.id,
                              title: `Written Draft (${res.score}/100)`,
                              detail: `Student wrote: "${practiceInput.trim()}"`
                            };
                            // Anti-farm: +20 XP only on the first draft of
                            // this lesson; rewrites still get AI feedback
                            // and are logged for Bruno, with no XP.
                            if (!draftXpEarned) awardStudentXp(20, "AI Draft Review Completed!", draftMeta);
                            else logStudentActivity(draftMeta);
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
                            <Sparkles className="w-3.5 h-3.5" /> Check Draft with AI{(activeStudent.activityLog || []).some((a) => a.type === "draft" && a.lessonId === currentLesson.id && Number(a.xp) > 0) ? "" : " (+20 XP)"}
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
                            {practiceAiFeedback.error ? "⚠️ AI coach unavailable — tap Check Draft again" : `✨ AI Writing & Fluency Score: ${practiceAiFeedback.score}/100`}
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
                        {!practiceAiFeedback.error && (
                        <p className="text-xs font-bold text-[#0E234B] bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                          Native Upgrade: "{practiceAiFeedback.upgradedVersion}"
                        </p>
                        )}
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
                            disabled={isRoleplayRecording || isRoleplayThinking}
                            onClick={() => {
                              if (isRoleplayRecording || isRoleplayThinking) return;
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
                          // Answer stays hidden until a GRADED attempt is
                          // submitted from memory (all review kinds, not
                          // only chunks); Bruno's feedback stays visible.
                          const revealed = reviewRevealedIds.includes(`${item.id}-${item.reps || 0}`);
                          const prevReviewSubs = (activeStudent.submissions || []).filter(
                            (sub) => sub.reviewItemId === item.id);
                          const prevTeacherFeedback = prevReviewSubs.find(
                            (sub) => sub.teacherFeedback)?.teacherFeedback;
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
                                    {revealed ? (
                                      <>
                                        <p className="text-sm font-black text-[#0E234B]">Natural English: "{item.corrected}"</p>
                                        {item.tip && <p className="text-xs text-slate-600">{item.tip}</p>}
                                      </>
                                    ) : (
                                      <p className="text-sm font-black text-[#0E234B]">🧠 From memory: say it the natural way — the answer appears after you submit.</p>
                                    )}
                                  </>
                                )}
                                {prevTeacherFeedback && (
                                  <div className="bg-[#0E234B] text-white p-3 rounded-xl space-y-1.5">
                                    <p className="text-[11px] font-extrabold text-[#FFC72C]">
                                      🎧 Teacher Bruno replied ({prevTeacherFeedback.sentAt})
                                    </p>
                                    <p className="text-xs text-blue-100">{prevTeacherFeedback.note}</p>
                                    {prevTeacherFeedback.audioDataUrl && (
                                      <StudentAudioPlayer audioDataUrl={prevTeacherFeedback.audioDataUrl} className="h-8 w-full max-w-md" />
                                    )}
                                  </div>
                                )}
                                <div className="flex flex-wrap gap-2 pt-1">
                                  {revealed && (
                                  <button type="button" onClick={() => playNaturalVoice(ex.speakText, `rev-${item.id}`)}
                                    className="px-3.5 py-2 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold inline-flex items-center gap-1.5">
                                    <Volume2 className="w-3.5 h-3.5" /> Listen
                                  </button>
                                  )}
                                  <button type="button" aria-expanded={expanded}
                                    onClick={() => setReviewExpandedId(expanded ? null : item.id)}
                                    className="px-3.5 py-2 rounded-xl bg-[#FFC72C] text-[#0E234B] text-xs font-black">
                                    {expanded ? "Close" : ex.kind === "chunk" ? "🧠 Say it from memory" : ex.kind === "shadow" ? "🎵 Shadow it" : "🗣️ Use it in my life"}
                                  </button>
                                </div>
                              </div>
                              {expanded && (
                                <div className="px-4 pb-4 space-y-2">
                                  {!revealed ? (
                                    <p className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3">
                                      {ex.kind === "chunk"
                                        ? <>🧠 From memory, no script: say an expression meaning “{item.cue || item.lessonTitle}” in your own true sentence (1–2 sentences). Record and submit first — the expression and Listen button appear after your graded attempt.</>
                                        : <>🧠 From memory, no script: fix your sentence above and say the natural version out loud (1–2 sentences). Record and submit first — the answer and Listen button appear after your graded attempt.</>}
                                    </p>
                                  ) : (
                                    <p className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3">{ex.prompt}</p>
                                  )}
                                  <SpeakingRecorderCard
                                    promptTitle={`Review • ${item.pattern}`}
                                    promptQuestion={ex.kind === "shadow" ? item.corrected : ex.prompt}
                                    lessonId={item.lessonId || currentLesson.id}
                                    level={activeStudent.level || currentLesson.level}
                                    onSaveSubmission={handleSaveStudentSubmission}
                                    onPlayVoice={playNaturalVoice}
                                    existingSubmissions={revealed ? prevReviewSubs : []}
                                    hideGuidance
                                    hidePrompt
                                    evaluationMode={ex.kind === "shadow" ? "shadow" : "review"}
                                    xpReward={15}
                                    submissionKind="review"
                                    reviewItemId={item.id}
                                    onGraded={(entry) => {
                                      // Reveal ONLY after a graded submit:
                                      // revealing on stop-recording let the
                                      // student record 1s of silence, read
                                      // the answer, then re-record it.
                                      setReviewRevealedIds((prev) => { const k = `${item.id}-${item.reps || 0}`; return prev.includes(k) ? prev : [...prev, k]; });
                                      handleReviewGraded(item)(entry);
                                    }}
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
                                  {item.kind === "chunk" ? `🧠 Expression: “${item.cue || item.lessonTitle}”` : `🧠 Correction: ${item.original ? `“${item.original}”` : item.pattern}`} <span className="text-slate-400">• {item.pattern}</span>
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
                              onClick={() => {
                                  if (answeredCount > 0 && !window.confirm(
                                    `Você já respondeu ${answeredCount} pergunta(s). Criar perguntas novas apaga a lista atual (suas gravações ficam guardadas). Continuar?`)) return;
                                  ensurePersonalQuestions(currentLesson, true);
                                }}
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
              </>
              )}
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
                    maxLength={600}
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
            className="tb-cert-overlay fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          >
            <div className="tb-cert-card bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-7 shadow-2xl border-4 border-[#0E234B] relative space-y-4">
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
              <div id="tb-certificate-sheet" className="border-4 border-double border-[#0E234B] rounded-2xl p-5 sm:p-7 bg-gradient-to-b from-slate-50 via-white to-amber-50/30 space-y-5 text-center">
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
                onClick={() => { setNewGeminiKeyDraft(""); setShowChangePassModal(false); }}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const cleanKey = newGeminiKeyDraft.trim();
                  if (!cleanKey) {
                    setSaveToast("⚠️ Cole a chave antes de salvar — salvar vazio apagaria a chave atual.");
                    setTimeout(() => setSaveToast(null), 5000);
                    return;
                  }
                  saveAdminSettingsToCloud(cleanKey);
                  setNewGeminiKeyDraft("");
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
