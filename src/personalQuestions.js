// ============================================================================
// PERSONAL QUESTIONS: student profile questionnaire + 20 personal questions
// at the end of every lesson, combining the lesson's language with the
// student's own life (from their profile answers).
// ============================================================================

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

  return [
    `Introduce yourself like in "${topic}": who are you, and where do you live? (${name})`,
    `Use "${v(0, "today's new word")}" in a sentence about ${job}.`,
    `Tell me about ${liveWith}. What do you like doing together?`,
    `Talk about ${pets}. What is a funny or cute thing that happened?`,
    `Describe ${food}. When did you last eat it, and who was with you?`,
    `Use the expression "${e(0, "in my opinion")}" to talk about ${music}.`,
    `Recommend ${movie} to a friend. Why should they watch it?`,
    `How often do you do ${sport}? How do you feel after it?`,
    `Use "${v(1, "a new word from today")}" in a sentence about ${hobby}.`,
    `Walk me through your day: ${routine}. What is your favorite moment?`,
    `Tell the story of ${trip}. What was the best part?`,
    `Imagine you are in ${dream} right now. What are you doing?`,
    `Why English? Talk about ${why} and how this lesson helps you.`,
    `Imagine talking with ${speakWith} in English. What would you say first?`,
    `Tell me more about this: ${fun}. How did it happen?`,
    `Use "${e(1, "by the way")}" in a sentence about your weekend plans.`,
    `What was the hardest part of "${topic}" for you? Give an example from your life.`,
    `Use "${v(2, "today's vocabulary")}" to describe your city or neighborhood.`,
    `What do you want to do next weekend? Connect it to ${hobby} or ${food}.`,
    `Finish strong: teach me one thing from "${topic}" using your own life as the example.`
  ];
};

export const generatePersonalQuestions = async ({ apiKey, answers, lesson, studentName }) => {
  const fallback = buildFallbackPersonalQuestions(answers, lesson, studentName);
  if (!apiKey) return { questions: fallback, source: "fallback" };
  const profileText = PROFILE_QUESTIONS.map(
    (q) => `- ${q.en} Answer: ${String((answers || {})[q.id] || "(not answered)").trim() || "(not answered)"}`
  ).join("\n");
  const prompt = `You are Teacher Bruno, a warm English teacher creating the end-of-lesson speaking challenge for ONE specific student.
Student name: ${studentName || "the student"} (level ${lesson.level}).

STUDENT PROFILE (their own answers — use these details so every question feels personal):
${profileText}

LESSON: Level ${lesson.level}, Lesson ${lesson.number}: "${lesson.title}"
Objective: ${lesson.objective}
Vocabulary: ${(lesson.vocabulary || []).map((x) => x.word).join("; ")}
Expressions: ${(lesson.expressions || []).map((x) => x.phrase).join("; ")}
Speaking prompt of the lesson: ${lesson.speakingPrompt}

Create EXACTLY 20 personal speaking questions for the end of this lesson. Rules:
- Each question combines this lesson's grammar/vocabulary/objective with a specific detail from the student's profile (their job, family, pets, food, music, routine, trips, dreams, why English...). Mention those details by name when the profile gives them.
- The student will answer each question out loud in English, so questions should invite 2-4 spoken sentences.
- Match ${lesson.level} difficulty: simple and clear for A1/A2, richer for B1+.
- Vary the types: memories (past), routines (present), plans/dreams (future), opinions, recommendations, mini-stories, imagination.
- Warm, fun, encouraging tone. One or two sentences per question. No numbering inside the text.
Return ONLY valid JSON: {"questions": ["...", ...]} with exactly 20 strings.`;
  const modelsToTry = ["gemini-3.5-flash-lite", "gemini-3-flash-preview"];
  for (const modelId of modelsToTry) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 1500, responseMimeType: "application/json" }
          })
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const parsed = JSON.parse(data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
      const qs = (parsed.questions || []).map((q) => String(q || "").trim()).filter(Boolean);
      if (qs.length >= 20) return { questions: qs.slice(0, 20), source: "gemini" };
      if (qs.length >= 10) return { questions: [...qs, ...fallback].slice(0, 20), source: "gemini+fallback" };
    } catch (err) {
      // try next model, then fallback
    }
  }
  return { questions: fallback, source: "fallback" };
};
