// ============================================================================
// PERSONAL QUESTIONS: student profile questionnaire + 20 personal questions
// at the end of every lesson, combining the lesson's language with the
// student's own life (from their profile answers).
// ============================================================================

// Bump when the generation rules improve: cached sets from older versions
// regenerate automatically IF the student hasn't answered any of them yet.
// Sets with saved answers are kept forever so answers always match questions.
export const PERSONAL_QUESTIONS_VERSION = 3;

export const PROFILE_QUESTIONS = [
  { id: "nameCity", en: "What's your name, and which city do you live in?", pt: "Qual é o seu nome e em que cidade você mora?", placeholder: "My name is... I live in..." },
  { id: "job", en: "What do you do for work or study?", pt: "Com o que você trabalha ou estuda?", placeholder: "I work as a... / I study..." },
  { id: "liveWith", en: "Who do you live with? Tell me about them.", pt: "Com quem você mora? Conte um pouco sobre eles.", placeholder: "I live with..." },
  { id: "pets", en: "Do you have any pets? What are their names?", pt: "Você tem animais de estimação? Quais são os nomes deles?", placeholder: "I have a dog/cat named... / I don't have pets, but..." },
  { id: "food", en: "What's your favorite food? Who makes it best?", pt: "Qual é a sua comida favorita? Quem faz melhor?", placeholder: "My favorite food is..." },
  { id: "music", en: "What music do you love? Who's your favorite singer or band?", pt: "Que música você ama? Quem é seu cantor ou banda favorita?", placeholder: "I love listening to..." },
  { id: "movieSeries", en: "What's your favorite movie or series?", pt: "Qual é o seu filme ou série favorita?", placeholder: "My favorite series is..." },
  { id: "sport", en: "Do you play any sports or exercise? Which ones?", pt: "Você pratica algum esporte ou exercício? Quais?", placeholder: "I go to the gym / I play soccer..." },
  { id: "hobby", en: "What's your hobby — what do you love doing in your free time?", pt: "Qual é o seu hobby — o que você ama fazer no tempo livre?", placeholder: "In my free time, I love..." },
  { id: "routine", en: "What is your typical day like? What time do you wake up and sleep?", pt: "Como é o seu dia típico? Que horas você acorda e dorme?", placeholder: "I wake up at... Then I..." },
  { id: "bestTrip", en: "What's the best trip you've ever taken?", pt: "Qual foi a melhor viagem que você já fez?", placeholder: "I traveled to... It was amazing because..." },
  { id: "dreamPlace", en: "Where do you dream of traveling one day?", pt: "Para onde você sonha viajar um dia?", placeholder: "I dream of visiting..." },
  { id: "whyEnglish", en: "Why are you learning English?", pt: "Por que você está aprendendo inglês?", placeholder: "I'm learning English because..." },
  { id: "speakWith", en: "Who do you want to speak English with?", pt: "Com quem você quer falar inglês?", placeholder: "I want to speak English with..." },
  { id: "funFact", en: "Tell me one fun fact about you!", pt: "Conte um fato divertido sobre você!", placeholder: "One fun fact about me is..." }
];

export const profileAnsweredCount = (answers) =>
  PROFILE_QUESTIONS.filter((q) => String((answers || {})[q.id] || "").trim().length > 0).length;

export const isProfileComplete = (answers) => profileAnsweredCount(answers) >= 10;

const clean = (v, fallback) => {
  const s = String(v || "").trim().replace(/\s+/g, " ");
  return s ? (s.length > 90 ? `${s.slice(0, 90)}…` : s) : fallback;
};

