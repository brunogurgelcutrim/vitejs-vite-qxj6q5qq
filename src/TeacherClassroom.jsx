import React, { useEffect, useMemo, useRef, useState } from "react";
import ListeningPlayer from "./ListeningPlayer.jsx";

// ============================================================================
// TEACHER CLASSROOM — Área do Professor: ESPELHO DA TELA DO ALUNO
// Bruno's correction (16/12/2026): the written script did not help. He needs
// to SEE exactly what the student sees, part by part (1–6), to correct what
// the student does wrong while teaching in person. So the mirror below
// renders the student's own lesson screen — same headings, texts, audios,
// questions and options — and the backstage (right answer, what the student
// answered/recorded, where they went wrong) sits beside each part.
// Controls are discreet; the written script is collapsed/secondary.
// Lock control (Bruno): NO "unlock next" button. Each lesson in the list
// has its own "Desbloquear aula / Bloquear aula" toggle for that student.
// Only rendered inside the teacher dashboard (Firebase isBruno login).
// ============================================================================

const TABS = [
  { id: "warmup", label: "1. Warm-up & Vocab" },
  { id: "expressions", label: "2. Expressions & Mini Practice" },
  { id: "listening", label: "3. Listening Task" },
  { id: "practice", label: "4. Interactive Practice" },
  { id: "speaking", label: "5. Speaking Studio & AI Grader" },
  { id: "personal", label: "6. Final Test: My 20 Questions 🎓" }
];

// Same deterministic shuffle the student screen uses (App.jsx
// shuffledOptions, same seed): the mirror must show options in the
// EXACT order the student sees, not the blueprint order.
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

const fmtDate = (v) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString("pt-BR");
};

// What the student actually did: submissions + activity log for this lesson.
const lessonSubs = (student, lessonId) =>
  (student.submissions || []).filter((s) => s.lessonId === lessonId);
// Exact exercise match first (title+question): Part 4 Guided Answer and
// Part 5 Recorder share the same speakingPrompt, so a loose OR match
// showed the wrong part's recording in the mirror.
const subFor = (subs, promptQuestion, promptTitle) =>
  subs.find((s) => promptTitle && promptQuestion &&
    s.promptTitle === promptTitle && s.promptQuestion === promptQuestion) ||
  // Title-only fallback only when the stored answer has no question of
  // its own — regenerated Final Test questions reuse titles #1..#20 and
  // the old answer must not pose as the answer to the new question.
  subs.find((s) => promptTitle && s.promptTitle === promptTitle &&
    (!promptQuestion || !s.promptQuestion)) ||
  subs.find((s) => promptQuestion && s.promptQuestion === promptQuestion &&
    (!promptTitle || !s.promptTitle));

