import React, { useEffect, useMemo, useRef, useState } from "react";

// ============================================================================
// TEACHER CLASSROOM — Área do Professor (live class cockpit)
// Only rendered inside the teacher dashboard (Firebase isBruno login).
// Students never see this: it is not part of the student view and no student
// route exposes answer keys. All script content is generated locally from
// the lesson data — zero AI/token cost at runtime.
// ============================================================================

const PARTS = [
  { id: "warmup", label: "1 · Warm-Up", hint: "Conversa de abertura — ele fala primeiro, você só pergunta" },
  { id: "vocab", label: "2 · Vocabulary", hint: "Palavras novas com exemplo da vida dele" },
  { id: "expressions", label: "3 · Expressions", hint: "Chunks inteiros, sem traduzir palavra por palavra" },
  { id: "listening", label: "4 · Listening", hint: "Player com pausas — shadowing frase a frase" },
  { id: "speaking", label: "5 · Speaking Studio", hint: "Gravar, feedback focado, re-gravar" },
  { id: "final", label: "6 · Final Test", hint: "20 perguntas da lição — feche com vitória" }
];

// Common Brazilian-learner traps, matched against lesson content locally.
const TRAP_RULES = [
  { test: /coffee|order|restaurant|food|menu|price/i, trap: "\"I want\" seco demais — cobre \"I'd like…\" e \"Can I have…?\"" },
  { test: /routine|wake|sleep|day|morning/i, trap: "Esquecer o -s da terceira pessoa (\"she wake up\") e trocar in/on/at com horas" },
  { test: /clothes|shirt|shoes|wear|size/i, trap: "\"I have 30 years\" em vez de \"I am 30\"; confundir wear/use" },
  { test: /direction|street|left|right|near|far/i, trap: "Traduzir \"perto de\" como \"near of\" — o certo é só \"near\"" },
  { test: /family|mother|father|friend/i, trap: "Confundir his/her e esquecer o possessivo (\"my mother house\")" },
  { test: /hotel|room|trip|travel/i, trap: "\"I am in doubt\" e \"make a reservation\" vs \"do\" — cobre os chunks inteiros" },
  { test: /doctor|pain|headache|sick|health/i, trap: "\"I have pain in my head\" — o natural é \"I have a headache\"" },
  { test: /hot|weather|sun|rain/i, trap: "\"Make hot\" — clima usa \"It is hot\"; cobre \"I'm melting!\" como chunk" },
  { test: /phone|battery|charger|wifi/i, trap: "\"My cellphone finished the battery\" — o natural é \"My phone is dying\"" },
  { test: /hair|salon|cut|nails|beard/i, trap: "\"Cut my hair a little\" sem \"just\" soa ordem — \"Just a little, please\"" },
  { test: /whatsapp|message|group|audio/i, trap: "\"Send me an audio\" — em inglês é \"voice message\"" },
  { test: /dog|cat|pet/i, trap: "Chamar pet de \"it\" o tempo todo — he/she cria conexão e rende conversa" },
  { test: /motorcycle|traffic|late|ride/i, trap: "\"I am late\" vs \"I am delayed\"; \"stuck in traffic\" como chunk" },
  { test: /market|fruit|kilo|cheap|expensive/i, trap: "\"How much is the kilo?\" — melhor \"How much per kilo?\"" },
  { test: /game|team|goal|win/i, trap: "\"My team won of 2 to 0\" — o natural é \"won 2–0\"" },
  { test: /delivery|address|gate|missing/i, trap: "\"The delivery arrived in my house\" — \"at my house\"" },
  { test: /birthday|party|cake|surprise/i, trap: "\"Make a party\" — o chunk é \"throw/have a party\"" }
];