// Deterministic fallback so the feature always works, even without a Gemini
// key or if the API is unavailable. Templates weave in profile details and
// the lesson's vocabulary/expressions.
export const buildFallbackPersonalQuestions = (answers, lesson, studentName = "") => {
  const a = answers || {};
  const name = clean(a.nameCity, studentName || "you");
  const job = clean(a.job, "your work or studies");
  const liveWith = clean(a.liveWith, "the people you live with");
  const pets = clean(a.pets, "animals");
  const food = clean(a.food, "your favorite food");
  const music = clean(a.music, "your favorite music");
  const movie = clean(a.movieSeries, "your favorite movie or series");
  const sport = clean(a.sport, "exercise");
  const hobby = clean(a.hobby, "your hobby");
  const routine = clean(a.routine, "your typical day");
  const trip = clean(a.bestTrip, "your best trip");
  const dream = clean(a.dreamPlace, "your dream destination");
  const why = clean(a.whyEnglish, "learning English");
  const speakWith = clean(a.speakWith, "the people you want to speak English with");
  const fun = clean(a.funFact, "your fun fact");
  const vocab = (lesson.vocabulary || []).map((v) => v.word);
  const exprs = (lesson.expressions || []).map((e) => e.phrase);
  const v = (i, fb) => vocab[i % Math.max(vocab.length, 1)] || fb;
  const e = (i, fb) => exprs[i % Math.max(exprs.length, 1)] || fb;
  const topic = lesson.title || "this lesson";

  // Objective without the "MISSION:"/"FINAL MISSION:" label and truncated
  // at a word boundary — questions must never dump the whole objective.
  const objRaw = String(lesson.objective || topic)
    .replace(/^\s*(final\s+)?mission\s*:\s*/i, "").trim();
  const obj = objRaw.length > 110
    ? `${objRaw.slice(0, 110).replace(/\s+\S*$/, "")}…`
    : objRaw;
  return [
    `In "${topic}" you practiced this: ${obj} Start now: introduce yourself and your city (${name}).`,
    `Use "${v(0, "today's new word")}" from this lesson to talk about ${job}. What do you do there every day?`,
    `Using "${v(3, "today's word")}" from "${topic}", tell me about ${liveWith}. How would you introduce them to a new friend?`,
    `Use the expression "${e(0, "in my opinion")}" to talk about ${pets}. What is a funny thing that happened?`,
    `With the vocabulary from "${topic}", describe ${food}. When did you last eat it, and who was with you?`,
    `Use "${v(1, "a new word from today")}" in a sentence about ${music}. When do you listen to it?`,
    `Recommend ${movie} to a friend using "${e(2, "today's expression")}" from "${topic}". Why should they watch it?`,
    `Talk about ${sport} using "${v(4, "today's word")}" from "${topic}": how often do you do it, and how do you feel after?`,
    `Use "${v(2, "today's vocabulary")}" to describe ${hobby}. Why do you love it?`,
    `Use "${e(3, "today's expression")}" from "${topic}" to walk me through your day (${routine}). What is your favorite moment?`,
    `Tell the story of ${trip} using words from "${topic}". What was the best part?`,
    `Imagine you are in ${dream} right now. Use "${e(1, "by the way")}" and tell me what you are doing.`,
    `Why English? Connect ${why} to what you learned in "${topic}" today.`,
    `Imagine talking with ${speakWith} in English, using "${e(4, "today's expression")}" from "${topic}". What do you say first?`,
    `Tell me more about this, using "${v(5, "today's word")}" from "${topic}": ${fun}. How did it happen?`,
    `Use "${v(0, "today's new word")}" again, now about your weekend plans with ${liveWith}.`,
    `What was the hardest part of "${topic}" for you? Give an example from your life at ${job}.`,
    `Use "${e(0, "in my opinion")}" to describe your city or neighborhood. What do you love there?`,
    `Plan next weekend around ${hobby} or ${food}, using "${v(6, "today's word")}" from "${topic}". What will you do?`,
    `Final challenge: teach me "${topic}" using your own life as the example. What can you do now that you could not do before?`
  ];
};