function StudentAnswer({ sub, emptyText, reply }) {
  if (!sub) return <p className="text-xs font-bold text-slate-400">{emptyText || "⏳ Aluno ainda não respondeu isto — assim que ele responder, aparece aqui sozinho, sem recarregar."}</p>;
  const ev = sub.aiEvaluation || {};
  const fb = sub.teacherFeedback;
  const recording = reply && reply.isRecording && reply.replyingSubId === sub.id;
  return (
    <div className="space-y-2" id={`teacher-reply-${sub.id}`}>
      <p className="text-[11px] font-extrabold text-[#0E234B]">
        🎙️ {sub.promptTitle || "Gravação do aluno"} · {sub.submittedAt || fmtDate(sub.submittedAtIso)}
        {ev.score != null && <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">AI {ev.score}/100</span>}
        {fb && !sub.awaitingTeacherReply
          ? <span className="ml-2 text-emerald-700">✓ você já respondeu</span>
          : <span className="ml-2 text-amber-700">⏳ {sub.awaitingTeacherReply ? "nova tentativa esperando sua resposta (feedback anterior preservado)" : "esperando sua resposta"}</span>}
      </p>
      {(sub.audioDataUrl || sub.audioUrl) && (
        <audio controls preload="none" src={sub.audioDataUrl || sub.audioUrl} className="h-9 w-full max-w-md" />
      )}
      {ev.transcript && <p className="text-xs text-slate-700"><b>Ele disse:</b> “{ev.transcript}”</p>}
      {ev.correctedSentence && ev.correctedSentence !== ev.transcript && (
        <p className="text-xs font-semibold text-rose-700">✏️ Correção: “{ev.correctedSentence}”</p>
      )}
      {ev.feedback && <p className="text-xs text-slate-500">{ev.feedback}</p>}
      {fb && (
        <div className="bg-[#0E234B] text-white p-3 rounded-xl space-y-1.5">
          <p className="text-[11px] font-extrabold text-[#FFC72C]">🎧 Sua resposta enviada ({fb.sentAt})</p>
          {fb.note && <p className="text-xs text-blue-100">{fb.note}</p>}
          {fb.audioDataUrl && <audio controls preload="none" src={fb.audioDataUrl} className="h-8 w-full max-w-md" />}
        </div>
      )}
      {reply && (
        <div className="pt-2 border-t border-amber-200 space-y-2">
          <p className="text-[11px] font-black text-[#0E234B]">👨‍🏫 Responder ao aluno aqui mesmo:</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={reply.isRecording} onClick={() => {
                const tipRaw = (reply.replyingSubId === sub.id ? reply.noteText : "").trim();
                const tip = tipRaw.startsWith("✍️ Escreva a dica") ? "" : tipRaw;
                reply.onQuickVerdict(sub.id, tip ? `👏 Mandou bem! Great job! ${tip}` : "👏 Mandou bem! Great job!");
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700">👏 Mandou bem</button>
            <button type="button" disabled={reply.isRecording} onClick={() => {
                const tipRaw = (reply.replyingSubId === sub.id ? reply.noteText : "").trim();
                const tip = tipRaw.startsWith("✍️ Escreva a dica") ? "" : tipRaw;
                reply.onQuickVerdict(sub.id, tip ? `💪 Quase lá! ${tip}` : "💪 Quase lá! Ouve a correção e tenta de novo.");
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-extrabold hover:bg-amber-600">💪 Quase lá</button>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input type="text" id={`mirror-tip-${sub.id}`} disabled={reply.isRecording}
              value={reply.replyingSubId === sub.id ? reply.noteText : ""}
              onChange={(e) => { if (reply.isRecording) return; if (reply.replyingSubId !== sub.id) reply.setNoteText(""); reply.setReplyingSubId(sub.id); reply.setNoteText(e.target.value); }}
              placeholder="Escreva uma dica (opcional) e grave o áudio..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white" />
            {recording ? (
              <button type="button" onClick={reply.onStopReply}
                className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold animate-pulse">⏹️ Parar e enviar áudio</button>
            ) : (
              <button type="button" onClick={() => reply.onStartReply(sub.id)}
                className="px-3.5 py-2 rounded-xl bg-[#0E234B] hover:bg-[#14336B] text-[#FFC72C] text-xs font-extrabold">
                🎙️ {fb ? "Regravar áudio" : "Gravar áudio de feedback"}</button>
            )}
            <button type="button" disabled={reply.isRecording}
              onClick={() => { const t=(reply.replyingSubId===sub.id?reply.noteText:"").trim();
                if(t && !t.startsWith("✍️ Escreva a dica")) reply.onQuickVerdict(sub.id, t);
                // Never put the hint text INTO the input value: typing after
                // it kept the prefix and the tip was silently filtered out.
                else { reply.setReplyingSubId(sub.id); reply.setNoteText("");
                  document.getElementById(`mirror-tip-${sub.id}`)?.focus(); } }}
              className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold">Enviar só texto</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Backstage strip: only the teacher sees this; it never hides the mirror.
function Backstage({ title, children }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-[#FFC72C] bg-amber-50/70 p-4 space-y-2">
      <p className="text-[11px] font-black uppercase tracking-wide text-amber-800">🎬 Bastidores — só você vê{title ? ` · ${title}` : ""}</p>
      {children}
    </div>
  );
}

export default function TeacherClassroom({
  students, activeStudent, onSelectStudent, lessons, onUpdateStudent,
  onPlayVoice, loadingAudioState, playingTextId, isAudioReady, loadListeningAudio,
  teacherReply
}) {
  const [lessonId, setLessonId] = useState(activeStudent?.activeLessonId || lessons[0]?.id);
  const [levelFilter, setLevelFilter] = useState("A1");
  const [part, setPart] = useState("warmup");
  const [studioMode, setStudioMode] = useState("recorder");
  const [followStudent, setFollowStudent] = useState(true);
  const [note, setNote] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [timerOn, setTimerOn] = useState(false);
  const [flash, setFlash] = useState(null);
  const timerRef = useRef(null);

  const student = activeStudent;
  const lesson = useMemo(() => lessons.find((l) => l.id === lessonId) || lessons[0], [lessons, lessonId]);

  useEffect(() => {
    if (student?.activeLessonId) {
      setLessonId(student.activeLessonId);
      const lvl = lessons.find((l) => l.id === student.activeLessonId)?.level;
      if (lvl) setLevelFilter(lvl);
    }
    setPart("warmup");
  }, [student?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // LIVE FOLLOW: mirror follows the student's screen (lesson + part 1-6)
  // as they move, in seconds, no reload. Bruno can pause to browse freely.
  const presence = student?.livePresence;
  const [nowTick, setNowTick] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);
  const presenceAgeMs = presence?.at ? nowTick - new Date(presence.at).getTime() : Infinity;
  const presenceLive = presenceAgeMs >= -5000 && presenceAgeMs < 30000;
  const STUDIO_LABELS = { recorder: "Recorder", roleplay: "Role-Play", speed: "Speed Challenge", shadowing: "Shadowing Lab", fixit: "Daily Review" };
  const presenceWhere = presence?.part
    ? `parte ${TABS.find((t) => t.id === presence.part)?.label || presence.part}` +
      (presence.part === "speaking" && presence.studioMode
        ? ` · ${STUDIO_LABELS[presence.studioMode] || presence.studioMode}` : "")
    : "";
  useEffect(() => {
    if (!followStudent || !presence?.lessonId || !presenceLive) return;
    if (lessons.some((l) => l.id === presence.lessonId)) {
      setLessonId(presence.lessonId);
      const lvl = lessons.find((l) => l.id === presence.lessonId)?.level;
      if (lvl) setLevelFilter(lvl);
    }
    if (TABS.some((t) => t.id === presence.part)) setPart(presence.part);
    // Part 5 sub-mode too: student Recorder->Role-Play/Speed/Shadowing/
    // Daily Review must move the mirror (their "fixit" is our "review").
    if (presence.part === "speaking" && presence.studioMode) {
      const mode = presence.studioMode === "fixit" ? "review" : presence.studioMode;
      if (["recorder", "roleplay", "speed", "shadowing", "review"].includes(mode))
        setStudioMode(mode);
    }
  }, [followStudent, presenceLive, presence?.lessonId, presence?.part, presence?.studioMode]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!timerOn) return undefined;
    timerRef.current = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timerRef.current);
  }, [timerOn]);

  if (!student || !lesson) return null;

  const unlocked = new Set(student.unlockedLessons || ["a1-l1"]);
  const completed = new Set(student.completedLessons || []);
  const subs = lessonSubs(student, lesson.id);
  const waiting = [
    ...(student.submissions || []).filter((s) => !s.teacherFeedback || s.awaitingTeacherReply),
    ...(student.activityLog || []).filter((a) => a.awaitingTeacherReply)
  ];
  const mistakes = (student.mistakeBank || []).filter((m) => !m.mastered);
  const acts = (student.activityLog || []).filter((a) => a.lessonId === lesson.id);
  const finalQs = ((student.personalQuestions || {})[lesson.id] || {}).questions || [];
  const finalAnswered = finalQs.filter((q, i) =>
    subFor(subs, q, `My 20 Questions • ${lesson.title} #${i + 1}`)).length;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const say = (msg) => { setFlash(msg); setTimeout(() => setFlash(null), 3500); };
  const update = (patch, msg) => { onUpdateStudent({ ...student, ...patch }); if (msg) say(msg); };

  // Per-lesson lock toggle (Bruno): unlock OR lock THAT specific lesson.
  const toggleLessonLock = (l) => {
    const set = new Set(unlocked);
    if (set.has(l.id)) {
      set.delete(l.id);
      // Nearest unlocked lesson, not always A1-L1.
      const idx = lessons.findIndex((x) => x.id === l.id);
      const fallbackActive = lessons
        .filter((x) => set.has(x.id))
        .sort((a, b) => Math.abs(lessons.indexOf(a) - idx) - Math.abs(lessons.indexOf(b) - idx))[0];
      update({ unlockedLessons: Array.from(set),
          ...(student.activeLessonId === l.id && fallbackActive
            ? { activeLessonId: fallbackActive.id } : {}) },
        `🔒 Aula bloqueada para ${student.name}: ${l.level} Lesson ${l.number} — ${l.title}`);
    } else {
      set.add(l.id);
      update({ unlockedLessons: Array.from(set) },
        `🔓 Aula desbloqueada para ${student.name}: ${l.level} Lesson ${l.number} — ${l.title}`);
    }
  };
  const markComplete = () => {
    const set = new Set(completed); set.add(lesson.id);
    update({ completedLessons: Array.from(set) }, `✅ "${lesson.title}" marcada como concluída`);
  };
  const bonusXp = (n) => {
    // Bonus counts in the weekly league too (same Mon-Sun Fortaleza week),
    // without faking a practice day/streak for the student.
    const wk = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Fortaleza", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    const noon = new Date(`${wk}T12:00:00Z`); noon.setUTCDate(noon.getUTCDate() - ((noon.getUTCDay() + 6) % 7));
    const weekKey = noon.toISOString().slice(0, 10);
    update({ xp: (student.xp || 0) + n, weekKey,
      weeklyXp: (student.weekKey === weekKey ? Number(student.weeklyXp) || 0 : 0) + n },
      `⭐ +${n} XP para ${student.name}`);
  };
  const saveNote = () => {
    if (!note.trim()) return;
    const entry = { id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, lessonId: lesson.id, lessonTitle: lesson.title, text: note.trim(), createdAt: new Date().toISOString() };
    update({ teacherNotes: [entry, ...(student.teacherNotes || [])].slice(0, 100) }, "📝 Anotação salva no perfil do aluno");
    setNote("");
  };

  const reply = teacherReply ? {
    ...teacherReply,
    onStartReply: (subId) => teacherReply.onStartReply(subId, student.id),
    onQuickVerdict: (subId, note) => teacherReply.onQuickVerdict(subId, student.id, note)
  } : null;
  // Bruno (16/12): no Answer/Practice buttons in the mirror — he replies
  // in the yellow backstage box ("Responder ao aluno aqui mesmo").

  const listenBtn = (text, id, label = "Listen (AI)") => (
    <button type="button" onClick={() => onPlayVoice && onPlayVoice(text, id)}
      disabled={loadingAudioState?.id === id}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold disabled:opacity-80 shrink-0">
      ▶ <span>{loadingAudioState?.id === id ? `Loading ${loadingAudioState.percent}%`
        : playingTextId === id ? "Speaking..."
        : isAudioReady && isAudioReady(text) ? `${label} ⚡` : label}</span>
    </button>
  );

  const card = "bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3";
  const btn = "px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all";

  return (
    <div className="space-y-5">
      {flash && <div className="bg-[#0E234B] text-[#FFC72C] font-extrabold text-sm rounded-2xl px-4 py-3">{flash}</div>}

      {/* Compact header: student picker + snapshot + discreet controls */}
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-black text-base text-[#0E234B]">🎓 Área do Professor — tela do aluno ao vivo</h3>
          <div className="flex items-center gap-2">
            <span className={`font-black text-xl ${secondsLeft < 300 ? "text-red-600" : "text-[#0E234B]"}`}>⏱️ {mm}:{ss}</span>
            <button className={`${btn} bg-[#0E234B] text-[#FFC72C]`} onClick={() => setTimerOn((v) => !v)}>{timerOn ? "Pausar" : "Começar"}</button>
            <button className={`${btn} bg-slate-100 text-slate-700`} onClick={() => { setSecondsLeft(60 * 60); setTimerOn(false); }}>Reset</button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {students.map((s) => (
            <button key={s.id} onClick={() => onSelectStudent(s.id)}
              className={`${btn} ${s.id === student.id ? "bg-[#0E234B] text-[#FFC72C]" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
              {s.name}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          <b>{student.xp || 0} XP</b> · {completed.size}/{lessons.length} concluídas · {unlocked.size} desbloqueadas ·
          {" "}{waiting.length} gravações esperando você · parou em <b>{lessons.find((l) => l.id === student.activeLessonId)?.title || "—"}</b> ·
          streak {student.streak || 0} dias
        </p>
        {mistakes.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 space-y-1">
            <p className="text-xs font-black text-amber-800">⚠️ Erros frequentes pra cobrar hoje</p>
            {mistakes.slice(0, 4).map((m) => (
              <p key={m.id} className="text-xs text-amber-900">“{m.original}” → <b>“{m.corrected}”</b></p>
            ))}
          </div>
        )}
      </div>

      {/* Lesson list: pick the lesson + lock/unlock THAT lesson for this student */}
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-black text-base text-[#0E234B]">📚 Aula — escolha e desbloqueie/bloqueie</h3>
          <div className="flex gap-1.5">
            {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
              <button key={lvl} onClick={() => setLevelFilter(lvl)}
                className={`${btn} ${levelFilter === lvl ? "bg-[#0E234B] text-[#FFC72C]" : "bg-slate-100 text-slate-600"}`}>{lvl}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
          {lessons.filter((l) => l.level === levelFilter).map((l) => {
            const isUnlocked = unlocked.has(l.id);
            return (
              <div key={l.id}
                className={`p-3 rounded-2xl border ${l.id === lesson.id ? "bg-[#0E234B] text-white border-[#0E234B]" : "bg-slate-50 border-slate-200"}`}>
                <button onClick={() => { setLessonId(l.id); setPart("warmup"); }} className="w-full text-left">
                  <span className="text-[11px] font-extrabold opacity-70">
                    {l.level} · Lesson {l.number}{completed.has(l.id) ? " · ✓ concluída" : isUnlocked ? " · 🔓 desbloqueada" : " · 🔒 bloqueada"}
                  </span>
                  <span className="block font-bold text-sm truncate">{l.title}</span>
                </button>
                <button onClick={() => toggleLessonLock(l)}
                  className={`mt-2 w-full px-3 py-1.5 rounded-xl text-[11px] font-extrabold ${isUnlocked
                    ? "bg-rose-100 text-rose-700 hover:bg-rose-200"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"}`}>
                  {isUnlocked ? "🔒 Bloquear aula" : "🔓 Desbloquear aula"}
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={`${btn} bg-[#FFC72C] text-[#0E234B]`} onClick={markComplete}>✅ Marcar esta como concluída</button>
          <button className={`${btn} bg-slate-100 text-slate-700`} onClick={() => bonusXp(10)}>⭐ +10 XP</button>
          <button className={`${btn} bg-slate-100 text-slate-700`} onClick={() => bonusXp(25)}>⭐ +25 XP</button>
        </div>
      </div>

      {/* ================= STUDENT SCREEN MIRROR ================= */}
      <div className="rounded-[2rem] border-4 border-[#0E234B] bg-slate-100 p-3 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-black uppercase tracking-widest text-[#0E234B]">
            📱 Tela do aluno — {student.name} está vendo isto
            {presence?.part && (presenceLive
              ? <span className="normal-case tracking-normal text-emerald-700"> · 🟢 ao vivo na {presenceWhere}</span>
              : <span className="normal-case tracking-normal text-slate-500"> · última vez na {presenceWhere}{presence.at ? ` · ${new Date(presence.at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` : ""}</span>)}
          </span>
          <button type="button" onClick={() => setFollowStudent((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold ${followStudent ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"}`}>
            {followStudent ? "🟢 Seguindo o aluno" : "⏸️ Seguir o aluno"}
          </button>
        </div>
        {!unlocked.has(lesson.id) && (
          <p className="text-center text-xs font-bold text-rose-600">🔒 Esta aula está bloqueada para ele — desbloqueie na lista acima para ele abrir.</p>
        )}

        {/* Lesson header — identical to the student's */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs">
          <span className="px-2.5 py-0.5 rounded-full bg-[#FFC72C] text-[#0E234B] text-xs font-black">
            Level {lesson.level} • Lesson {lesson.number}
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-[#0E234B] mt-1">{lesson.title}</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-3">{lesson.objective}</p>
          <div className="mt-5 pt-4 border-t border-slate-100 flex overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap gap-2">
            {TABS.map((tab) => (
              <button key={tab.id} onClick={() => setPart(tab.id)}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all ${
                  part === tab.id ? "bg-[#0E234B] text-[#FFC72C] shadow-xs" : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"}`}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* PART 1 — Warm-up & Vocab (student view) */}
        {part === "warmup" && (
          <div className="space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
              <h3 className="font-black text-base sm:text-lg text-[#0E234B]">💬 Warm-Up Conversation Questions</h3>
              <p className="text-xs text-slate-500">Listen to each question in a natural Gemini AI voice, then record your spoken answer below for instant AI feedback!</p>
              <div className="space-y-3">
                {(lesson.warmupQuestions || []).map((q, idx) => (
                  <div key={idx} className="p-4 rounded-2xl border bg-slate-50 border-slate-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-sm font-bold text-slate-800">{q}</p>
                      <div className="flex items-center gap-2 shrink-0">
                        {listenBtn(q, `wu-${idx}`)}
                      </div>
                    </div>
                    <Backstage title={`pergunta ${idx + 1}`}>
                      <StudentAnswer reply={reply} sub={subFor(subs, q, `Warm-Up Question #${idx + 1}`)} />
                    </Backstage>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
              <h3 className="font-black text-base sm:text-lg text-[#0E234B]">📖 Key Vocabulary & Pronunciation</h3>
              <div className="grid grid-cols-1 gap-3">
                {(lesson.vocabulary || []).map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-black text-base text-[#0E234B]">{item.word}</span>
                        <span className="ml-2 text-xs font-mono text-slate-500">{item.phonetics}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {listenBtn(`${item.word}. ${item.example}`, `voc-${idx}`)}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600">{item.meaning}</p>
                    <p className="text-xs font-semibold text-slate-800 bg-white px-3 py-2 rounded-xl border border-slate-200">Example: "{item.example}"</p>
                    {subFor(subs, null, `Vocabulary Pronunciation: ${item.word}`) && (
                      <Backstage title={item.word}>
                        <StudentAnswer reply={reply} sub={subFor(subs, null, `Vocabulary Pronunciation: ${item.word}`)} />
                      </Backstage>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PART 2 — Expressions (student view) */}
        {part === "expressions" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            <h3 className="font-black text-base sm:text-lg text-[#0E234B]">✨ Natural Native Expressions</h3>
            <div className="space-y-3">
              {(lesson.expressions || []).map((exp, idx) => (
                <div key={idx} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-black text-base text-[#0E234B]">"{exp.phrase}"</span>
                    <div className="flex items-center gap-2">
                      {listenBtn(`${exp.phrase}. ${exp.example}`, `exp-${idx}`)}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600">{exp.meaning}</p>
                  <p className="text-xs font-semibold text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200">In context: "{exp.example}"</p>
                  {subFor(subs, null, `Expression Practice: ${exp.phrase}`) && (
                    <Backstage title="prática do aluno">
                      <StudentAnswer reply={reply} sub={subFor(subs, null, `Expression Practice: ${exp.phrase}`)} />
                    </Backstage>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PART 3 — Listening (student view, same player) */}
        {part === "listening" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            <div>
              <h3 className="font-black text-base sm:text-lg text-[#0E234B]">📻 Active Listening Comprehension</h3>
              <p className="text-xs text-slate-500">Play, pause, go back, tap the sound wave — white lines are the natural pauses. Turn on Shadowing to repeat sentence by sentence, then answer the questions.</p>
            </div>
            {loadListeningAudio && (
              <ListeningPlayer key={lesson.id} script={lesson.listeningScript}
                loadAudio={() => loadListeningAudio(lesson.listeningScript)} />
            )}
            <div className="space-y-4">
              {(lesson.listeningQuestions || []).map((lq, qIdx) => {
                const quizAct = acts.find((a) => a.type === "quiz" && a.title === `Listening Question #${qIdx + 1}`);
                const wrongAct = acts.find((a) => a.type === "quiz-attempt" && a.title === `Listening Question #${qIdx + 1}`);
                return (
                  <div key={qIdx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <p className="font-bold text-sm text-slate-800">{qIdx + 1}. {lq.q}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {shuffledOptions(lq.options, `${lesson.id}-q${qIdx}`).map((opt) => (
                        <div key={opt}
                          className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border text-left ${
                            opt === lq.answer
                              ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                              : "bg-white border-slate-200 text-slate-700"}`}>
                          {opt}
                          {opt === lq.answer && <span className="block text-[10px] font-black text-emerald-600 mt-0.5">✓ resposta certa (só você vê)</span>}
                        </div>
                      ))}
                    </div>
                    <Backstage title={`pergunta ${qIdx + 1}`}>
                      {quizAct
                        ? <p className="text-xs text-slate-700">✅ Ele acertou: {quizAct.detail || lq.answer}</p>
                        : wrongAct
                        ? <p className="text-xs font-bold text-rose-700">❌ Ele tentou e errou agora: {wrongAct.detail} — corrija ao vivo.</p>
                        : <p className="text-xs font-bold text-slate-400">⏳ Ele ainda não respondeu esta no app — assim que responder, aparece aqui sozinho.</p>}
                    </Backstage>
                  </div>
                );
              })}
            </div>
            <details className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-xs">
              <summary className="font-extrabold text-[#0E234B] cursor-pointer">Show Audio Transcript (After Listening)</summary>
              <p className="mt-2 text-slate-700 leading-relaxed">"{lesson.listeningScript}"</p>
            </details>
            <Backstage title="retell do aluno">
              <StudentAnswer reply={reply} sub={subFor(subs, null, "Listening Retell & Pronunciation Echo")}
                emptyText="⏳ Ele ainda não gravou o resumo do listening." />
            </Backstage>
          </div>
        )}

        {/* PART 4 — Interactive Practice (student view) */}
        {part === "practice" && (() => {
          const draftAct = acts.find((a) => a.type === "draft");
          return (
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-black text-base sm:text-lg text-[#0E234B]">4. Interactive Sentence Builder & AI Coach</h3>
                  <p className="text-xs sm:text-sm text-slate-600">Listen to the question in AI voice, draft your answer (optional), and record your spoken response right below!</p>
                </div>
                {listenBtn(lesson.speakingPrompt, "practice-prompt-tts", "Hear Question (AI)")}
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <p className="text-xs font-extrabold text-[#0E234B]">Speaking Challenge: "{lesson.speakingPrompt}"</p>
                <div className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-400 min-h-[96px]">
                  Write 2–4 natural sentences using today's vocabulary and expressions...
                </div>
                <span className="inline-block px-5 py-2.5 rounded-xl bg-[#0E234B] text-[#FFC72C] text-xs font-extrabold">✨ Check Draft with AI (+20 XP)</span>
              </div>
              <Backstage title="o que ele fez nesta parte">
                {draftAct
                  ? <p className="text-xs text-slate-700"><b>{draftAct.title}:</b> {draftAct.detail}</p>
                  : <p className="text-xs font-bold text-slate-400">⏳ Ele ainda não escreveu o rascunho no app.</p>}
                <StudentAnswer reply={reply} sub={subFor(subs, lesson.speakingPrompt, `Lesson ${lesson.number} Guided Answer`)}
                  emptyText="⏳ Ele ainda não gravou a resposta guiada." />
              </Backstage>
            </div>
          );
        })()}

        {/* PART 5 — Speaking Studio (student view) */}
        {part === "speaking" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            <div>
              <h3 className="font-black text-lg sm:text-xl text-[#0E234B]">🎙️ 5. Speaking Studio & AI Grader</h3>
              <p className="text-xs sm:text-sm text-slate-500">Listen to prompts in natural Gemini AI voice, speak into your mic, get instant AI evaluation, and hear Teacher Bruno's personal voice replies!</p>
            </div>
            <div className="flex overflow-x-auto pb-1 sm:flex-wrap gap-2 border-b border-slate-100 pb-4">
              {[
                { id: "recorder", label: "🎙️ Lesson AI Recorder" },
                { id: "roleplay", label: "🎭 Live AI Role-Play" },
                { id: "speed", label: "⚡ 15s Speed Challenge" },
                { id: "shadowing", label: "🎵 Shadowing Lab" },
                { id: "review", label: "🔁 Daily Review" }
              ].map((m) => (
                <button key={m.id} onClick={() => setStudioMode(m.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 ${
                    studioMode === m.id ? "bg-[#0E234B] text-[#FFC72C]" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  {m.label}
                </button>
              ))}
            </div>

            {studioMode === "recorder" && (
              <div className="space-y-4">
                <div className="bg-[#0E234B]/5 border border-[#0E234B]/15 rounded-xl p-3.5 text-xs sm:text-sm text-[#0E234B]">
                  <p className="font-bold">Prompt: "{lesson.speakingPrompt}"</p>
                </div>
                <Backstage title="gravação dele nesta missão">
                  <StudentAnswer reply={reply} sub={subFor(subs, lesson.speakingPrompt, `Lesson ${lesson.number}: ${lesson.title}`)} />
                </Backstage>
              </div>
            )}
            {studioMode === "roleplay" && (
              <div className="space-y-4">
                <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-2">
                  <p className="text-sm font-black text-[#0E234B]">🎭 Lesson {lesson.number} Role-Play — based on this lesson</p>
                  <p className="text-xs text-slate-600"><b>Mission:</b> {lesson.speakingPrompt}</p>
                  <p className="text-xs text-slate-600"><b>Use at least 3 of these expressions:</b></p>
                  <div className="flex flex-wrap gap-1.5">
                    {(lesson.expressions || []).map((e) => (
                      <span key={e.phrase} className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-700">{e.phrase}</span>
                    ))}
                  </div>
                  {(lesson.warmupQuestions || [])[0] && (
                    <p className="text-xs text-slate-700 pt-1">🤖 <i>"Hi! Let's practice "{lesson.title}". {lesson.warmupQuestions[0]}"</i></p>
                  )}
                </div>
                <Backstage title="role-play ao vivo">
                  <p className="text-xs text-slate-600">Cada fala dele no role play aparece aqui sozinha em segundos, sem recarregar. Corrija ao vivo.</p>
                  {acts.filter((a) => a.type === "roleplay").slice(0, 6).map((a) => (
                    <p key={a.id} className="text-xs text-slate-700">🎭 <b>Ele disse:</b> {String(a.detail || "").replace(/^Student said: /, "")}</p>
                  ))}
                  {acts.filter((a) => a.type === "roleplay").length === 0 && (
                    <p className="text-xs font-bold text-slate-400">⏳ Ele ainda não falou no role play desta aula.</p>
                  )}
                </Backstage>
              </div>
            )}
            {studioMode === "speed" && (
              <div className="space-y-3">
                {(lesson.warmupQuestions || []).filter(Boolean).map((q, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <p className="text-sm font-bold text-slate-800">⚡ "Quick! {q}"</p>
                    {subFor(subs, `Quick! ${q}`, null) && (
                      <Backstage title="tentativa dele"><StudentAnswer reply={reply} sub={subFor(subs, `Quick! ${q}`, null)} /></Backstage>
                    )}
                  </div>
                ))}
              </div>
            )}
            {(studioMode === "shadowing" || studioMode === "review") && (
              <Backstage title={studioMode === "shadowing" ? "shadowing" : "daily review"}>
                <p className="text-xs text-slate-600">
                  {studioMode === "shadowing"
                    ? "As frases de shadowing são geradas na tela dele a partir desta lição — ouça ele repetindo e corrija o ritmo ao vivo."
                    : "A fila de revisão do dia aparece na tela dele com os chunks e correções anteriores — acompanhe ele recuperando de memória."}
                </p>
                {(student.submissions || []).filter((s) => s.kind === (studioMode === "shadowing" ? "shadow" : "review")).slice(0, 3).map((s) => (
                  <StudentAnswer key={s.id} reply={reply} sub={s} />
                ))}
              </Backstage>
            )}
          </div>
        )}

        {/* PART 6 — Final Test (student view) */}
        {part === "personal" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-black text-lg sm:text-xl text-[#0E234B]">✨ 6. Final Test: My 20 Questions 🎓</h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  This is the <strong>final test</strong> of this lesson — it counts toward your certificate! 🏆 20 questions about <strong>your life</strong>, using this lesson's English. Answer each one with your voice — the AI grades you instantly and Teacher Bruno replies too!
                </p>
              </div>
              {finalQs.length > 0 && (
                <span className="px-3 py-1.5 rounded-full bg-[#0E234B] text-[#FFC72C] text-xs font-black">{finalAnswered}/20 answered</span>
              )}
            </div>
            {finalQs.length === 0 ? (
              <div className="bg-[#0E234B]/5 border border-[#0E234B]/15 rounded-2xl p-5 text-center space-y-2">
                <p className="font-black text-[#0E234B]">Create My 20 Questions ✨</p>
                <Backstage title="final test">
                  <p className="text-xs text-slate-600">As 20 perguntas dele ainda não foram geradas — nascem quando ele abre esta parte. Todas ancoradas em "{lesson.title}".</p>
                </Backstage>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#0E234B] to-[#FFC72C]" style={{ width: `${(finalAnswered / 20) * 100}%` }} />
                </div>
                {finalQs.map((q, i) => {
                  const sub = subFor(subs, q, `My 20 Questions • ${lesson.title} #${i + 1}`);
                  return (
                    <div key={i} className={`rounded-2xl border p-3 space-y-2 ${sub ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200 bg-white"}`}>
                      <div className="flex items-start gap-3">
                        <span className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${sub ? "bg-emerald-500 text-white" : "bg-[#0E234B] text-[#FFC72C]"}`}>
                          {sub ? "✓" : i + 1}
                        </span>
                        <span className="flex-1 min-w-0 text-sm font-bold text-[#0E234B]">{q}</span>
                        {listenBtn(q, `pq-${lesson.id}-${i}`, "Listen")}
                      </div>
                      {sub && <Backstage title={`resposta ${i + 1}`}><StudentAnswer reply={reply} sub={sub} /></Backstage>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Written script — secondary, collapsed */}
      <details className={card}>
        <summary className="font-black text-sm text-[#0E234B] cursor-pointer">🧭 Roteiro escrito (secundário)</summary>
        <div className="pt-3 space-y-2 text-sm text-slate-700">
          <p><b>Perguntas extras:</b> {(lesson.warmupQuestions || []).join(" · ")}</p>
          <p><b>Cobrar:</b> chunks da lição sem ler, falar sem traduzir, re-gravar corrigindo UMA coisa.</p>
          <p><b>Deixar passar:</b> "th", artigo a/the com sentido claro, erro de lição futura.</p>
        </div>
      </details>

      {/* Notes */}
      <div className={card}>
        <h3 className="font-black text-base text-[#0E234B]">📝 Anotação da aula</h3>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={2000}
          placeholder={`Ex.: ${student.name.split(" ")[0]} confundiu borrow/lend de novo — revisar na próxima aula`}
          className="w-full rounded-2xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC72C]" />
        <button className={`${btn} bg-[#0E234B] text-[#FFC72C]`} onClick={saveNote}>Salvar no perfil do aluno</button>
        {(student.teacherNotes || []).slice(0, 5).map((n) => (
          <p key={n.id} className="text-xs text-slate-600 border-t border-slate-100 pt-2">
            <b>{fmtDate(n.createdAt)}</b> · {n.lessonTitle} — {n.text}
          </p>
        ))}
      </div>
    </div>
  );
}