const buildScript = (lesson, studentName) => {
  const vocab = (lesson.vocabulary || []).map((v) => v.word);
  const exprs = (lesson.expressions || []).map((e) => e.phrase);
  const hay = `${lesson.title} ${lesson.objective || ""} ${vocab.join(" ")}`;
  const traps = TRAP_RULES.filter((r) => r.test.test(hay)).map((r) => r.trap);
  const first = String(studentName || "Student").split(" ")[0];
  return {
    oralQuestions: [
      ...(lesson.warmupQuestions || []).slice(0, 4),
      vocab[0] ? `${first}, tell me one true sentence about your life with "${vocab[0]}".` : null,
      exprs[0] ? `Use this in your own life: "${exprs[0]}" — when do you say that?` : null,
      `What was the hardest part of "${lesson.title}" for you?`,
      `Teach me one thing from this lesson like I am the student.`
    ].filter(Boolean),
    traps: traps.length
      ? traps
      : ["Final -s/-ed omitido (\"he work\", \"yesterday I go\") — corrija só quando atrapalhar o sentido"],
    charge: [
      exprs[0] ? `Chunk da lição na ponta da língua: "${exprs[0]}"` : "Chunks da lição usados sem ler",
      "Falar sem traduzir na cabeça — pausa e gesto valem mais que português",
      "Re-gravar corrigindo UMA coisa (o foco do feedback)"
    ],
    letPass: [
      "Pronúncia do \"th\" — inteligibilidade primeiro",
      "Artigo a/the trocado quando o sentido está claro",
      "Erro de lição futura — anote e siga o fluxo da conversa"
    ]
  };
};

const fmtDate = (v) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString("pt-BR");
};