export const generatePersonalQuestions = async ({ generate, answers, lesson, studentName }) => {
  const fallback = buildFallbackPersonalQuestions(answers, lesson, studentName);
  if (!generate) return { questions: fallback, source: "fallback" };
  const profileText = PROFILE_QUESTIONS.map(
    (q) => `- ${q.en} Answer: ${String((answers || {})[q.id] || "(not answered)").trim() || "(not answered)"}`
  ).join("\n");
  const prompt = `You are Teacher Bruno creating the FINAL TEST of a lesson for ONE specific student. The student just finished this lesson; the test checks ONLY what this lesson taught, through the student's own life.
Student name: ${studentName || "the student"} (level ${lesson.level}).

STUDENT PROFILE (their own answers — every question must revolve around these details):
${profileText}

THE LESSON JUST LEARNED (every question must practice THIS, nothing else):
Level ${lesson.level}, Lesson ${lesson.number}: "${lesson.title}"
Objective (what the student must now be able to do): ${lesson.objective}
Vocabulary taught: ${(lesson.vocabulary || []).map((x) => `${x.word} (${x.meaning})`).join("; ")}
Expressions taught: ${(lesson.expressions || []).map((x) => `${x.phrase} (${x.meaning})`).join("; ")}
Warm-up questions of the lesson: ${(lesson.warmupQuestions || []).join(" | ")}
Speaking task of the lesson: ${lesson.speakingPrompt}

Create EXACTLY 20 final-test speaking questions. HARD RULES — a question that breaks any rule is wrong:
1. LESSON FIRST: every single question must make the student use this lesson's objective, vocabulary, or expressions. If a question could belong to any other lesson, rewrite it. Spread the lesson's vocabulary/expressions across the 20 questions so all of them get practiced.
2. STUDENT ALWAYS: every question must revolve around a specific detail from THIS student's profile (job, family, pets, food, music, routine, trips, dreams, why English), mentioned by name/detail. No generic questions a stranger could answer the same way.
3. NO HELP: never tell the student what to answer. No hints, no example answers, no sentence starters, no "you can say...", no vocabulary lists inside the question. Just ask — the student must produce the English alone. (Naming a lesson word/expression to use, e.g. 'Use "hometown" to...', is allowed and encouraged; giving the answer is not.)
4. The student answers out loud in English, 2-4 sentences each. Match ${lesson.level} difficulty: simple and clear for A1/A2, richer for B1+.
5. Vary the angles on the SAME lesson content: memories, routines, plans, opinions, recommendations, mini-stories, imagination, role-play moments from the lesson objective.
6. Warm, fun, encouraging tone. One or two sentences per question. No numbering inside the text.
Before answering, silently check each question: does it force this lesson's English? Is it about this student's life? Does it give away the answer? Fix any that fail.
Return ONLY valid JSON: {"questions": ["...", ...]} with exactly 20 strings.`;
  const modelsToTry = ["gemini-3.5-flash-lite", "gemini-3-flash-preview"];
  for (const modelId of modelsToTry) {
    try {
      const res = await generate(modelId, {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 1500, responseMimeType: "application/json" }
          });
      if (!res.ok) continue;
      const data = await res.json();
      const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
      const qs = (parsed.questions || []).map((q) => String(q || "").trim()).filter(Boolean);
      // Lesson-lock validation: every Final Test question must visibly anchor
      // in THIS lesson (a target word/expression or the lesson title).
      // Off-lesson questions are swapped for the lesson-anchored fallback.
      const anchors = [
        ...(lesson.vocabulary || []).map((x) => String(x.word || "").toLowerCase()),
        ...(lesson.expressions || []).map((x) => String(x.phrase || "").toLowerCase().replace(/'/g, "").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim()),
        String(lesson.title || "").toLowerCase().replace(/[^a-z ]/g, " ").trim()
      ].filter((a) => a.length >= 3);
      const normQ = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
      const isLocked = (question) => {
        const low = question.toLowerCase().replace(/'/g, "").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ");
        return anchors.some((a) => low.includes(a));
      };
      // Lesson-lock + dedupe apply on EVERY path, including a partial
      // 10-19 answer: off-lesson or repeated questions are dropped and
      // the set is completed with fallback questions not already used.
      const seen = new Set();
      const kept = [];
      qs.forEach((question) => {
        const key = normQ(question);
        if (!key || seen.has(key) || !isLocked(question)) return;
        seen.add(key);
        kept.push(question);
      });
      if (kept.length >= 20) return { questions: kept.slice(0, 20), source: "gemini" };
      if (qs.length >= 10 && kept.length >= 5) {
        const fill = fallback.filter((f) => !seen.has(normQ(f)));
        const questions = [...kept, ...fill].slice(0, 20);
        if (questions.length === 20)
          return { questions, source: kept.length === qs.length && kept.length >= 20 ? "gemini" : "gemini+fallback" };
      }
    } catch (err) {
      // try next model, then fallback
    }
  }
  return { questions: fallback, source: "fallback" };
};