export default function TeacherClassroom({ students, activeStudent, onSelectStudent, lessons, onUpdateStudent }) {
  const [lessonId, setLessonId] = useState(activeStudent?.activeLessonId || lessons[0]?.id);
  const [levelFilter, setLevelFilter] = useState("A1");
  const [checked, setChecked] = useState({});
  const [note, setNote] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [timerOn, setTimerOn] = useState(false);
  const [flash, setFlash] = useState(null);
  const timerRef = useRef(null);

  const student = activeStudent;
  const lesson = useMemo(() => lessons.find((l) => l.id === lessonId) || lessons[0], [lessons, lessonId]);
  const script = useMemo(() => buildScript(lesson, student?.name), [lesson, student?.name]);

  useEffect(() => {
    if (student?.activeLessonId) setLessonId(student.activeLessonId);
    setChecked({});
  }, [student?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!timerOn) return undefined;
    timerRef.current = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timerRef.current);
  }, [timerOn]);

  if (!student || !lesson) return null;

  const unlocked = new Set(student.unlockedLessons || ["a1-l1"]);
  const completed = new Set(student.completedLessons || []);
  const subs = student.submissions || [];
  const waiting = subs.filter((s) => !s.teacherFeedback);
  const lessonSubs = subs.filter((s) => s.lessonId === lesson.id);
  const mistakes = (student.mistakeBank || []).filter((m) => !m.mastered);
  const lastActivity = subs[0]?.timestamp || subs[0]?.createdAt || student.lastActivity || null;
  const idx = lessons.findIndex((l) => l.id === lesson.id);
  const nextLesson = lessons[idx + 1];
  const finalSet = ((student.personalQuestions || {})[lesson.id] || {}).questions || [];
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const say = (msg) => { setFlash(msg); setTimeout(() => setFlash(null), 3500); };
  const update = (patch, msg) => { onUpdateStudent({ ...student, ...patch }); if (msg) say(msg); };

  const unlockNext = () => {
    if (!nextLesson) return say("Última lição da plataforma.");
    const set = new Set(unlocked); set.add(nextLesson.id);
    update({ unlockedLessons: Array.from(set), activeLessonId: nextLesson.id },
      `🔓 ${nextLesson.level} Lesson ${nextLesson.number} desbloqueada para ${student.name}`);
  };
  const markComplete = () => {
    const set = new Set(completed); set.add(lesson.id);
    const un = new Set(unlocked); if (nextLesson) un.add(nextLesson.id);
    update({ completedLessons: Array.from(set), unlockedLessons: Array.from(un) },
      `✅ "${lesson.title}" marcada como concluída`);
  };
  const bonusXp = (n) => update({ xp: (student.xp || 0) + n }, `⭐ +${n} XP para ${student.name}`);
  const saveNote = () => {
    if (!note.trim()) return;
    const entry = { id: `note-${Date.now()}`, lessonId: lesson.id, lessonTitle: lesson.title, text: note.trim(), createdAt: new Date().toISOString() };
    update({ teacherNotes: [entry, ...(student.teacherNotes || [])].slice(0, 100) }, "📝 Anotação salva no perfil do aluno");
    setNote("");
  };

  const card = "bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-3";
  const h = "font-black text-base text-[#0E234B]";
  const btn = "px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all";

  return (
    <div className="space-y-5">
      {flash && <div className="bg-[#0E234B] text-[#FFC72C] font-extrabold text-sm rounded-2xl px-4 py-3">{flash}</div>}

      {/* Student picker + snapshot */}
      <div className={card}>
        <h3 className={h}>🎓 Área do Professor — aula ao vivo</h3>
        <div className="flex flex-wrap gap-2">
          {students.map((s) => (
            <button key={s.id} onClick={() => onSelectStudent(s.id)}
              className={`${btn} ${s.id === student.id ? "bg-[#0E234B] text-[#FFC72C]" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
              {s.name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {[
            [`${student.xp || 0} XP`, "experiência"],
            [`${completed.size}/${lessons.length}`, "lições concluídas"],
            [`${unlocked.size}`, "desbloqueadas"],
            [`${waiting.length}`, "gravações esperando você"]
          ].map(([v, l]) => (
            <div key={l} className="bg-slate-50 rounded-2xl p-3">
              <p className="font-black text-lg text-[#0E234B]">{v}</p>
              <p className="text-[11px] font-bold text-slate-500">{l}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          Parou em: <b>{lessons.find((l) => l.id === student.activeLessonId)?.title || "—"}</b> ·
          Última atividade: <b>{fmtDate(lastActivity)}</b> · Streak: <b>{student.streak || 0} dias</b>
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

      {/* Timer + checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className={card}>
          <h3 className={h}>⏱️ Timer da aula</h3>
          <p className={`font-black text-5xl ${secondsLeft < 300 ? "text-red-600" : "text-[#0E234B]"}`}>{mm}:{ss}</p>
          <div className="flex gap-2">
            <button className={`${btn} bg-[#0E234B] text-[#FFC72C]`} onClick={() => setTimerOn((v) => !v)}>{timerOn ? "Pausar" : "Começar"}</button>
            <button className={`${btn} bg-slate-100 text-slate-700`} onClick={() => { setSecondsLeft(60 * 60); setTimerOn(false); }}>Reset 60 min</button>
            <button className={`${btn} bg-slate-100 text-slate-700`} onClick={() => setSecondsLeft((s) => s + 300)}>+5 min</button>
          </div>
        </div>
        <div className={card}>
          <h3 className={h}>✅ Roteiro da aula — partes 1 a 6</h3>
          {PARTS.map((p) => (
            <label key={p.id} className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" className="mt-0.5 w-4 h-4 accent-[#0E234B]"
                checked={!!checked[p.id]} onChange={(e) => setChecked((c) => ({ ...c, [p.id]: e.target.checked }))} />
              <span className="text-sm"><b className={checked[p.id] ? "line-through text-slate-400" : "text-slate-800"}>{p.label}</b>
                <span className="block text-[11px] text-slate-500">{p.hint}</span></span>
            </label>
          ))}
        </div>
      </div>

      {/* Lesson picker — all 60, no locks for the teacher */}
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className={h}>📚 Lição da aula (acesso total às {lessons.length})</h3>
          <div className="flex gap-1.5">
            {["A1", "A2", "B1", "B2", "C1"].map((lvl) => (
              <button key={lvl} onClick={() => setLevelFilter(lvl)}
                className={`${btn} ${levelFilter === lvl ? "bg-[#0E234B] text-[#FFC72C]" : "bg-slate-100 text-slate-600"}`}>{lvl}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
          {lessons.filter((l) => l.level === levelFilter).map((l) => (
            <button key={l.id} onClick={() => { setLessonId(l.id); setChecked({}); }}
              className={`text-left p-3 rounded-2xl border ${l.id === lesson.id ? "bg-[#0E234B] text-white border-[#0E234B]" : "bg-slate-50 border-slate-200 hover:bg-slate-100"}`}>
              <span className="text-[11px] font-extrabold opacity-70">{l.level} · Lesson {l.number}{completed.has(l.id) ? " · ✓ concluída" : unlocked.has(l.id) ? " · desbloqueada" : " · bloqueada p/ aluno"}</span>
              <span className="block font-bold text-sm truncate">{l.title}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button className={`${btn} bg-emerald-600 text-white`} onClick={unlockNext}>🔓 Desbloquear próxima lição</button>
          <button className={`${btn} bg-[#FFC72C] text-[#0E234B]`} onClick={markComplete}>✅ Marcar esta como concluída</button>
          <button className={`${btn} bg-slate-100 text-slate-700`} onClick={() => bonusXp(10)}>⭐ +10 XP</button>
          <button className={`${btn} bg-slate-100 text-slate-700`} onClick={() => bonusXp(25)}>⭐ +25 XP</button>
        </div>
      </div>

      {/* Backstage */}
      <div className={card}>
        <h3 className={h}>🎬 Bastidores — {lesson.level} Lesson {lesson.number}: {lesson.title}</h3>
        <p className="text-xs text-slate-500">{lesson.objective}</p>
        <div>
          <p className="text-xs font-black text-slate-700 mb-1">🎧 Transcrição completa do listening (aluno não vê)</p>
          <p className="text-sm text-slate-700 bg-slate-50 rounded-2xl p-3 leading-relaxed">{lesson.listeningScript}</p>
        </div>
        <div>
          <p className="text-xs font-black text-slate-700 mb-1">🔑 Gabarito do listening</p>
          {(lesson.listeningQuestions || []).map((q, i) => (
            <p key={i} className="text-sm text-slate-700">{i + 1}. {q.q} → <b className="text-emerald-700">{q.answer}</b></p>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-black text-slate-700 mb-1">Vocabulário</p>
            {(lesson.vocabulary || []).map((v) => (
              <p key={v.word} className="text-sm text-slate-700"><b>{v.word}</b> <span className="text-slate-400">{v.phonetics}</span> — {v.meaning}</p>
            ))}
          </div>
          <div>
            <p className="text-xs font-black text-slate-700 mb-1">Expressões (chunks)</p>
            {(lesson.expressions || []).map((e) => (
              <p key={e.phrase} className="text-sm text-slate-700"><b>“{e.phrase}”</b> — {e.meaning}</p>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-black text-slate-700 mb-1">🗣️ Speaking prompt da lição</p>
          <p className="text-sm text-slate-700 bg-slate-50 rounded-2xl p-3">{lesson.speakingPrompt}</p>
        </div>
        <div>
          <p className="text-xs font-black text-slate-700 mb-1">🏁 Final Test — 20 perguntas {finalSet.length ? "(conjunto do aluno)" : "(ainda não gerado p/ este aluno)"}</p>
          {finalSet.length ? finalSet.map((q, i) => (
            <p key={i} className="text-sm text-slate-700">{i + 1}. {typeof q === "string" ? q : q.question || q.q}
              {(q.answer || q.answered) && <span className="text-slate-500"> — resposta: <b>{q.answer || q.answered}</b></span>}</p>
          )) : <p className="text-xs text-slate-500">As 20 perguntas nascem quando o aluno abre a parte 6 desta lição — todas ancoradas neste tema.</p>}
        </div>
        {lessonSubs.length > 0 && (
          <div>
            <p className="text-xs font-black text-slate-700 mb-1">🎙️ Gravações do aluno nesta lição ({lessonSubs.length})</p>
            {lessonSubs.slice(0, 5).map((s) => (
              <p key={s.id} className="text-xs text-slate-600">
                {fmtDate(s.timestamp || s.createdAt)} · {s.promptTitle || s.promptQuestion || "Speaking"}
                {s.aiEvaluation?.score != null ? ` · nota ${s.aiEvaluation.score}` : ""}
                {s.teacherFeedback ? " · ✓ você já respondeu" : " · ⏳ esperando seu áudio"}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Class script */}
      <div className={card}>
        <h3 className={h}>🧭 Roteiro do professor</h3>
        <div>
          <p className="text-xs font-black text-slate-700 mb-1">Perguntas extras pra fazer oralmente (ele não vê)</p>
          {script.oralQuestions.map((q, i) => <p key={i} className="text-sm text-slate-700">{i + 1}. {q}</p>)}
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
          <p className="text-xs font-black text-amber-800 mb-1">⚠️ Armadilhas do brasileiro nesta lição</p>
          {script.traps.map((t, i) => <p key={i} className="text-sm text-amber-900">• {t}</p>)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-black text-emerald-700 mb-1">✅ Cobrar</p>
            {script.charge.map((t, i) => <p key={i} className="text-sm text-slate-700">• {t}</p>)}
          </div>
          <div>
            <p className="text-xs font-black text-slate-500 mb-1">🕊️ Deixar passar</p>
            {script.letPass.map((t, i) => <p key={i} className="text-sm text-slate-700">• {t}</p>)}
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className={card}>
        <h3 className={h}>📝 Anotação da aula</h3>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3}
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
