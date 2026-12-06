import React, { useState, useEffect, useRef } from 'react';
// Clean zero-dependency icon helper so Vite never fails on lucide-react
const Icon = ({ name, className = 'w-4 h-4' }) => {
  const map = {
    BookOpen: '📘',
    Users: '👥',
    Volume2: '🔊',
    CheckCircle2: '✅',
    Award: '🏅',
    MessageSquare: '💬',
    ChevronRight: '›',
    ChevronLeft: '‹',
    Sparkles: '✨',
    Plus: '➕',
    Search: '🔍',
    Check: '✓',
    X: '✕',
    RotateCcw: '↺',
    Coffee: '☕',
    Clock: '⏰',
    ShoppingBag: '🛍️',
    MapPin: '📍',
    Utensils: '🍽️',
    Calendar: '📅',
    ShoppingCart: '🛒',
    Heart: '💛',
    Building: '🏨',
    Stethoscope: '🩺',
    Play: '▶',
    Pause: '⏸',
    Mic: '🎙️',
    Square: '⏹',
    Send: '➤',
    Loader2: '⏳',
    ThumbsUp: '👍',
    Edit3: '✏️',
    Volume1: '🔉',
    Trash2: '🗑️',
    Lock: '🔒',
    Unlock: '🔓',
    Flame: '🔥',
    Trophy: '🏆',
    Zap: '⚡',
    Star: '⭐',
    Brain: '🧠',
    Smartphone: '📱',
    Briefcase: '💼',
    Globe: '🌐',
    Compass: '🧭',
    Scale: '⚖️',
    Target: '🎯',
    ShieldCheck: '🛡️',
    Lightbulb: '💡',
    LogOut: '↪',
    KeyRound: '🔑',
    UserCheck: '👤',
    ArrowRight: '→',
    Eye: '👁',
    EyeOff: '🙈',
  };
  return (
    <span
      className={`inline-flex items-center justify-center leading-none select-none ${className}`}
    >
      {map[name] || '•'}
    </span>
  );
};
const BookOpen = (p) => <Icon name="BookOpen" {...p} />;
const Users = (p) => <Icon name="Users" {...p} />;
const Volume2 = (p) => <Icon name="Volume2" {...p} />;
const CheckCircle2 = (p) => <Icon name="CheckCircle2" {...p} />;
const Award = (p) => <Icon name="Award" {...p} />;
const MessageSquare = (p) => <Icon name="MessageSquare" {...p} />;
const ChevronRight = (p) => <Icon name="ChevronRight" {...p} />;
const ChevronLeft = (p) => <Icon name="ChevronLeft" {...p} />;
const Sparkles = (p) => <Icon name="Sparkles" {...p} />;
const Plus = (p) => <Icon name="Plus" {...p} />;
const Search = (p) => <Icon name="Search" {...p} />;
const Check = (p) => <Icon name="Check" {...p} />;
const X = (p) => <Icon name="X" {...p} />;
const RotateCcw = (p) => <Icon name="RotateCcw" {...p} />;
const Coffee = (p) => <Icon name="Coffee" {...p} />;
const Clock = (p) => <Icon name="Clock" {...p} />;
const ShoppingBag = (p) => <Icon name="ShoppingBag" {...p} />;
const MapPin = (p) => <Icon name="MapPin" {...p} />;
const Utensils = (p) => <Icon name="Utensils" {...p} />;
const Calendar = (p) => <Icon name="Calendar" {...p} />;
const ShoppingCart = (p) => <Icon name="ShoppingCart" {...p} />;
const Heart = (p) => <Icon name="Heart" {...p} />;
const Building = (p) => <Icon name="Building" {...p} />;
const Stethoscope = (p) => <Icon name="Stethoscope" {...p} />;
const Play = (p) => <Icon name="Play" {...p} />;
const Pause = (p) => <Icon name="Pause" {...p} />;
const Mic = (p) => <Icon name="Mic" {...p} />;
const Square = (p) => <Icon name="Square" {...p} />;
const Send = (p) => <Icon name="Send" {...p} />;
const Loader2 = (p) => <Icon name="Loader2" {...p} />;
const ThumbsUp = (p) => <Icon name="ThumbsUp" {...p} />;
const Edit3 = (p) => <Icon name="Edit3" {...p} />;
const Volume1 = (p) => <Icon name="Volume1" {...p} />;
const Trash2 = (p) => <Icon name="Trash2" {...p} />;
const Lock = (p) => <Icon name="Lock" {...p} />;
const Unlock = (p) => <Icon name="Unlock" {...p} />;
const Flame = (p) => <Icon name="Flame" {...p} />;
const Trophy = (p) => <Icon name="Trophy" {...p} />;
const Zap = (p) => <Icon name="Zap" {...p} />;
const Star = (p) => <Icon name="Star" {...p} />;
const Brain = (p) => <Icon name="Brain" {...p} />;
const Smartphone = (p) => <Icon name="Smartphone" {...p} />;
const Briefcase = (p) => <Icon name="Briefcase" {...p} />;
const Globe = (p) => <Icon name="Globe" {...p} />;
const Compass = (p) => <Icon name="Compass" {...p} />;
const Scale = (p) => <Icon name="Scale" {...p} />;
const Target = (p) => <Icon name="Target" {...p} />;
const ShieldCheck = (p) => <Icon name="ShieldCheck" {...p} />;
const Lightbulb = (p) => <Icon name="Lightbulb" {...p} />;
const LogOut = (p) => <Icon name="LogOut" {...p} />;
const KeyRound = (p) => <Icon name="KeyRound" {...p} />;
const UserCheck = (p) => <Icon name="UserCheck" {...p} />;
const ArrowRight = (p) => <Icon name="ArrowRight" {...p} />;
const Eye = (p) => <Icon name="Eye" {...p} />;
const EyeOff = (p) => <Icon name="EyeOff" {...p} />;

// ============================================================================
// BRAND IDENTITY: TEACHER BRUNO SVG LOGO (WINKING GLASSES FACE)
// ============================================================================
const TeacherBrunoLogo = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Teacher Bruno Logo"
  >
    {/* Top & bottom circular head outline */}
    <path
      d="M28 45C33 27 46 18 60 18C74 18 87 27 92 45"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
    <path
      d="M27 72C33 93 46 103 60 103C74 103 87 93 93 72"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
    {/* Glasses frames */}
    <rect
      x="23"
      y="46"
      width="31"
      height="22"
      rx="8"
      stroke="currentColor"
      strokeWidth="6"
    />
    <rect
      x="66"
      y="46"
      width="31"
      height="22"
      rx="8"
      stroke="currentColor"
      strokeWidth="6"
    />
    {/* Glasses bridge & temple tips */}
    <path
      d="M54 54H66"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M17 51H23"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M97 51H103"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Left winking eye */}
    <path
      d="M32 58C35 54 42 54 45 58"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
    />
    {/* Right open eye with gleam */}
    <circle cx="81.5" cy="57" r="7.5" fill="currentColor" />
    <circle cx="79" cy="54.5" r="2.3" fill="#0D2558" />
    {/* Cheerful smile */}
    <path
      d="M42 78C48 87 72 87 78 78"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
    />
  </svg>
);

// ============================================================================
// GEMINI API HELPERS: NATURAL HUMAN TTS & AUDIO SPEAKING EVALUATION
// ============================================================================
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
const TTS_VOICES = [
  { id: 'Aoede', label: 'Aoede (Warm Female)', gender: 'Female' },
  { id: 'Kore', label: 'Kore (Calm Female)', gender: 'Female' },
  { id: 'Puck', label: 'Puck (Upbeat Male)', gender: 'Male' },
  { id: 'Charon', label: 'Charon (Warm Male)', gender: 'Male' },
];

const pcm16ToWavBlob = (base64Pcm, sampleRate = 24000) => {
  const binaryStr = atob(base64Pcm);
  const len = binaryStr.length;
  const buffer = new ArrayBuffer(44 + len);
  const view = new DataView(buffer);

  const writeString = (offset, string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + len, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, len, true);

  const bytes = new Uint8Array(buffer, 44);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return new Blob([buffer], { type: 'audio/wav' });
};

const fetchGeminiTtsUrl = async (text, voiceName = 'Aoede', slow = false) => {
  const promptText = slow
    ? `Speak clearly, warmly, and at a gentle, slightly slower English learner pace with natural human intonation and pauses between sentences:\n\n${text}`
    : `Speak warmly, naturally, and clearly like a friendly native English conversation partner:\n\n${text}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ parts: [{ text: promptText }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName,
          },
        },
      },
    },
  };

  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`TTS HTTP ${response.status}`);
      const data = await response.json();
      const inlineData = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inlineData?.data) throw new Error('No audio data returned');
      let rate = 24000;
      const rateMatch = inlineData.mimeType?.match(/rate=(\d+)/);
      if (rateMatch) rate = parseInt(rateMatch[1], 10);

      const wavBlob = pcm16ToWavBlob(inlineData.data, rate);
      return URL.createObjectURL(wavBlob);
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastErr;
};

const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result || '';
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const evaluateStudentAudioWithGemini = async ({
  audioBlob,
  mimeType,
  lessonTitle,
  lessonLevel,
  taskType,
  promptAsked,
  evaluationContext,
  studentName,
}) => {
  const base64Audio = await blobToBase64(audioBlob);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const systemInstruction = `You are a supportive, encouraging English Conversation Coach assisting Teacher Bruno.
Listen carefully to the student's audio recording and grade it fairly according to their CEFR level (${lessonLevel}).
Be encouraging, clear, and practical. Check if they answered the prompt, explained the word/sentence clearly, used complete sentences with reasons/examples appropriate for ${lessonLevel}, and spoke clearly.`;

  const userPrompt = `Student Name: ${studentName}
CEFR Level: ${lessonLevel}
Lesson: ${lessonTitle}
Task Type: ${taskType}
Prompt / Question Asked: "${promptAsked}"
Target Focus: ${evaluationContext}

Listen to the attached audio recording and return a JSON evaluation with:
- transcript: exact transcription of what the student said in English (or "[Unclear / Silence]" if nothing audible)
- overallScore: integer 0-100 (be encouraging for genuine attempts, 75-96 for clear complete answers)
- pronunciationScore: integer 0-100 (clarity and intelligibility)
- grammarScore: integer 0-100 (${lessonLevel} sentence structure)
- taskScore: integer 0-100 (relevance, completeness, and fluency)
- praise: 1-2 short encouraging sentences highlighting what the student did well
- tip: 1 short, gentle ${lessonLevel} improvement tip
- correctedExample: a natural, level-appropriate ${lessonLevel} model response the student can practice saying`;

  const payload = {
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [
      {
        parts: [
          { text: userPrompt },
          {
            inlineData: {
              mimeType: mimeType || 'audio/webm',
              data: base64Audio,
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          transcript: { type: 'STRING' },
          overallScore: { type: 'INTEGER' },
          pronunciationScore: { type: 'INTEGER' },
          grammarScore: { type: 'INTEGER' },
          taskScore: { type: 'INTEGER' },
          praise: { type: 'STRING' },
          tip: { type: 'STRING' },
          correctedExample: { type: 'STRING' },
        },
        required: [
          'transcript',
          'overallScore',
          'pronunciationScore',
          'grammarScore',
          'taskScore',
          'praise',
          'tip',
          'correctedExample',
        ],
      },
    },
  };

  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Eval HTTP ${response.status}`);
      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty evaluation response');
      return JSON.parse(rawText);
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 700 * Math.pow(2, attempt)));
    }
  }
  throw lastErr;
};

// ============================================================================
// GAMIFICATION SYSTEM: XP, RANKS, STREAKS & BADGES
// ============================================================================
const RANKS = [
  {
    minXp: 0,
    title: 'Starter Explorer',
    icon: '🌱',
    color: 'bg-slate-100 text-slate-700',
  },
  {
    minXp: 250,
    title: 'Confident Speaker',
    icon: '🗣️',
    color: 'bg-sky-100 text-sky-800',
  },
  {
    minXp: 700,
    title: 'Conversation Pro',
    icon: '⚡',
    color: 'bg-amber-100 text-amber-900',
  },
  {
    minXp: 1500,
    title: 'Fluency Builder',
    icon: '🏆',
    color: 'bg-indigo-100 text-indigo-800',
  },
  {
    minXp: 3000,
    title: 'Global Communicator',
    icon: '👑',
    color: 'bg-yellow-300 text-[#0D2558]',
  },
];

const BADGES_CATALOG = [
  {
    id: 'first_voice',
    name: 'First Voice',
    desc: 'Recorded & sent your 1st audio',
    icon: '🎙️',
  },
  {
    id: 'vocab_master',
    name: 'Word Definer',
    desc: 'Explained 5+ vocabulary words',
    icon: '🧠',
  },
  {
    id: 'sharp_ear',
    name: 'Sharp Ear',
    desc: 'Scored 100% on a Listening Quiz',
    icon: '🎧',
  },
  {
    id: 'streak_3',
    name: 'On Fire (3d)',
    desc: '3-day speaking streak',
    icon: '🔥',
  },
  {
    id: 'lesson_champ',
    name: 'Lesson Finisher',
    desc: 'Completed 3+ full lessons',
    icon: '🏅',
  },
  {
    id: 'high_scorer',
    name: '90+ Club',
    desc: 'Earned 90%+ AI Speaking Score',
    icon: '⭐',
  },
];

const getRankForXp = (xp = 0) => {
  let current = RANKS[0];
  let next = RANKS[1] || null;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  const progressToNext = next
    ? Math.min(
        100,
        Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100)
      )
    : 100;
  return { current, next, progressToNext };
};

// ============================================================================
// COMPLETE CURRICULUM: A1 (1-10) + A2 (11-20) + B1 (21-30) + B2 (31-40) + C1 (41-50)
// ============================================================================
const LESSONS = [
  // ======================== LEVEL A1 (LESSONS 1–10) ========================
  {
    id: 1,
    levelNumber: 1,
    level: 'A1',
    title: 'Ordering at a Coffee Shop',
    skillFocus: 'Speaking + Listening',
    iconName: 'Coffee',
    goal: 'Talk about ordering food and drinks in a coffee shop, use polite expressions, ask about prices, and describe a simple café experience.',
    rememberTip:
      'Use polite words like please and thank you. Small polite words make your English sound friendly and natural.',
    warmUp: [
      'Do you like coffee shops?',
      'What do you usually drink in a café?',
      'Do you like eating sandwiches or cake?',
      'Is it easy or difficult to order food in English?',
    ],
    preListening: [
      'What can you order in a coffee shop?',
      'What can you do after you order?',
      'What polite words can you use in a café?',
    ],
    vocabulary: [
      {
        word: 'coffee',
        meaning: 'A hot drink made with coffee beans.',
        emoji: '☕',
      },
      { word: 'tea', meaning: 'A hot drink made with leaves.', emoji: '🍵' },
      { word: 'water', meaning: 'A drink with no color.', emoji: '💧' },
      { word: 'juice', meaning: 'A drink made from fruit.', emoji: '🧃' },
      { word: 'sandwich', meaning: 'Bread with food inside.', emoji: '🥪' },
      { word: 'cake', meaning: 'A sweet food.', emoji: '🍰' },
      { word: 'menu', meaning: 'A list of food and drinks.', emoji: '📋' },
      { word: 'price', meaning: 'How much something costs.', emoji: '💲' },
      {
        word: 'friendly',
        meaning: 'Kind and nice to other people.',
        emoji: '😊',
      },
    ],
    expressions: [
      "I'd like a coffee, please.",
      "I'd like a sandwich, please.",
      'Can I have water, please?',
      'Can I see the menu, please?',
      'How much is it?',
      "It's six dollars.",
      'The coffee is good.',
      'The worker is friendly. Thank you.',
    ],
    miniPractice: [
      {
        prompt: "I'd like a ______, please.",
        answer: 'coffee',
        hint: 'hot brown drink',
      },
      {
        prompt: 'Can I have ______, please?',
        answer: 'water',
        hint: 'clear drink',
      },
      { prompt: 'How much ______ it?', answer: 'is', hint: 'verb to be' },
      {
        prompt: 'The coffee is ______.',
        answer: 'good',
        hint: 'positive adjective',
      },
      {
        prompt: 'The worker is ______.',
        answer: 'friendly',
        hint: 'kind and nice',
      },
    ],
    audio: {
      title: 'A1 Audio 01 – My Morning at a Coffee Shop',
      description:
        'A person talks about going to a coffee shop, ordering food and a drink, and enjoying a simple morning.',
      script: [
        'Today, I go to a small coffee shop. It is near my house. The coffee shop is nice and quiet.',
        'I look at the menu. I want a drink and something to eat. I order a coffee. I also order a sandwich.',
        'The coffee is hot. The sandwich is fresh. I sit at a small table. I drink my coffee slowly and eat my sandwich.',
        'I like this place because it is calm. The worker is friendly. The coffee is good. The price is six dollars.',
        'I say thank you. Then I leave the coffee shop. It is a simple morning, but I feel happy.',
      ],
      questions: [
        {
          q: '1. Where is the coffee shop?',
          options: [
            "Near the person's house",
            "Near the person's school",
            "Near the person's office",
          ],
          correctIndex: 0,
        },
        {
          q: '2. What does the person order?',
          options: ['Tea and cake', 'Coffee and a sandwich', 'Juice and pizza'],
          correctIndex: 1,
        },
        {
          q: '3. How much is the order?',
          options: ['Four dollars', 'Five dollars', 'Six dollars'],
          correctIndex: 2,
        },
      ],
      checkingQuestions: [
        {
          q: 'Where does the person go?',
          a: 'The person goes to a small coffee shop.',
        },
        {
          q: 'Is the coffee shop quiet or noisy?',
          a: 'The coffee shop is quiet.',
        },
        {
          q: 'What drink and food does the person order?',
          a: 'Coffee and a sandwich.',
        },
        {
          q: 'Why does the person like the coffee shop?',
          a: 'Because it is calm, the worker is friendly, and the coffee is good.',
        },
      ],
    },
    speakingDiscussion: [
      'Do you prefer coffee, tea, juice, or water?',
      'What do you usually eat in a café?',
      'Do you like quiet places or busy places?',
      'What is a good price for coffee in your city?',
      'Do you prefer eating in a café or taking food to go?',
      'What makes a coffee shop good?',
    ],
    followUpPrompts: [
      'Can you give an example?',
      'What do you usually order?',
      'How much is it?',
      'Why do you like this place?',
    ],
    specialActivity: {
      type: 'cafe_roleplay',
      title: 'Interactive Role Play: Coffee Shop Practice',
      instructions:
        'Select items from the menu to calculate the total price and practice the Customer & Worker dialogue!',
      menu: [
        { item: 'Coffee', price: 3, emoji: '☕' },
        { item: 'Tea', price: 2, emoji: '🍵' },
        { item: 'Juice', price: 4, emoji: '🧃' },
        { item: 'Water', price: 1, emoji: '💧' },
        { item: 'Sandwich', price: 5, emoji: '🥪' },
        { item: 'Cake', price: 4, emoji: '🍰' },
      ],
    },
    finalTask: {
      title: 'My Coffee Shop Order',
      instruction:
        'Imagine you are in a coffee shop. Create your order and say it aloud.',
      fields: [
        { key: 'drink', label: 'Drink', placeholder: 'e.g., coffee' },
        { key: 'food', label: 'Food', placeholder: 'e.g., a sandwich' },
        { key: 'price', label: 'Price', placeholder: 'e.g., eight dollars' },
        {
          key: 'polite',
          label: 'Polite sentence',
          placeholder: 'e.g., Thank you very much!',
        },
      ],
      template: (v) =>
        `Hello! Can I see the menu, please? I'd like a ${
          v.drink || 'coffee'
        } and ${v.food || 'a sandwich'}, please. How much is it? It's ${
          v.price || 'eight dollars'
        }. ${v.polite || 'Thank you very much!'}`,
    },
  },
  {
    id: 2,
    levelNumber: 2,
    level: 'A1',
    title: 'Talking About a Daily Routine',
    skillFocus: 'Speaking + Listening',
    iconName: 'Clock',
    goal: 'Talk about daily routines, say simple actions in order, use basic time expressions, and describe a simple day.',
    rememberTip:
      'Use simple verbs and time words: in the morning, in the afternoon, at night, after work.',
    warmUp: [
      'What time do you wake up?',
      'What do you do in the morning?',
      'Do you have breakfast every day?',
      'Is your routine busy or simple?',
    ],
    preListening: [
      'What activities do people usually do in the morning?',
      'What activities do people usually do at night?',
      'Why is a routine important?',
    ],
    vocabulary: [
      { word: 'wake up', meaning: 'To stop sleeping.', emoji: '⏰' },
      {
        word: 'get out of bed',
        meaning: 'To leave your bed in the morning.',
        emoji: '🛏️',
      },
      {
        word: 'wash my face',
        meaning: 'To clean my face with water.',
        emoji: '💦',
      },
      { word: 'brush my teeth', meaning: 'To clean my teeth.', emoji: '🪥' },
      {
        word: 'have breakfast',
        meaning: 'To eat in the morning.',
        emoji: '🍳',
      },
      { word: 'go to work', meaning: 'To travel to your job.', emoji: '💼' },
      {
        word: 'have lunch',
        meaning: 'To eat in the middle of the day.',
        emoji: '🥗',
      },
      { word: 'go home', meaning: 'To return to your house.', emoji: '🏠' },
      { word: 'go to bed', meaning: 'To lie down and sleep.', emoji: '😴' },
    ],
    expressions: [
      "I wake up at seven o'clock.",
      'I wash my face and brush my teeth.',
      'I have breakfast.',
      "I go to work at nine o'clock.",
      "I have lunch at twelve o'clock.",
      'I go home after work.',
      'I take a shower.',
      'I go to bed at ten thirty.',
    ],
    miniPractice: [
      { prompt: 'I wake up at ______.', answer: "seven o'clock", hint: '7:00' },
      { prompt: 'I brush my ______.', answer: 'teeth', hint: 'in your mouth' },
      {
        prompt: 'I have ______ in the morning.',
        answer: 'breakfast',
        hint: 'morning meal',
      },
      { prompt: 'After work, I go ______.', answer: 'home', hint: "no 'to'" },
      {
        prompt: 'At night, I go to bed at ______.',
        answer: 'ten thirty',
        hint: '10:30',
      },
    ],
    audio: {
      title: 'A1 Audio 02 – My Simple Day',
      description:
        'A person talks about their daily routine from morning to night.',
      script: [
        "Every day, I wake up at seven o'clock. I get out of bed. I wash my face. Then I brush my teeth.",
        'After that, I have breakfast. I usually eat bread and fruit. I drink coffee or water.',
        "In the morning, I go to work. I start work at nine o'clock. At twelve o'clock, I have lunch.",
        'In the afternoon, I work again. After work, I go home. I take a shower. Then I have dinner.',
        'At night, I watch a video or read a book. I go to bed at ten thirty. My day is simple, but I like my routine.',
      ],
      questions: [
        {
          q: '1. What time does the person wake up?',
          options: ["Six o'clock", "Seven o'clock", "Eight o'clock"],
          correctIndex: 1,
        },
        {
          q: '2. What does the person usually eat for breakfast?',
          options: ['Bread and fruit', 'Rice and beans', 'Cake and juice'],
          correctIndex: 0,
        },
        {
          q: '3. What time does the person go to bed?',
          options: ['Nine thirty', "Ten o'clock", 'Ten thirty'],
          correctIndex: 2,
        },
      ],
      checkingQuestions: [
        {
          q: 'What time does the person wake up?',
          a: "The person wakes up at seven o'clock.",
        },
        {
          q: 'What does the person drink in the morning?',
          a: 'Coffee or water.',
        },
        { q: 'What time does the person start work?', a: "At nine o'clock." },
        {
          q: 'Why does the person like their routine?',
          a: 'Because it helps them feel organized.',
        },
      ],
    },
    speakingDiscussion: [
      'What time do you usually wake up?',
      'What do you usually eat for breakfast?',
      'Do you drink coffee in the morning?',
      'What do you usually do after work or school?',
      'What time do you usually go to bed?',
      'Do you like your routine? Why or why not?',
    ],
    followUpPrompts: [
      'What time?',
      'Every day?',
      'In the morning?',
      'At night?',
    ],
    specialActivity: {
      type: 'routine_order',
      title: 'Daily Routine Practice: Put the Routine in Order (1–8)',
      instructions:
        'Click the actions in the correct order from morning (1) to night (8)!',
      scrambledItems: [
        { id: 'r5', text: 'I have lunch.', correctOrder: 5 },
        { id: 'r1', text: 'I wake up.', correctOrder: 1 },
        { id: 'r8', text: 'I go to bed.', correctOrder: 8 },
        { id: 'r2', text: 'I brush my teeth.', correctOrder: 2 },
        { id: 'r4', text: 'I go to work.', correctOrder: 4 },
        { id: 'r7', text: 'I take a shower.', correctOrder: 7 },
        { id: 'r3', text: 'I have breakfast.', correctOrder: 3 },
        { id: 'r6', text: 'I go home.', correctOrder: 6 },
      ],
    },
    finalTask: {
      title: 'My Simple Day',
      instruction: 'Create your own daily routine and present it aloud.',
      fields: [
        {
          key: 'wakeUp',
          label: 'Wake up time',
          placeholder: "e.g., seven o'clock",
        },
        {
          key: 'breakfast',
          label: 'Breakfast',
          placeholder: 'e.g., bread and fruit',
        },
        {
          key: 'workTime',
          label: 'Work/school time',
          placeholder: "e.g., nine o'clock",
        },
        {
          key: 'night',
          label: 'Night activity',
          placeholder: 'e.g., watch a video',
        },
        { key: 'bedtime', label: 'Bedtime', placeholder: 'e.g., ten thirty' },
      ],
      template: (v) =>
        `I wake up at ${v.wakeUp || "seven o'clock"}. I have ${
          v.breakfast || 'bread and fruit'
        } for breakfast. I go to work at ${
          v.workTime || "nine o'clock"
        }. At night, I ${v.night || 'watch a video'}. I go to bed at ${
          v.bedtime || 'ten thirty'
        }.`,
    },
  },
  {
    id: 3,
    levelNumber: 3,
    level: 'A1',
    title: 'Buying Clothes at a Store',
    skillFocus: 'Speaking + Listening',
    iconName: 'ShoppingBag',
    goal: 'Talk about buying clothes at a store, describe colors, sizes, prices, and express simple opinions.',
    rememberTip: 'When shopping, talk about color, size, price, and comfort.',
    warmUp: [
      'Do you like buying clothes?',
      'What clothes do you usually buy?',
      'What is your favorite color?',
      'Do you prefer cheap or expensive clothes?',
    ],
    preListening: [
      'What can you buy in a clothes store?',
      'What colors do you like for clothes?',
      'What is important when buying clothes?',
    ],
    vocabulary: [
      {
        word: 'clothes store',
        meaning: 'A place where people buy clothes.',
        emoji: '🏬',
      },
      {
        word: 'T-shirt',
        meaning: 'A simple shirt, usually with short sleeves.',
        emoji: '👕',
      },
      {
        word: 'jacket',
        meaning: 'A piece of clothing you wear over a shirt.',
        emoji: '🧥',
      },
      {
        word: 'color',
        meaning: 'Red, blue, black, white, green, and others.',
        emoji: '🎨',
      },
      { word: 'size', meaning: 'How big or small clothes are.', emoji: '📏' },
      {
        word: 'medium',
        meaning: 'A middle size. Not small and not large.',
        emoji: 'Ⓜ️',
      },
      {
        word: 'expensive',
        meaning: 'Something that costs a lot of money.',
        emoji: '💸',
      },
      { word: 'comfortable', meaning: 'Easy and nice to wear.', emoji: '✨' },
    ],
    expressions: [
      'I need a new T-shirt.',
      'I see a blue T-shirt.',
      'I like blue. It is my favorite color.',
      'What size is it?',
      'It is medium. Medium is good for me.',
      'The jacket is nice, but it is expensive.',
      'The price is fifteen dollars.',
    ],
    miniPractice: [
      {
        prompt: 'I need a new ______.',
        answer: 'T-shirt',
        hint: 'short-sleeve shirt',
      },
      { prompt: 'I see a ______ T-shirt.', answer: 'blue', hint: 'sky color' },
      {
        prompt: 'Blue is my favorite ______.',
        answer: 'color',
        hint: 'red, blue, black',
      },
      { prompt: 'The size is ______.', answer: 'medium', hint: 'M' },
      {
        prompt: 'The jacket is ______.',
        answer: 'expensive',
        hint: 'costs a lot',
      },
    ],
    audio: {
      title: 'A1 Audio 03 – A New T-Shirt',
      description:
        'A person talks about going to a clothes store and buying a new T-shirt.',
      script: [
        'Today, I go to a clothes store. I need a new T-shirt. The store has many colors.',
        'I see a blue T-shirt. I like blue. It is my favorite color. I look at the size. It is medium. Medium is good for me.',
        'I also see a black jacket. The jacket is nice, but it is expensive. I choose only the blue T-shirt.',
        'The price is fifteen dollars. I pay for the T-shirt. Then I put it in my bag. It is simple, comfortable, and beautiful.',
      ],
      questions: [
        {
          q: '1. What does the person need?',
          options: ['A new T-shirt', 'A new pair of shoes', 'A new bag'],
          correctIndex: 0,
        },
        {
          q: '2. What color is the T-shirt?',
          options: ['Black', 'Blue', 'White'],
          correctIndex: 1,
        },
        {
          q: '3. How much is the T-shirt?',
          options: ['Ten dollars', 'Twelve dollars', 'Fifteen dollars'],
          correctIndex: 2,
        },
      ],
      checkingQuestions: [
        { q: 'Where does the person go?', a: 'To a clothes store.' },
        { q: 'What size is the T-shirt?', a: 'Medium.' },
        {
          q: 'Why does the person not buy the jacket?',
          a: 'Because it is expensive.',
        },
      ],
    },
    speakingDiscussion: [
      'What clothes do you like wearing?',
      'What is your favorite color for clothes?',
      'What size do you usually wear?',
      'Do you like buying clothes online or in a store?',
      'What clothes do you want to buy now?',
    ],
    followUpPrompts: [
      'What color?',
      'What size?',
      'How much is it?',
      'Is it comfortable?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Clothes Store Practice: Match the Word with the Meaning',
      instructions:
        'Click a word on the left, then click its matching meaning on the right.',
      pairs: [
        { id: 'c1', left: '1. T-shirt', right: 'A simple shirt' },
        {
          id: 'c2',
          left: '2. Jacket',
          right: 'A piece of clothing worn over a shirt',
        },
        { id: 'c3', left: '3. Size', right: 'Small, medium, or large' },
        { id: 'c4', left: '4. Price', right: 'How much something costs' },
        { id: 'c5', left: '5. Comfortable', right: 'Easy and nice to wear' },
        { id: 'c6', left: '6. Expensive', right: 'Costs a lot of money' },
      ],
    },
    finalTask: {
      title: 'My New Clothes',
      instruction:
        'Imagine you are buying clothes. Create your shopping choice and speak.',
      fields: [
        { key: 'item', label: 'Clothing item', placeholder: 'e.g., T-shirt' },
        { key: 'color', label: 'Color', placeholder: 'e.g., blue' },
        { key: 'size', label: 'Size', placeholder: 'e.g., medium' },
        { key: 'price', label: 'Price', placeholder: 'e.g., fifteen dollars' },
      ],
      template: (v) =>
        `I need a new ${v.item || 'T-shirt'}. It is ${
          v.color || 'blue'
        }. The size is ${v.size || 'medium'}. The price is ${
          v.price || 'fifteen dollars'
        }. It is very comfortable.`,
    },
  },
  {
    id: 4,
    levelNumber: 4,
    level: 'A1',
    title: 'Asking for Directions in the City',
    skillFocus: 'Speaking + Listening',
    iconName: 'MapPin',
    goal: 'Talk about places in the city and give and understand simple directions using straight, left, right, near, and next to.',
    rememberTip:
      'Use simple direction words: straight, left, right, near, next to.',
    warmUp: [
      'Do you often walk in the city?',
      'Do you use a map on your phone?',
      'What places can you see in your city?',
      'Is it easy or difficult to find places in a new city?',
    ],
    preListening: [
      'What places can you see in a city?',
      'What do you do when you are lost?',
      'What words can help with directions?',
    ],
    vocabulary: [
      {
        word: 'city',
        meaning: 'A large place with streets, buildings, cars, and people.',
        emoji: '🏙️',
      },
      {
        word: 'train station',
        meaning: 'A place where people take trains.',
        emoji: '🚉',
      },
      { word: 'street', meaning: 'A road in a city or town.', emoji: '🛣️' },
      {
        word: 'map',
        meaning: 'A picture that shows places and streets.',
        emoji: '🗺️',
      },
      {
        word: 'supermarket',
        meaning: 'A place where people buy food and other things.',
        emoji: '🛒',
      },
      {
        word: 'park',
        meaning: 'A green place with trees, grass, and space to walk.',
        emoji: '🌳',
      },
      {
        word: 'bank',
        meaning: 'A place where people keep or use money.',
        emoji: '🏦',
      },
      {
        word: 'straight',
        meaning: 'Forward, without turning left or right.',
        emoji: '⬆️',
      },
      { word: 'lost', meaning: 'Not knowing where you are.', emoji: '❓' },
    ],
    expressions: [
      'I want to go to the train station.',
      'I do not know the street.',
      'I look at my phone.',
      'I walk straight.',
      'I turn left.',
      'I turn right.',
      'It is next to a small café.',
      'It is near the bank.',
    ],
    miniPractice: [
      {
        prompt: 'I want to go to the ______.',
        answer: 'train station',
        hint: 'where trains stop',
      },
      { prompt: 'I look at my ______.', answer: 'phone', hint: 'smartphone' },
      { prompt: 'I walk ______.', answer: 'straight', hint: 'forward' },
      {
        prompt: 'Then I turn ______.',
        answer: 'left',
        hint: 'opposite of right',
      },
      {
        prompt: 'The train station is near the ______.',
        answer: 'bank',
        hint: 'money building',
      },
    ],
    audio: {
      title: 'A1 Audio 04 – Looking for the Train Station',
      description:
        'A person is in the city and wants to find the train station.',
      script: [
        'Today, I am in the city. I want to go to the train station. But I do not know the street.',
        'I look at my phone. The map is not clear. I see a big supermarket, a park, and a bank.',
        'I walk straight. Then I turn left. After that, I turn right. Now I see the train station.',
        'It is next to a small café. It is also near the bank. I feel happy because I am not lost now.',
      ],
      questions: [
        {
          q: '1. Where does the person want to go?',
          options: [
            'To the park',
            'To the train station',
            'To the supermarket',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What does the person use?',
          options: ['A phone', 'A book', 'A notebook'],
          correctIndex: 0,
        },
        {
          q: '3. Where is the train station?',
          options: [
            'Next to a small café',
            'Next to a hotel',
            'Next to a school',
          ],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        { q: 'Is the map clear?', a: 'No, the map is not clear.' },
        {
          q: 'What places does the person see?',
          a: 'A supermarket, a park, and a bank.',
        },
        {
          q: 'Why does the person feel happy?',
          a: 'Because they are not lost now.',
        },
      ],
    },
    speakingDiscussion: [
      'What places are near your house?',
      'Do you prefer using a phone map or asking people for directions?',
      'What do you do when you are lost?',
      'Is your city busy or quiet?',
    ],
    followUpPrompts: [
      'Where is it?',
      'Is it near here?',
      'Do I turn left or right?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Directions Practice: Match the Direction with the Meaning',
      instructions:
        'Click a direction expression on the left, then click its meaning on the right.',
      pairs: [
        { id: 'd1', left: '1. Walk straight', right: 'Go forward' },
        { id: 'd2', left: '2. Turn left', right: 'Go to the left side' },
        { id: 'd3', left: '3. Turn right', right: 'Go to the right side' },
        { id: 'd4', left: '4. Near', right: 'Close to something' },
        { id: 'd5', left: '5. Next to', right: 'Beside something' },
        { id: 'd6', left: '6. Lost', right: 'Not knowing where you are' },
      ],
    },
    finalTask: {
      title: 'Finding a Place in the City',
      instruction: 'Choose a place in the city and explain how to get there.',
      fields: [
        {
          key: 'target',
          label: 'Place I want to find',
          placeholder: 'e.g., train station',
        },
        {
          key: 'dir1',
          label: 'Direction 1',
          placeholder: 'e.g., walk straight',
        },
        { key: 'dir2', label: 'Direction 2', placeholder: 'e.g., turn left' },
        {
          key: 'near',
          label: 'The place is near',
          placeholder: 'e.g., the bank',
        },
      ],
      template: (v) =>
        `I want to go to the ${v.target || 'train station'}. I ${
          v.dir1 || 'walk straight'
        }. Then I ${v.dir2 || 'turn left'}. The ${
          v.target || 'train station'
        } is near ${v.near || 'the bank'}.`,
    },
  },
  {
    id: 5,
    levelNumber: 5,
    level: 'A1',
    title: 'Talking About Food You Like',
    skillFocus: 'Speaking + Listening',
    iconName: 'Utensils',
    goal: 'Talk about food preferences and simple meals using I like, I do not like, and I prefer.',
    rememberTip: 'Use I like, I do not like, and I prefer to talk about food.',
    warmUp: [
      'What food do you like?',
      'What do you usually eat for breakfast?',
      'What do you usually eat for lunch?',
      'Do you like pizza?',
    ],
    preListening: [
      'What foods do people usually eat for breakfast?',
      'What foods do people usually eat for lunch?',
      'What food makes you feel happy?',
    ],
    vocabulary: [
      { word: 'bread', meaning: 'A common food made with flour.', emoji: '🍞' },
      {
        word: 'eggs',
        meaning: 'A food that often comes from chickens.',
        emoji: '🥚',
      },
      {
        word: 'fruit',
        meaning: 'Sweet food from plants, like apples and bananas.',
        emoji: '🍎',
      },
      { word: 'chicken', meaning: 'A common type of meat.', emoji: '🍗' },
      { word: 'salad', meaning: 'A mix of vegetables.', emoji: '🥗' },
      {
        word: 'rice',
        meaning: 'Small white grains often eaten with meals.',
        emoji: '🍚',
      },
      {
        word: 'beans',
        meaning: 'Small seeds often eaten with rice.',
        emoji: '🫘',
      },
      {
        word: 'pizza',
        meaning: 'A popular food with bread, sauce, cheese, and toppings.',
        emoji: '🍕',
      },
      {
        word: 'spicy',
        meaning: 'Food with a strong, hot flavor.',
        emoji: '🌶️',
      },
    ],
    expressions: [
      'I like many kinds of food.',
      'For breakfast, I like bread and eggs.',
      'For lunch, I eat rice and beans.',
      'Pizza is my favorite food.',
      'I do not like spicy food.',
      'I prefer simple food.',
      'I drink a lot of water.',
    ],
    miniPractice: [
      {
        prompt: 'For breakfast, I like ______.',
        answer: 'bread and eggs',
        hint: 'morning foods',
      },
      {
        prompt: 'For lunch, I usually eat ______.',
        answer: 'rice and beans',
        hint: 'classic lunch',
      },
      {
        prompt: 'Pizza is my favorite ______.',
        answer: 'food',
        hint: 'something you eat',
      },
      {
        prompt: 'I do not like very ______ food.',
        answer: 'spicy',
        hint: 'hot flavor',
      },
      {
        prompt: 'I drink a lot of ______.',
        answer: 'water',
        hint: 'healthy drink',
      },
    ],
    audio: {
      title: 'A1 Audio 05 – My Favorite Food',
      description:
        'A person talks about the food they like, their meals, and their favorite food.',
      script: [
        'I like many kinds of food. For breakfast, I like bread, eggs, and fruit. I also like coffee in the morning.',
        'For lunch, I usually eat rice, beans, chicken, and salad. Pizza is my favorite food on the weekend.',
        'I do not like very spicy food. I prefer simple food. I drink a lot of water. Good food makes me feel happy.',
      ],
      questions: [
        {
          q: '1. What does the person like for breakfast?',
          options: [
            'Bread, eggs, and fruit',
            'Rice, beans, and chicken',
            'Pizza and cake',
          ],
          correctIndex: 0,
        },
        {
          q: "2. What is the person's favorite food on the weekend?",
          options: ['Salad', 'Pizza', 'Eggs'],
          correctIndex: 1,
        },
        {
          q: '3. What does the person not like?',
          options: ['Very spicy food', 'Chocolate cake', 'Juice'],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'What does the person usually eat for lunch?',
          a: 'Rice, beans, chicken, and salad.',
        },
        {
          q: 'Why is food important to the person?',
          a: 'Because good food makes the person feel happy.',
        },
      ],
    },
    speakingDiscussion: [
      'What is your favorite food?',
      'What do you usually eat for breakfast and lunch?',
      'Do you like spicy food?',
      'Who do you like eating with?',
    ],
    followUpPrompts: [
      'What food do you like?',
      'Do you like spicy food?',
      'Why do you like it?',
    ],
    specialActivity: {
      type: 'food_likes',
      title: 'Food Preferences Practice: Like (L) or Do Not Like (D)',
      instructions:
        'Toggle L (Like) or D (Do Not Like) for each food, then say complete sentences aloud!',
      foods: [
        'bread',
        'eggs',
        'chicken',
        'salad',
        'fruit',
        'pizza',
        'rice',
        'spicy food',
        'chocolate',
        'beans',
        'cake',
      ],
    },
    finalTask: {
      title: 'My Favorite Meal',
      instruction: 'Create your favorite meal plan and present it aloud.',
      fields: [
        {
          key: 'breakfast',
          label: 'Breakfast food',
          placeholder: 'e.g., bread and fruit',
        },
        {
          key: 'lunch',
          label: 'Lunch food',
          placeholder: 'e.g., rice, beans, and chicken',
        },
        {
          key: 'weekend',
          label: 'Favorite weekend food',
          placeholder: 'e.g., pizza',
        },
        {
          key: 'dislike',
          label: 'Food I do not like',
          placeholder: 'e.g., spicy food',
        },
      ],
      template: (v) =>
        `For breakfast, I like ${
          v.breakfast || 'bread and fruit'
        }. For lunch, I eat ${
          v.lunch || 'rice, beans, and chicken'
        }. On the weekend, I like ${v.weekend || 'pizza'}. I do not like ${
          v.dislike || 'spicy food'
        }.`,
    },
  },
  {
    id: 6,
    levelNumber: 6,
    level: 'A1',
    title: 'Making Weekend Plans',
    skillFocus: 'Speaking + Listening',
    iconName: 'Calendar',
    goal: 'Talk about simple weekend plans using I want to + verb and basic weekend time expressions.',
    rememberTip: 'Use I want to + verb to talk about plans.',
    warmUp: [
      'Do you like weekends?',
      'What do you usually do on Saturday?',
      'What do you usually do on Sunday?',
      'Do you prefer busy weekends or quiet weekends?',
    ],
    preListening: [
      'What activities can people do on the weekend?',
      'Where can people go on Saturday?',
      'Who can people visit on Sunday?',
    ],
    vocabulary: [
      { word: 'weekend', meaning: 'Saturday and Sunday.', emoji: '🗓️' },
      { word: 'relax', meaning: 'To rest and feel calm.', emoji: '😌' },
      { word: 'Saturday', meaning: 'The day after Friday.', emoji: '6️⃣' },
      { word: 'Sunday', meaning: 'The day after Saturday.', emoji: '7️⃣' },
      {
        word: 'sleep more',
        meaning: 'To sleep longer than usual.',
        emoji: '🛌',
      },
      {
        word: 'meet a friend',
        meaning: 'To see and spend time with a friend.',
        emoji: '🤝',
      },
      {
        word: 'watch a movie',
        meaning: 'To see a film on TV, online, or at the cinema.',
        emoji: '🎬',
      },
      {
        word: 'visit family',
        meaning: 'To go and see people in your family.',
        emoji: '👨‍👩‍👧‍👦',
      },
    ],
    expressions: [
      'This weekend, I want to relax.',
      'On Saturday morning, I want to sleep more.',
      'I want to go to the park.',
      'I want to meet my friend.',
      'I want to watch a movie at home.',
      'On Sunday, I want to visit my family.',
    ],
    miniPractice: [
      {
        prompt: 'This weekend, I want to ______.',
        answer: 'relax',
        hint: 'rest and feel calm',
      },
      {
        prompt: 'On Saturday morning, I want to ______ more.',
        answer: 'sleep',
        hint: 'rest in bed',
      },
      {
        prompt: 'After breakfast, I want to go to the ______.',
        answer: 'park',
        hint: 'green place',
      },
      {
        prompt: 'In the afternoon, I want to meet my ______.',
        answer: 'friend',
        hint: 'someone you like',
      },
      {
        prompt: 'On Sunday, I want to visit my ______.',
        answer: 'family',
        hint: 'parents, siblings',
      },
    ],
    audio: {
      title: 'A1 Audio 06 – My Weekend Plan',
      description: 'A person talks about simple plans for Saturday and Sunday.',
      script: [
        'This weekend, I want to relax. On Saturday morning, I want to sleep a little more. Then I want to have a good breakfast.',
        'After breakfast, I want to go to the park. In the afternoon, I want to meet my friend. We want to go to a café.',
        'On Saturday night, I want to watch a movie at home. On Sunday, I want to visit my family. I like simple weekends.',
      ],
      questions: [
        {
          q: '1. What does the person want to do this weekend?',
          options: ['Work a lot', 'Relax', 'Travel to another country'],
          correctIndex: 1,
        },
        {
          q: '2. Where does the person want to go after breakfast?',
          options: [
            'To the park',
            'To the supermarket',
            'To the train station',
          ],
          correctIndex: 0,
        },
        {
          q: '3. Who does the person want to visit on Sunday?',
          options: ['A teacher', 'A friend', 'Family'],
          correctIndex: 2,
        },
      ],
      checkingQuestions: [
        {
          q: 'What does the person want to do on Saturday night?',
          a: 'Watch a movie at home.',
        },
        {
          q: 'Why does the person like simple weekends?',
          a: 'Because they can rest, eat good food, and talk to people they like.',
        },
      ],
    },
    speakingDiscussion: [
      'What do you want to do this weekend?',
      'Do you usually meet friends on the weekend?',
      'Do you visit family on Sunday?',
      'What is your perfect weekend?',
    ],
    followUpPrompts: [
      'What do you want to do?',
      'On Saturday?',
      'On Sunday?',
      'With who?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Weekend Plans Practice: Match the Time with the Activity',
      instructions:
        'Click a time on the left, then click the matching activity on the right.',
      pairs: [
        { id: 'w1', left: '1. Saturday morning', right: 'Sleep more' },
        { id: 'w2', left: '2. After breakfast', right: 'Go to the park' },
        { id: 'w3', left: '3. Afternoon', right: 'Meet a friend' },
        { id: 'w4', left: '4. Saturday night', right: 'Watch a movie at home' },
        { id: 'w5', left: '5. Sunday', right: 'Visit family' },
        { id: 'w6', left: '6. Weekend', right: 'Relax' },
      ],
    },
    finalTask: {
      title: 'My Weekend Plan',
      instruction: 'Create your weekend plan and talk about it.',
      fields: [
        {
          key: 'satMorning',
          label: 'Saturday morning',
          placeholder: 'e.g., sleep more',
        },
        {
          key: 'afterBreakfast',
          label: 'After breakfast',
          placeholder: 'e.g., go to the park',
        },
        {
          key: 'afternoon',
          label: 'Afternoon',
          placeholder: 'e.g., meet my friend',
        },
        {
          key: 'sunday',
          label: 'Sunday',
          placeholder: 'e.g., visit my family',
        },
      ],
      template: (v) =>
        `This weekend, I want to relax. On Saturday morning, I want to ${
          v.satMorning || 'sleep more'
        }. After breakfast, I want to ${
          v.afterBreakfast || 'go to the park'
        }. In the afternoon, I want to ${
          v.afternoon || 'meet my friend'
        }. On Sunday, I want to ${v.sunday || 'visit my family'}.`,
    },
  },
  {
    id: 7,
    levelNumber: 7,
    level: 'A1',
    title: 'At the Supermarket',
    skillFocus: 'Speaking + Listening',
    iconName: 'ShoppingCart',
    goal: 'Talk about shopping at the supermarket, use food vocabulary, quantities, prices, and a simple shopping list.',
    rememberTip: 'Use I need + noun to talk about things you want to buy.',
    warmUp: [
      'Do you like going to the supermarket?',
      'What do you usually buy at the supermarket?',
      'Do you use a shopping list?',
      'What food do you always have at home?',
    ],
    preListening: [
      'What can people buy at the supermarket?',
      'Why is a shopping list useful?',
      'What foods are cheap or expensive in your city?',
    ],
    vocabulary: [
      {
        word: 'supermarket',
        meaning: 'A place where people buy food and other things.',
        emoji: '🏪',
      },
      {
        word: 'shopping list',
        meaning: 'A list of things you need to buy.',
        emoji: '📝',
      },
      {
        word: 'milk',
        meaning: 'A white drink that often comes from cows.',
        emoji: '🥛',
      },
      {
        word: 'apples',
        meaning: 'A round fruit. It can be red, green, or yellow.',
        emoji: '🍎',
      },
      { word: 'bananas', meaning: 'A long yellow fruit.', emoji: '🍌' },
      {
        word: 'basket',
        meaning: 'A small container used to carry things in a store.',
        emoji: '🧺',
      },
      {
        word: 'cheap',
        meaning: 'Something that does not cost a lot of money.',
        emoji: '🏷️',
      },
    ],
    expressions: [
      'I go to the supermarket.',
      'I have a shopping list.',
      'I need milk, bread, eggs, rice, and apples.',
      'First, I get a basket.',
      'I buy four apples and two bananas.',
      'Some things are cheap, and some things are expensive.',
    ],
    miniPractice: [
      {
        prompt: 'I go to the ______.',
        answer: 'supermarket',
        hint: 'grocery store',
      },
      {
        prompt: 'I have a shopping ______.',
        answer: 'list',
        hint: 'written items',
      },
      {
        prompt: 'I need milk, bread, and ______.',
        answer: 'eggs',
        hint: 'from chickens',
      },
      {
        prompt: 'First, I get a ______.',
        answer: 'basket',
        hint: 'to carry items',
      },
      { prompt: 'Some things are ______.', answer: 'cheap', hint: 'low price' },
    ],
    audio: {
      title: 'A1 Audio 07 – My Shopping List',
      description:
        'A person talks about going to the supermarket with a shopping list.',
      script: [
        'Today, I go to the supermarket. I have a shopping list. I need milk, bread, eggs, rice, and apples.',
        'First, I get a basket. Then I go to the fruit section. I buy four apples and two bananas.',
        'I do not buy chocolate today. I want chocolate, but I do not need it. A shopping list helps me save time and money.',
      ],
      questions: [
        {
          q: '1. What does the person have?',
          options: ['A shopping list', 'A map', 'A menu'],
          correctIndex: 0,
        },
        {
          q: '2. What fruit does the person buy?',
          options: [
            'Four apples and two bananas',
            'Two apples and four bananas',
            'Four oranges',
          ],
          correctIndex: 0,
        },
        {
          q: '3. What does the person not buy?',
          options: ['Rice', 'Chocolate', 'Milk'],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why does the person like using a shopping list?',
          a: 'Because it helps save time and money.',
        },
      ],
    },
    speakingDiscussion: [
      'What do you usually buy at the supermarket?',
      'Do you compare prices at the supermarket?',
      'What food is cheap or expensive in your city?',
      'Do you buy only what you need?',
    ],
    followUpPrompts: [
      'What do you need?',
      'How many?',
      'Is it cheap or expensive?',
    ],
    specialActivity: {
      type: 'shopping_list',
      title: 'Shopping List Practice: Choose What You Need & Quantities',
      instructions:
        'Adjust the quantities for your shopping list and read your sentences aloud!',
      items: [
        'Milk',
        'Bread',
        'Eggs',
        'Rice',
        'Apples',
        'Bananas',
        'Chocolate',
        'Water',
      ],
    },
    finalTask: {
      title: 'My Supermarket Trip',
      instruction: 'Create your supermarket trip and present it aloud.',
      fields: [
        {
          key: 'need',
          label: 'Things I need',
          placeholder: 'e.g., milk, bread, eggs, and apples',
        },
        {
          key: 'fruit',
          label: 'Fruit I want to buy',
          placeholder: 'e.g., four apples',
        },
        {
          key: 'notNeed',
          label: 'Something I do not need',
          placeholder: 'e.g., chocolate',
        },
      ],
      template: (v) =>
        `Today, I go to the supermarket. I have a shopping list. I need ${
          v.need || 'milk, bread, eggs, and apples'
        }. I buy ${v.fruit || 'four apples'}. I do not need ${
          v.notNeed || 'chocolate'
        } today.`,
    },
  },
  {
    id: 8,
    levelNumber: 8,
    level: 'A1',
    title: 'Talking About Family and Friends',
    skillFocus: 'Speaking + Listening',
    iconName: 'Heart',
    goal: 'Talk about family and friends, describe people with simple adjectives, and say what people like doing.',
    rememberTip:
      'Use simple adjectives to describe people: kind, funny, active, friendly, and smart.',
    warmUp: [
      'Do you have a big family or a small family?',
      'Who do you live with?',
      'Do you have a best friend?',
      'What do you like doing with your family or friends?',
    ],
    preListening: [
      'What words can describe people in your family?',
      'What activities can families do together?',
      'Why are friends important?',
    ],
    vocabulary: [
      {
        word: 'family',
        meaning:
          'People related to you, like mother, father, brother, or sister.',
        emoji: '👨‍👩‍👧‍👦',
      },
      { word: 'mother', meaning: 'Your female parent.', emoji: '👩' },
      { word: 'father', meaning: 'Your male parent.', emoji: '👨' },
      {
        word: 'brother',
        meaning: 'A boy or man with the same parents as you.',
        emoji: '👦',
      },
      { word: 'best friend', meaning: 'A very close friend.', emoji: '👯' },
      {
        word: 'kind',
        meaning: 'Nice and helpful to other people.',
        emoji: '💛',
      },
      {
        word: 'funny',
        meaning: 'A person or thing that makes people laugh.',
        emoji: '😄',
      },
      {
        word: 'active',
        meaning: 'A person who likes moving and doing things.',
        emoji: '🏃',
      },
      {
        word: 'smart',
        meaning: 'A person who learns and understands things well.',
        emoji: '🧠',
      },
    ],
    expressions: [
      'I have a small family.',
      'My mother is kind.',
      'My father is funny.',
      'My brother is very active.',
      'My best friend is Ana.',
      'She is friendly and smart.',
      'Family is important to me.',
    ],
    miniPractice: [
      { prompt: 'I have a small ______.', answer: 'family', hint: 'relatives' },
      {
        prompt: 'My mother is ______.',
        answer: 'kind',
        hint: 'nice and helpful',
      },
      {
        prompt: 'My father is ______.',
        answer: 'funny',
        hint: 'makes people laugh',
      },
      { prompt: 'I have one ______.', answer: 'brother', hint: 'male sibling' },
      {
        prompt: 'My best friend is ______ and smart.',
        answer: 'friendly',
        hint: 'nice to talk to',
      },
    ],
    audio: {
      title: 'A1 Audio 08 – People I Love',
      description:
        'A person talks about their family, their best friend, and the people they love.',
      script: [
        'I have a small family. My mother is kind. She likes cooking and talking. My father is funny. He likes watching movies.',
        'I have one brother. He is very active. He likes sports and music. My best friend is Ana. She is friendly and smart.',
        'We like going to cafés together. I am thankful for my family and friends.',
      ],
      questions: [
        {
          q: '1. What kind of family does the person have?',
          options: ['A small family', 'A big family', 'No family'],
          correctIndex: 0,
        },
        {
          q: "2. What does the person's father like?",
          options: ['Cooking', 'Watching movies', 'Going to cafés'],
          correctIndex: 1,
        },
        {
          q: "3. What is the person's best friend's name?",
          options: ['Ana', 'Maria', 'Julia'],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        { q: "What does the person's brother like?", a: 'Sports and music.' },
        {
          q: 'Why are family and friends important?',
          a: 'Because they help and celebrate with the person.',
        },
      ],
    },
    speakingDiscussion: [
      'Who is in your family?',
      'What is your mother or father like?',
      'Who is your best friend?',
      'What do you like doing with your friends?',
    ],
    followUpPrompts: [
      'Who is this person?',
      'What is he or she like?',
      'What do you like doing together?',
    ],
    specialActivity: {
      type: 'matching',
      title:
        'People Description Practice: Match the Adjective with the Meaning',
      instructions:
        'Click an adjective on the left, then click its meaning on the right.',
      pairs: [
        { id: 'p1', left: '1. Kind', right: 'Nice and helpful' },
        { id: 'p2', left: '2. Funny', right: 'Makes people laugh' },
        { id: 'p3', left: '3. Active', right: 'Likes moving and doing things' },
        { id: 'p4', left: '4. Friendly', right: 'Nice and easy to talk to' },
        {
          id: 'p5',
          left: '5. Smart',
          right: 'Learns and understands things well',
        },
        {
          id: 'p6',
          left: '6. Thankful',
          right: 'Happy because you have something good',
        },
      ],
    },
    finalTask: {
      title: 'People I Love',
      instruction:
        'Choose one person in your family and one friend, then talk about them.',
      fields: [
        {
          key: 'familyRole',
          label: 'Family person',
          placeholder: 'e.g., My mother',
        },
        {
          key: 'familyAdj',
          label: 'This person is',
          placeholder: 'e.g., kind',
        },
        { key: 'friendName', label: 'Friend', placeholder: 'e.g., Ana' },
        {
          key: 'weLike',
          label: 'We like',
          placeholder: 'e.g., going to cafés together',
        },
      ],
      template: (v) =>
        `${v.familyRole || 'My mother'} is ${
          v.familyAdj || 'kind'
        }. My best friend is ${v.friendName || 'Ana'}. We like ${
          v.weLike || 'going to cafés together'
        }.`,
    },
  },
  {
    id: 9,
    levelNumber: 9,
    level: 'A1',
    title: 'My Hotel Room',
    skillFocus: 'Speaking + Listening',
    iconName: 'Building',
    goal: 'Describe a hotel, its location, and a hotel room using There is to talk about things in a room.',
    rememberTip:
      'Use There is to talk about one thing in a room. Example: There is a bed.',
    warmUp: [
      'Do you like staying at hotels?',
      'When do people stay at a hotel?',
      'What things can you find in a hotel room?',
      'Do you prefer a big room or a small room?',
    ],
    preListening: [
      'What can you see near a hotel?',
      'What objects can you find in a hotel room?',
      'What makes a hotel room good?',
    ],
    vocabulary: [
      {
        word: 'hotel',
        meaning: 'A place where people sleep when they travel.',
        emoji: '🏨',
      },
      { word: 'room', meaning: 'A space inside a building.', emoji: '🚪' },
      {
        word: 'city center',
        meaning: 'The central part of a city.',
        emoji: '🏙️',
      },
      {
        word: 'second floor',
        meaning: 'The floor above the first floor.',
        emoji: '2️⃣',
      },
      { word: 'bed', meaning: 'A place where people sleep.', emoji: '🛏️' },
      {
        word: 'desk',
        meaning: 'A table used for writing or working.',
        emoji: '🖥️',
      },
      {
        word: 'bathroom',
        meaning: 'A room with a toilet, sink, and shower.',
        emoji: '🚿',
      },
      {
        word: 'window',
        meaning: 'An opening where you can see outside.',
        emoji: '🪟',
      },
    ],
    expressions: [
      'Today, I arrive at a hotel.',
      'The hotel is in the city center.',
      'My room is on the second floor.',
      'The room is small, but comfortable.',
      'There is a bed and a desk.',
      'There is a bathroom.',
      'I like the hotel because it is clean and quiet.',
    ],
    miniPractice: [
      {
        prompt: 'Today, I arrive at a ______.',
        answer: 'hotel',
        hint: 'travel accommodation',
      },
      {
        prompt: 'The hotel is in the city ______.',
        answer: 'center',
        hint: 'middle of the city',
      },
      {
        prompt: 'I have a room for one ______.',
        answer: 'night',
        hint: 'evening to morning',
      },
      {
        prompt: 'My room is on the second ______.',
        answer: 'floor',
        hint: 'building level',
      },
      {
        prompt: 'The room is small, but ______.',
        answer: 'comfortable',
        hint: 'nice to stay in',
      },
    ],
    audio: {
      title: 'A1 Audio 09 – My Hotel Room',
      description:
        'A person talks about arriving at a hotel and describing their hotel room.',
      script: [
        'Today, I arrive at a hotel. The hotel is in the city center. It is near restaurants, stores, and a park.',
        'I have a room for one night. My room is on the second floor. The room is small, but comfortable.',
        'There is a bed, a desk, a chair, and a bathroom. From the window, I can see the street. I like the hotel because it is clean and quiet.',
      ],
      questions: [
        {
          q: '1. Where is the hotel?',
          options: [
            'In the city center',
            'Near the beach',
            'In a small village',
          ],
          correctIndex: 0,
        },
        {
          q: '2. What floor is the room on?',
          options: ['The first floor', 'The second floor', 'The third floor'],
          correctIndex: 1,
        },
        {
          q: '3. Why does the person like the hotel?',
          options: [
            'Because it is big',
            'Because it is clean and quiet',
            'Because it is noisy',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What can the person see from the window?',
          a: 'The person can see the street.',
        },
      ],
    },
    speakingDiscussion: [
      'What do you need in a hotel room?',
      'Is a clean room important to you?',
      'What can you see from your bedroom window?',
      'What is your ideal hotel room?',
    ],
    followUpPrompts: [
      'Where is the hotel?',
      'What floor is it on?',
      'What is in the room?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Hotel Room Practice: Match the Word with the Meaning',
      instructions:
        'Click a hotel word on the left, then click its meaning on the right.',
      pairs: [
        {
          id: 'h1',
          left: '1. Hotel',
          right: 'A place where people stay when they travel',
        },
        { id: 'h2', left: '2. Room', right: 'A space inside a building' },
        { id: 'h3', left: '3. Bed', right: 'A place where people sleep' },
        {
          id: 'h4',
          left: '4. Desk',
          right: 'A table used for writing or working',
        },
        {
          id: 'h5',
          left: '5. Bathroom',
          right: 'A room with a toilet, sink, and shower',
        },
        {
          id: 'h6',
          left: '6. Window',
          right: 'An opening where you can see outside',
        },
      ],
    },
    finalTask: {
      title: 'My Hotel Room',
      instruction:
        'Imagine you are staying at a hotel. Describe your room aloud.',
      fields: [
        {
          key: 'location',
          label: 'Hotel location',
          placeholder: 'e.g., the city center',
        },
        { key: 'floor', label: 'Floor', placeholder: 'e.g., second' },
        { key: 'item1', label: 'There is a', placeholder: 'e.g., bed' },
        {
          key: 'window',
          label: 'From the window, I can see',
          placeholder: 'e.g., the street',
        },
      ],
      template: (v) =>
        `The hotel is in ${
          v.location || 'the city center'
        }. My room is on the ${v.floor || 'second'} floor. There is a ${
          v.item1 || 'bed'
        }. From the window, I can see ${v.window || 'the street'}.`,
    },
  },
  {
    id: 10,
    levelNumber: 10,
    level: 'A1',
    title: 'Going to the Doctor: Simple Problems',
    skillFocus: 'Speaking + Listening',
    iconName: 'Stethoscope',
    goal: 'Talk about simple health problems, say how you feel, and understand simple advice from a doctor.',
    rememberTip:
      'Use I have for health problems (I have a headache) and I feel for states (I feel tired).',
    warmUp: [
      'Do you often feel tired?',
      'What do you do when you have a headache?',
      'Do you drink water when you feel sick?',
      'Is going to the doctor easy or difficult for you?',
    ],
    preListening: [
      'What simple health problems can people have?',
      'What can people do when they feel sick?',
      'What advice can a doctor give?',
    ],
    vocabulary: [
      {
        word: 'doctor',
        meaning: 'A person who helps sick people.',
        emoji: '🩺',
      },
      { word: 'sick', meaning: 'Not feeling well.', emoji: '🤒' },
      { word: 'headache', meaning: 'Pain in your head.', emoji: '🤕' },
      { word: 'tired', meaning: 'Needing rest or sleep.', emoji: '🥱' },
      { word: 'sore throat', meaning: 'Pain in your throat.', emoji: '🧣' },
      { word: 'rest', meaning: 'To stop working and relax.', emoji: '🛋️' },
      {
        word: 'medicine',
        meaning: 'Something you take to feel better.',
        emoji: '💊',
      },
      { word: 'better', meaning: 'Feeling good again.', emoji: '🙂' },
    ],
    expressions: [
      'I do not feel very well.',
      'I have a headache.',
      'I feel tired.',
      'I have a sore throat.',
      'I drink water and I need rest.',
      'I can take medicine.',
      'I feel a little better.',
    ],
    miniPractice: [
      { prompt: 'I do not feel very ______.', answer: 'well', hint: 'healthy' },
      { prompt: 'I have a ______.', answer: 'headache', hint: 'pain in head' },
      {
        prompt: 'My throat ______ a little.',
        answer: 'hurts',
        hint: 'has pain',
      },
      { prompt: 'I need to drink ______.', answer: 'water', hint: 'liquid' },
      {
        prompt: 'I feel a little ______.',
        answer: 'better',
        hint: 'improving',
      },
    ],
    audio: {
      title: "A1 Audio 10 – I Don't Feel Very Well",
      description:
        'A person talks about feeling sick, going to the doctor, and resting at home.',
      script: [
        'Today, I do not feel very well. I have a headache. I also feel tired. My throat hurts a little.',
        'So I go to the doctor. The doctor says I need rest. I also need to drink water. I can take medicine if I need it.',
        'I go home and sleep. After some hours, I feel a little better.',
      ],
      questions: [
        {
          q: '1. What problem does the person have?',
          options: [
            'A headache and a sore throat',
            'A broken arm',
            'A stomachache',
          ],
          correctIndex: 0,
        },
        {
          q: '2. What does the doctor say the person needs?',
          options: ['More work', 'Rest and water', 'A new phone'],
          correctIndex: 1,
        },
        {
          q: '3. How does the person feel after some hours?',
          options: ['A little better', 'Very angry', 'Very hungry'],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'What does the person do at home?',
          a: 'The person goes home and sleeps.',
        },
      ],
    },
    speakingDiscussion: [
      'What do you do when you feel tired?',
      'What do you do when you have a headache?',
      'What helps you feel better when you are sick?',
      'Do you prefer medicine or rest first?',
    ],
    followUpPrompts: [
      'What is the problem?',
      'Do you need rest?',
      'Do you feel better now?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Health Problems Practice: Match the Word with the Meaning',
      instructions:
        'Click a health word on the left, then click its meaning on the right.',
      pairs: [
        {
          id: 'm1',
          left: '1. Doctor',
          right: 'A person who helps sick people',
        },
        { id: 'm2', left: '2. Sick', right: 'Not feeling well' },
        { id: 'm3', left: '3. Headache', right: 'Pain in your head' },
        { id: 'm4', left: '4. Tired', right: 'Needing rest or sleep' },
        { id: 'm5', left: '5. Sore throat', right: 'Pain in your throat' },
        {
          id: 'm6',
          left: '6. Medicine',
          right: 'Something you take to feel better',
        },
      ],
    },
    finalTask: {
      title: "I Don't Feel Very Well",
      instruction:
        'Imagine you do not feel well. Describe your problem and what you need.',
      fields: [
        { key: 'prob1', label: 'Problem 1', placeholder: 'e.g., a headache' },
        { key: 'drink', label: 'What I drink', placeholder: 'e.g., water' },
        { key: 'need', label: 'What I need', placeholder: 'e.g., rest' },
      ],
      template: (v) =>
        `I do not feel very well. I have ${v.prob1 || 'a headache'}. I drink ${
          v.drink || 'water'
        }. I need ${v.need || 'rest'}.`,
    },
  },

  // ======================== LEVEL A2 (LESSONS 11–20) ========================
  {
    id: 11,
    levelNumber: 1,
    level: 'A2',
    title: 'My Daily Routine (A2)',
    skillFocus: 'Speaking + Listening',
    iconName: 'Clock',
    goal: "Describe daily habits and time expressions, and compare your routine with Anna's day.",
    rememberTip:
      "Use frequency words like usually and sometimes: I usually wake up at 7 o'clock.",
    warmUp: [
      'What time do you usually wake up?',
      'What do you usually have for breakfast?',
      'What do you do in the afternoon?',
      'What do you do before bed?',
    ],
    preListening: [
      'How does a simple routine help people stay organized?',
      'What do you do to relax after dinner?',
    ],
    vocabulary: [
      {
        word: 'take a short break',
        meaning: 'To rest for a little time.',
        emoji: '☕',
      },
      {
        word: 'go for a walk',
        meaning: 'To walk outside for exercise or fresh air.',
        emoji: '🚶',
      },
      { word: 'have dinner', meaning: 'To eat the evening meal.', emoji: '🍽️' },
      {
        word: 'watch a series',
        meaning: 'To watch episodes of a TV show.',
        emoji: '📺',
      },
      { word: 'organized', meaning: 'Neat and with a plan.', emoji: '📋' },
      {
        word: 'check my phone',
        meaning: 'To look at messages or notifications on your phone.',
        emoji: '📱',
      },
    ],
    expressions: [
      "I usually wake up at 7 o'clock in the morning.",
      'First, I check my phone and get out of bed.',
      'In the afternoon, I have lunch and take a short break.',
      'Sometimes I go for a walk or listen to music.',
      'After dinner, I watch a series or read a book.',
      'It helps me feel organized during the day.',
    ],
    miniPractice: [
      {
        prompt: 'Anna usually wakes up at ______ in the morning.',
        answer: "7 o'clock",
        hint: 'seven',
      },
      {
        prompt: 'First, she ______ her phone and gets out of bed.',
        answer: 'checks',
        hint: 'looks at',
      },
      {
        prompt: 'For breakfast, she usually has coffee, bread, and ______.',
        answer: 'fruit',
        hint: 'apples, bananas',
      },
      {
        prompt: 'In the afternoon, she has lunch and takes a short ______.',
        answer: 'break',
        hint: 'rest',
      },
      {
        prompt: "She usually goes to bed at around ______ o'clock.",
        answer: 'eleven',
        hint: '11',
      },
    ],
    audio: {
      title: 'A2 Audio 01 – My Daily Routine',
      description:
        'Anna describes her daily routine from morning until bedtime.',
      script: [
        "Hello! My name is Anna and today I want to talk about my daily routine. I usually wake up at 7 o'clock in the morning.",
        'First, I check my phone and get out of bed. Then, I take a shower and have breakfast. For breakfast, I usually have coffee, bread, and fruit.',
        'After breakfast, I start working or studying. In the afternoon, I have lunch and take a short break. Sometimes I go for a walk or listen to music.',
        "In the evening, I have dinner with my family. After dinner, I watch a series, read a book, or talk to my friends. I usually go to bed at around 11 o'clock.",
        'My routine is simple, but I like it. It helps me feel organized during the day.',
      ],
      questions: [
        {
          q: '1. What time does Anna usually wake up?',
          options: ["6 o'clock", "7 o'clock", "8 o'clock"],
          correctIndex: 1,
        },
        {
          q: '2. What does Anna have for breakfast?',
          options: [
            'Coffee, bread, and fruit',
            'Eggs, bacon, and juice',
            'Cereal and milk',
          ],
          correctIndex: 0,
        },
        {
          q: '3. What does Anna do in the afternoon?',
          options: [
            'She goes to the gym',
            'She has lunch and takes a short break',
            'She watches a series',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What does Anna do after dinner?',
          a: 'She watches a series, reads a book, or talks to her friends.',
        },
        {
          q: 'Why does Anna like her routine?',
          a: 'Because it helps her feel organized during the day.',
        },
      ],
    },
    speakingDiscussion: [
      "Is your routine similar to or different from Anna's?",
      'What part of your routine do you like most?',
      'What helps you feel organized during the day?',
      'Do you prefer waking up early or staying up late?',
    ],
    followUpPrompts: [
      'What is the same?',
      'What is different?',
      'Why do you enjoy that part?',
    ],
    specialActivity: {
      type: 'routine_order',
      title: "Put Anna's Activities in Order (1–6)",
      instructions:
        "Click the activities in chronological order according to Anna's day!",
      scrambledItems: [
        { id: 'a2r4', text: 'have dinner', correctOrder: 4 },
        { id: 'a2r1', text: 'take a shower', correctOrder: 1 },
        { id: 'a2r6', text: 'go to bed', correctOrder: 6 },
        { id: 'a2r3', text: 'go for a walk', correctOrder: 3 },
        { id: 'a2r2', text: 'have breakfast', correctOrder: 2 },
        { id: 'a2r5', text: 'watch a series', correctOrder: 5 },
      ],
    },
    finalTask: {
      title: 'Compare My Routine with Anna',
      instruction:
        'Describe your daily routine using A2 frequency expressions.',
      fields: [
        {
          key: 'morning',
          label: 'Morning habit',
          placeholder: 'e.g., wake up at 7:30 and drink coffee',
        },
        {
          key: 'afternoon',
          label: 'Afternoon break',
          placeholder: 'e.g., go for a walk or listen to music',
        },
        {
          key: 'evening',
          label: 'Evening activity',
          placeholder: 'e.g., have dinner with my family and watch a series',
        },
      ],
      template: (v) =>
        `In the morning, I usually ${
          v.morning || 'wake up at 7:30 and drink coffee'
        }. In the afternoon, I take a short break and ${
          v.afternoon || 'go for a walk'
        }. In the evening, I ${v.evening || 'have dinner with my family'}.`,
    },
  },
  {
    id: 12,
    levelNumber: 2,
    level: 'A2',
    title: 'Talking About Food and Drinks (A2)',
    skillFocus: 'Speaking + Listening',
    iconName: 'Utensils',
    goal: 'Talk about favorite foods, healthy eating habits, and sharing meals at restaurants with friends.',
    rememberTip:
      'Give reasons with because: My favorite food is pasta because it is easy to make and delicious.',
    warmUp: [
      'What is your favorite food and why?',
      'What do you usually drink for breakfast?',
      'Do you like vegetables?',
      'Do you like going to restaurants with friends?',
    ],
    preListening: [
      'What healthy foods do you try to eat every day?',
      'Why is sharing food with friends enjoyable?',
    ],
    vocabulary: [
      { word: 'pasta', meaning: 'Noodles made from wheat.', emoji: '🍝' },
      {
        word: 'yogurt',
        meaning: 'Milk food, usually sweet or plain.',
        emoji: '🥣',
      },
      {
        word: 'orange juice',
        meaning: 'Juice made from oranges.',
        emoji: '🍊',
      },
      { word: 'soda', meaning: 'Fizzy soft drink with sugar.', emoji: '🥤' },
      {
        word: 'dishes',
        meaning: 'Different foods served on plates.',
        emoji: '🍛',
      },
      { word: 'share', meaning: 'To give a part to others.', emoji: '🤝' },
    ],
    expressions: [
      'My favorite food is pasta because it is easy to make.',
      'For breakfast, I usually drink coffee and eat bread with cheese.',
      'I try to eat vegetables every day.',
      "I don't drink soda every day because it has too much sugar.",
      'On weekends, we order different dishes and share them.',
    ],
    miniPractice: [
      {
        prompt: 'I like to drink ______ in the morning.',
        answer: 'orange juice',
        hint: 'fruit drink',
      },
      {
        prompt: 'She has ______ with fruit for breakfast.',
        answer: 'yogurt',
        hint: 'creamy dairy food',
      },
      {
        prompt: 'My favorite food is grilled ______.',
        answer: 'chicken',
        hint: 'meat from a bird',
      },
      {
        prompt: 'We had dinner at a nice ______ yesterday.',
        answer: 'restaurant',
        hint: 'place to eat out',
      },
      {
        prompt: "He doesn't drink coffee. He drinks ______.",
        answer: 'soda',
        hint: 'fizzy drink',
      },
    ],
    audio: {
      title: 'A2 Audio 02 – Talking About Food and Drinks',
      description:
        'A speaker shares their favorite meals, healthy habits, and weekend restaurant visits.',
      script: [
        'Hi. Today I want to talk about food and drinks. My favorite food is pasta because it is easy to make and very delicious.',
        'For breakfast, I usually drink coffee and eat bread with cheese. Sometimes I eat fruit or yogurt. For lunch, I like rice, beans, chicken, and salad.',
        "I try to eat vegetables every day, but I also like pizza and hamburgers. My favorite drink is orange juice, and I don't drink soda every day because it has too much sugar.",
        'On weekends, I like going to restaurants with my friends. We usually order different dishes and share them.',
      ],
      questions: [
        {
          q: "1. What is the speaker's favorite food?",
          options: ['Pizza', 'Pasta', 'Chicken'],
          correctIndex: 1,
        },
        {
          q: '2. What does the speaker usually have for breakfast?',
          options: [
            'Rice and beans',
            'Coffee and bread with cheese',
            'Salad and chicken',
          ],
          correctIndex: 1,
        },
        {
          q: "3. Why doesn't the speaker drink soda every day?",
          options: [
            'It is too expensive',
            'It has too much sugar',
            "It doesn't taste good",
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why does the speaker like pasta?',
          a: 'Because it is easy to make and very delicious.',
        },
        {
          q: 'What does the speaker do on weekends?',
          a: 'Goes to restaurants with friends and shares different dishes.',
        },
      ],
    },
    speakingDiscussion: [
      'What is your favorite food? Why?',
      'What healthy foods do you try to eat every day?',
      'Do you like sharing food with friends at restaurants?',
      'What drinks do you avoid?',
    ],
    followUpPrompts: [
      'Why is it your favorite?',
      'How often do you eat it?',
      'Who do you go with?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Match the Food and Drinks',
      instructions:
        'Match each food or drink on the left with its description on the right.',
      pairs: [
        { id: 'f1', left: '1. Pasta', right: 'Noodles with sauce' },
        {
          id: 'f2',
          left: '2. Bread with cheese',
          right: 'A slice of bread and cheese',
        },
        { id: 'f3', left: '3. Salad', right: 'A plate of green vegetables' },
        { id: 'f4', left: '4. Orange juice', right: 'A glass of fruit juice' },
        { id: 'f5', left: '5. Chicken', right: 'A piece of grilled meat' },
        { id: 'f6', left: '6. Yogurt', right: 'A bowl of cold milk food' },
      ],
    },
    finalTask: {
      title: 'My Healthy Menu',
      instruction: 'Present your favorite dishes, drinks, and healthy habits.',
      fields: [
        {
          key: 'fav',
          label: 'Favorite food & reason',
          placeholder: 'e.g., pasta because it is delicious',
        },
        {
          key: 'healthy',
          label: 'Healthy habit',
          placeholder: 'e.g., eat vegetables and drink water every day',
        },
        {
          key: 'weekend',
          label: 'Weekend restaurant dish',
          placeholder: 'e.g., grilled chicken and salad with friends',
        },
      ],
      template: (v) =>
        `My favorite food is ${
          v.fav || 'pasta because it is delicious'
        }. I try to ${
          v.healthy || 'eat vegetables every day'
        }. On weekends, I like going to restaurants and ordering ${
          v.weekend || 'different dishes to share'
        }.`,
    },
  },
  {
    id: 13,
    levelNumber: 3,
    level: 'A2',
    title: 'Free Time and Hobbies',
    skillFocus: 'Speaking + Listening',
    iconName: 'Heart',
    goal: 'Talk about hobbies, weekend leisure activities, and why simple relaxing activities matter.',
    rememberTip:
      'Use like + -ing: In my free time, I like watching movies and cooking.',
    warmUp: [
      'What do you like doing in your free time?',
      'Do you usually stay home or go out on weekends?',
      'Do you like reading or watching movies more?',
      'What simple activities help you feel relaxed?',
    ],
    preListening: [
      'Why is free time important for everyone?',
      'Do you prefer simple hobbies or expensive hobbies?',
    ],
    vocabulary: [
      {
        word: 'free time',
        meaning: 'Time when you are not working or studying.',
        emoji: '⏳',
      },
      {
        word: 'hobbies',
        meaning: 'Activities you enjoy doing regularly.',
        emoji: '🎨',
      },
      { word: 'cooking', meaning: 'Preparing food at home.', emoji: '🍳' },
      {
        word: 'recipes',
        meaning: 'Instructions for making food.',
        emoji: '📖',
      },
      { word: 'relaxed', meaning: 'Calm and comfortable.', emoji: '😌' },
      {
        word: 'go out with friends',
        meaning: 'Spend time outside with friends.',
        emoji: '🥳',
      },
    ],
    expressions: [
      'In my free time, I like watching movies and listening to music.',
      'Sometimes, I read a book before bed.',
      'On weekends, I usually have more free time.',
      'One of my favorite hobbies is cooking.',
      'I prefer simple activities that make me feel relaxed.',
      'Free time is important because we need to rest.',
    ],
    miniPractice: [
      {
        prompt: 'In my ______ time, I like listening to music.',
        answer: 'free',
        hint: 'not working',
      },
      {
        prompt: 'On weekends, I sometimes go to the ______.',
        answer: 'park',
        hint: 'trees and grass',
      },
      {
        prompt: 'One of my favorite hobbies is ______.',
        answer: 'cooking',
        hint: 'making food',
      },
      {
        prompt: 'I like trying new ______ at home.',
        answer: 'recipes',
        hint: 'food instructions',
      },
      {
        prompt: 'I prefer simple activities that make me feel ______.',
        answer: 'relaxed',
        hint: 'calm',
      },
    ],
    audio: {
      title: 'A2 Audio 03 – Free Time and Hobbies',
      description:
        'A speaker talks about relaxing hobbies, cooking, and weekend free time.',
      script: [
        "Hello. Let's talk about free time and hobbies. In my free time, I like watching movies, listening to music, and going out with my friends.",
        "I also like reading, but I don't read every day. Sometimes, I read a book before bed. On weekends, I like going to the park or having lunch with my family.",
        'One of my favorite hobbies is cooking. I like trying new recipes and making simple dishes at home.',
        "I don't like very expensive hobbies. I prefer simple activities that make me feel relaxed. Free time is important because we need to rest.",
      ],
      questions: [
        {
          q: '1. What does the speaker like doing in free time?',
          options: [
            'Studying and sleeping',
            'Watching movies, listening to music, and going out with friends',
            'Playing sports every day',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Does the speaker read every day?',
          options: [
            'Yes, every day',
            'No, only on weekends',
            'No, not every day',
          ],
          correctIndex: 2,
        },
        {
          q: "3. What is one of the speaker's favorite hobbies?",
          options: ['Cooking', 'Shopping', 'Driving'],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why is free time important according to the speaker?',
          a: 'Because we need to rest and do things we enjoy.',
        },
      ],
    },
    speakingDiscussion: [
      'What do you usually do in your free time?',
      'What hobbies help you relax?',
      'Do you prefer simple or expensive hobbies?',
      'Why is free time important?',
    ],
    followUpPrompts: [
      'When do you usually do it?',
      'Why do you enjoy that?',
      'Who do you do it with?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Match the Ideas: Free Time Sentences',
      instructions:
        'Match each sentence beginning on the left with its ending on the right.',
      pairs: [
        {
          id: 'hb1',
          left: '1. In my free time, I like',
          right: 'watching movies and listening to music.',
        },
        {
          id: 'hb2',
          left: '2. Sometimes, I read a book',
          right: 'before bed.',
        },
        {
          id: 'hb3',
          left: '3. On weekends, I usually',
          right: 'have more free time.',
        },
        {
          id: 'hb4',
          left: '4. One of my favorite hobbies is',
          right: 'cooking.',
        },
        {
          id: 'hb5',
          left: '5. I prefer simple activities',
          right: 'that make me feel relaxed.',
        },
        {
          id: 'hb6',
          left: '6. Free time is important because',
          right: 'we need to rest and do things we enjoy.',
        },
      ],
    },
    finalTask: {
      title: 'My Free Time & Hobbies',
      instruction: 'Talk about your favorite hobbies and weekend activities.',
      fields: [
        {
          key: 'hobby1',
          label: 'Favorite hobby',
          placeholder: 'e.g., cooking new recipes',
        },
        {
          key: 'weekend',
          label: 'Weekend activity',
          placeholder: 'e.g., going to the park with my family',
        },
        {
          key: 'why',
          label: 'Why free time matters',
          placeholder: 'e.g., it helps me feel relaxed',
        },
      ],
      template: (v) =>
        `In my free time, one of my favorite hobbies is ${
          v.hobby1 || 'cooking new recipes'
        }. On weekends, I enjoy ${
          v.weekend || 'going to the park'
        }. Free time is important because ${
          v.why || 'it helps me feel relaxed'
        }.`,
    },
  },
  {
    id: 14,
    levelNumber: 4,
    level: 'A2',
    title: 'Describing People and Personality',
    skillFocus: 'Speaking + Listening',
    iconName: 'Users',
    goal: 'Describe physical appearance and personality traits using adjectives like outgoing, shy, patient, and respectful.',
    rememberTip:
      "Use 'She has...' for hair/eyes and 'She is...' for personality traits.",
    warmUp: [
      'How do you describe your best friend?',
      'Are you more quiet or outgoing?',
      'What qualities are important in a good friend?',
      'Why is it important to be kind and respectful?',
    ],
    preListening: [
      'How can two people in the same family have very different personalities?',
    ],
    vocabulary: [
      { word: 'tall', meaning: 'Having a greater height.', emoji: '📏' },
      {
        word: 'glasses',
        meaning: 'A tool worn over the eyes for seeing better.',
        emoji: '👓',
      },
      { word: 'helpful', meaning: 'Willing to help others.', emoji: '🤝' },
      {
        word: 'shy',
        meaning: 'Feeling nervous around new people.',
        emoji: '😳',
      },
      {
        word: 'patient',
        meaning: 'Able to wait calmly and explain clearly.',
        emoji: '🧘',
      },
      {
        word: 'outgoing',
        meaning: 'Enjoying being with and talking to people.',
        emoji: '🗣️',
      },
      {
        word: 'respectful',
        meaning: 'Showing respect and kindness to others.',
        emoji: '💛',
      },
    ],
    expressions: [
      'She is tall, has brown hair, and wears glasses.',
      'She is very friendly and funny.',
      'When I have a problem, she listens to me.',
      'He is quiet and a little shy.',
      'My teacher is patient and organized.',
      'The most important thing is to be respectful and kind.',
    ],
    miniPractice: [
      {
        prompt: 'Julia is very ______ and likes talking to people.',
        answer: 'friendly',
        hint: 'warm and social',
      },
      {
        prompt: 'She is also ______ because she listens when I have a problem.',
        answer: 'helpful',
        hint: 'likes to help',
      },
      {
        prompt: "The brother is ______ and doesn't talk a lot.",
        answer: 'quiet',
        hint: 'not loud',
      },
      {
        prompt: 'The teacher is ______ and explains things clearly.',
        answer: 'patient',
        hint: 'calm',
      },
      {
        prompt: 'The most important thing is to be kind and ______.',
        answer: 'respectful',
        hint: 'polite',
      },
    ],
    audio: {
      title: 'A2 Audio 04 – Describing People and Personality',
      description:
        'The speaker describes their best friend Julia, their brother, and their teacher.',
      script: [
        'Hi. Today I want to describe some people in my life. My best friend is called Julia. She is tall, has brown hair, and wears glasses.',
        'She is very friendly and funny. She is also very helpful. When I have a problem, she listens to me.',
        "My brother is different. He is quiet and a little shy. He doesn't talk a lot, but he is very kind.",
        'My teacher is patient and organized. She explains things clearly. The most important thing is to be respectful and kind.',
      ],
      questions: [
        {
          q: '1. What does Julia look like?',
          options: [
            'Tall, brown hair, and glasses',
            'Short with blonde hair',
            'Tall with red hair',
          ],
          correctIndex: 0,
        },
        {
          q: "2. What is the speaker's brother like?",
          options: [
            'Outgoing and loud',
            'Quiet and a little shy',
            'Funny and organized',
          ],
          correctIndex: 1,
        },
        {
          q: '3. What is the teacher like?',
          options: [
            'Patient and organized',
            'Shy and serious',
            'Quiet and funny',
          ],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'What is the most important thing according to the speaker?',
          a: 'To be respectful and kind.',
        },
      ],
    },
    speakingDiscussion: [
      'Which personality traits do you like most in a friend?',
      'Are you more quiet or outgoing?',
      'What makes a good teacher?',
      'How can we show respect in daily life?',
    ],
    followUpPrompts: [
      'Why is that quality important?',
      'Can you give an example?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Match Appearance & Personality Traits',
      instructions:
        'Match each description on the left with its meaning on the right.',
      pairs: [
        {
          id: 'dp1',
          left: '1. Outgoing',
          right: 'Enjoys meeting and talking to people',
        },
        { id: 'dp2', left: '2. Shy', right: 'Feels nervous around new people' },
        {
          id: 'dp3',
          left: '3. Patient',
          right: 'Stays calm and explains clearly',
        },
        {
          id: 'dp4',
          left: '4. Helpful',
          right: 'Listens and supports friends',
        },
        {
          id: 'dp5',
          left: '5. Organized',
          right: 'Keeps things neat and in order',
        },
        {
          id: 'dp6',
          left: '6. Respectful',
          right: 'Treats everyone politely and kindly',
        },
      ],
    },
    finalTask: {
      title: 'Describe Someone I Admire',
      instruction:
        "Describe a friend, family member, or teacher's appearance and personality.",
      fields: [
        {
          key: 'name',
          label: "Person's name & role",
          placeholder: 'e.g., My best friend Lucas',
        },
        {
          key: 'appearance',
          label: 'Appearance',
          placeholder: 'e.g., tall and wears glasses',
        },
        {
          key: 'personality',
          label: 'Personality',
          placeholder: 'e.g., patient, funny, and very helpful',
        },
      ],
      template: (v) =>
        `${v.name || 'My best friend'} is ${
          v.appearance || 'tall and wears glasses'
        }. He is ${
          v.personality || 'friendly, patient, and very helpful'
        }. I admire him because he is always kind and respectful.`,
    },
  },
  {
    id: 15,
    levelNumber: 5,
    level: 'A2',
    title: 'Shopping and Prices (A2)',
    skillFocus: 'Speaking + Listening',
    iconName: 'ShoppingBag',
    goal: 'Ask about prices, talk about budgets, and compare prices between stores.',
    rememberTip:
      "Use 'How much is this...?' for singular items and 'How much are these...?' for plural items like shoes.",
    warmUp: [
      'Do you like shopping? Why or why not?',
      'What kinds of clothes do you usually buy?',
      'Do you prefer buying shoes in stores or online?',
      'Do you compare prices before you buy something?',
    ],
    preListening: ['How do you decide if a price is good or too high?'],
    vocabulary: [
      {
        word: 'shop assistant',
        meaning: 'A person who works in a store and helps customers.',
        emoji: '🧑‍💼',
      },
      { word: 'shoes', meaning: 'Things you wear on your feet.', emoji: '👟' },
      { word: 'gift', meaning: 'Something you give to someone.', emoji: '🎁' },
      { word: 'bag', meaning: 'Something you carry things in.', emoji: '👜' },
      {
        word: 'compare prices',
        meaning: 'Look at prices in different places to see which is better.',
        emoji: '⚖️',
      },
      {
        word: 'budget',
        meaning: 'The amount of money you plan to spend.',
        emoji: '💰',
      },
    ],
    expressions: [
      'How much is this t-shirt?',
      'I think the price is good, so I buy it.',
      'One pair of shoes is $80. That is too much for me.',
      'I buy a small bag for my sister.',
      'I always try to compare prices before I buy something.',
    ],
    miniPractice: [
      {
        prompt: 'The ______ helped me find the right size.',
        answer: 'shop assistant',
        hint: 'store worker',
      },
      {
        prompt: 'I wanted to buy the ______, but they were $80.',
        answer: 'shoes',
        hint: 'for your feet',
      },
      {
        prompt: 'I bought a small ______ for my sister.',
        answer: 'gift',
        hint: 'present',
      },
      {
        prompt: 'I carried my new clothes in a big ______.',
        answer: 'bag',
        hint: 'carrier',
      },
      {
        prompt: 'The price was high, so I decided to ______ prices.',
        answer: 'compare',
        hint: 'check two stores',
      },
    ],
    audio: {
      title: 'A2 Audio 05 – Shopping and Prices',
      description:
        'A shopper compares prices for a t-shirt, shoes, and a gift for their sister.',
      script: [
        'Hello. Today I am going shopping. I need to buy a new t-shirt, a pair of shoes, and a gift for my sister.',
        "First, I go to a clothes store. I see a blue t-shirt. I ask the shop assistant, 'How much is this t-shirt?' She says, 'It is $15.' I think the price is good, so I buy it.",
        'Then, I look for shoes, but they are very expensive. One pair is $80. That is too much for me. After that, I buy a small bag for my sister.',
        'Shopping can be fun, but I always try to compare prices before I buy something.',
      ],
      questions: [
        {
          q: '1. How much is the blue t-shirt?',
          options: ['$10', '$15', '$20'],
          correctIndex: 1,
        },
        {
          q: "2. Why doesn't the speaker buy the shoes?",
          options: [
            'They are the wrong color',
            'They are $80, which is too expensive',
            'The store is closed',
          ],
          correctIndex: 1,
        },
        {
          q: '3. What does the speaker buy for her sister?',
          options: ['A small bag', 'Red shoes', 'A jacket'],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'What does the speaker always try to do before buying?',
          a: 'Compare prices.',
        },
      ],
    },
    speakingDiscussion: [
      'What products do you think are usually expensive? What are cheap?',
      'Do you think prices are important when you shop? Why?',
      'When did you last buy a gift for someone?',
    ],
    followUpPrompts: [
      'Why is it a good price?',
      'Do you check online prices too?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Sort & Match Shopping Vocabulary',
      instructions:
        'Match each shopping term on the left with its category or definition.',
      pairs: [
        { id: 'sp1', left: '1. T-shirt & Shoes', right: 'Things you can wear' },
        {
          id: 'sp2',
          left: '2. Gift & Bag',
          right: 'Things you can carry or give',
        },
        {
          id: 'sp3',
          left: '3. Shop assistant',
          right: 'Person who helps you in a store',
        },
        {
          id: 'sp4',
          left: '4. Compare prices',
          right: 'Check where an item is cheaper',
        },
        {
          id: 'sp5',
          left: '5. $80 shoes',
          right: 'Too expensive for the budget',
        },
        {
          id: 'sp6',
          left: '6. $15 t-shirt',
          right: 'A good, reasonable price',
        },
      ],
    },
    finalTask: {
      title: 'Smart Shopping Choice',
      instruction:
        'Describe something you wanted to buy and how you compared prices.',
      fields: [
        {
          key: 'bought',
          label: 'Item I bought & price',
          placeholder: 'e.g., a blue t-shirt for $15',
        },
        {
          key: 'skipped',
          label: 'Item that was too expensive',
          placeholder: 'e.g., shoes for $80',
        },
        {
          key: 'tip',
          label: 'My shopping advice',
          placeholder: 'e.g., always compare prices first',
        },
      ],
      template: (v) =>
        `When I went shopping, I bought ${
          v.bought || 'a blue t-shirt for $15'
        }. I did not buy ${
          v.skipped || 'the shoes'
        } because that was too much for me. In my opinion, it is smart to ${
          v.tip || 'compare prices first'
        }.`,
    },
  },
  {
    id: 16,
    levelNumber: 6,
    level: 'A2',
    title: 'Going to Restaurants and Cafés',
    skillFocus: 'Speaking + Listening',
    iconName: 'Coffee',
    goal: 'Order politely at a café or restaurant, talk about service, and ask for the bill.',
    rememberTip:
      "Use 'I'd like..., please' when ordering and 'Can we have the bill, please?' at the end.",
    warmUp: [
      'What do you usually order at a café?',
      'Do you prefer coffee, tea, or juice?',
      'Who do you usually go to cafés with?',
      'What makes a café comfortable and relaxing?',
    ],
    preListening: ['What makes good service in a restaurant or café?'],
    vocabulary: [
      {
        word: 'waiter',
        meaning: 'A person who serves customers at a café or restaurant.',
        emoji: '🤵',
      },
      {
        word: 'cappuccino',
        meaning: 'Coffee with hot milk foam.',
        emoji: '☕',
      },
      {
        word: 'chocolate cake',
        meaning: 'A sweet chocolate dessert.',
        emoji: '🍰',
      },
      {
        word: 'ready to order',
        meaning: 'Prepared to choose your food and drink.',
        emoji: '📋',
      },
      {
        word: 'bill',
        meaning: 'The paper showing the total amount to pay.',
        emoji: '🧾',
      },
      { word: 'service', meaning: 'The help given to customers.', emoji: '⭐' },
    ],
    expressions: [
      'Are you ready to order?',
      "Yes, I'd like a cappuccino and chocolate cake, please.",
      "I'd like a tea and a cheese sandwich, please.",
      'Can we have the bill, please?',
      'The service is very good.',
      'I like going to cafés because they are relaxing places.',
    ],
    miniPractice: [
      {
        prompt: 'The ______ gives the customers the menu.',
        answer: 'waiter',
        hint: 'server',
      },
      {
        prompt: "I'd like a ______ and chocolate cake, please.",
        answer: 'cappuccino',
        hint: 'foamy coffee',
      },
      {
        prompt: 'My friend orders tea and a cheese ______.',
        answer: 'sandwich',
        hint: 'bread and cheese',
      },
      {
        prompt: 'At the end, we ask for the ______.',
        answer: 'bill',
        hint: 'check to pay',
      },
      {
        prompt: 'The café has very good ______.',
        answer: 'service',
        hint: 'customer care',
      },
    ],
    audio: {
      title: 'A2 Audio 06 – Going to Restaurants and Cafés',
      description:
        'Two friends enjoy an afternoon at a cozy café with great service.',
      script: [
        "Hi. Today I am going to a café with my friend. We arrive at the café at 3 o'clock. It is small, but very nice and comfortable.",
        "The waiter gives us the menu. The waiter says, 'Are you ready to order?' I say, 'Yes, I'd like a cappuccino and chocolate cake, please.'",
        "My friend says, 'I'd like a tea and a cheese sandwich, please.' We talk, laugh, and enjoy the afternoon.",
        'At the end, we ask for the bill. The café is not expensive and the service is very good. I like going to cafés because they are relaxing places.',
      ],
      questions: [
        {
          q: '1. What time do they arrive at the café?',
          options: ["2 o'clock", "3 o'clock", "4 o'clock"],
          correctIndex: 1,
        },
        {
          q: '2. What does the speaker order?',
          options: [
            'Tea and a sandwich',
            'Cappuccino and chocolate cake',
            'Juice and salad',
          ],
          correctIndex: 1,
        },
        {
          q: '3. What do they ask for at the end?',
          options: ['Another menu', 'The bill', 'Water'],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why does the speaker like going to cafés?',
          a: 'Because cafés are relaxing places with good service.',
        },
      ],
    },
    speakingDiscussion: [
      'Do you prefer cafés or restaurants?',
      'What makes good service?',
      'Describe your ideal café.',
    ],
    followUpPrompts: ['What would you order there?', 'Who would you invite?'],
    specialActivity: {
      type: 'cafe_roleplay',
      title: 'Café Role Play: Order & Ask for the Bill',
      instructions:
        'Pick items for you and a friend, then practice the dialogue with the waiter!',
      menu: [
        { item: 'Cappuccino', price: 4, emoji: '☕' },
        { item: 'Hot Tea', price: 3, emoji: '🍵' },
        { item: 'Chocolate Cake', price: 5, emoji: '🍰' },
        { item: 'Cheese Sandwich', price: 6, emoji: '🥪' },
      ],
    },
    finalTask: {
      title: 'My Ideal Café Experience',
      instruction:
        'Describe your favorite café, what you order, and why you like it.',
      fields: [
        {
          key: 'order',
          label: 'What I order',
          placeholder: 'e.g., a cappuccino and chocolate cake',
        },
        {
          key: 'service',
          label: 'Service & atmosphere',
          placeholder: 'e.g., friendly service and relaxing music',
        },
      ],
      template: (v) =>
        `When I go to my favorite café, I always say, "I'd like ${
          v.order || 'a cappuccino and chocolate cake'
        }, please." I love going there because of the ${
          v.service || 'friendly service and relaxing atmosphere'
        }.`,
    },
  },
  {
    id: 17,
    levelNumber: 7,
    level: 'A2',
    title: 'Travel and Transportation',
    skillFocus: 'Speaking + Listening',
    iconName: 'MapPin',
    goal: 'Talk about city transportation, airport procedures, and compare ways of traveling.',
    rememberTip:
      "Use 'by + transport' (by bus, by subway, by plane) and 'on foot' or 'walk'.",
    warmUp: [
      'What is your favorite way to travel in the city?',
      'Do you often take the bus or the subway?',
      'Have you ever been to an airport?',
      'Would you rather travel by plane or by train?',
    ],
    preListening: ['What do you need to do at the airport before a flight?'],
    vocabulary: [
      {
        word: 'subway',
        meaning: 'An underground train in the city.',
        emoji: '🚇',
      },
      {
        word: 'crowded',
        meaning: 'With many people in a small space.',
        emoji: '👥',
      },
      {
        word: 'public transportation',
        meaning: 'Buses, trains, or subways for everyone.',
        emoji: '🚌',
      },
      {
        word: 'airport',
        meaning: 'A place where planes take off and land.',
        emoji: '🛫',
      },
      {
        word: 'check in',
        meaning: 'To register before a flight.',
        emoji: '🎫',
      },
      {
        word: 'passport',
        meaning: 'An official document for international travel.',
        emoji: '🛂',
      },
      { word: 'exciting', meaning: 'Very interesting and fun.', emoji: '🤩' },
    ],
    expressions: [
      'When I travel in my city, I usually take the bus or the subway.',
      'The subway is faster, but sometimes it is very crowded.',
      'I prefer to travel by plane because it is faster.',
      'At the airport, I need to check in and show my passport.',
      'Walking is a good way to see the city.',
      'Traveling can be tiring, but it is also exciting.',
    ],
    miniPractice: [
      {
        prompt: 'I need my ______ to travel to another country.',
        answer: 'passport',
        hint: 'travel ID',
      },
      {
        prompt: 'The ______ was full of people this morning.',
        answer: 'subway',
        hint: 'underground train',
      },
      {
        prompt: 'We arrived at the ______ two hours before our trip.',
        answer: 'airport',
        hint: 'where planes land',
      },
      {
        prompt: 'You should ______ online before your flight.',
        answer: 'check in',
        hint: 'register',
      },
      {
        prompt: 'Flying to a new country is always very ______.',
        answer: 'exciting',
        hint: 'fun and thrilling',
      },
    ],
    audio: {
      title: 'A2 Audio 07 – Travel and Transportation',
      description:
        'A traveler compares city buses, subways, walking, and flying by plane.',
      script: [
        'Hello. Today I want to talk about travel and transportation. When I travel in my city, I usually take the bus or the subway. The subway is faster, but sometimes it is very crowded.',
        'When I travel to another city, I prefer to travel by plane because it is faster. At the airport, I need to check in, show my passport, and wait for my flight.',
        'When I visit a new place, I usually walk a lot. Walking is a good way to see the city. Traveling can be tiring, but it is also exciting.',
      ],
      questions: [
        {
          q: '1. How does the speaker usually travel in the city?',
          options: ['By car', 'By bus or subway', 'By taxi'],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker prefer flying when a city is far?',
          options: ['It is cheaper', 'It is faster', 'It is quieter'],
          correctIndex: 1,
        },
        {
          q: '3. What does the speaker need to do at the airport?',
          options: [
            'Buy a car',
            'Check in, show passport, and wait for the flight',
            'Cook a meal',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Does the speaker like waiting at the airport?',
          a: 'No, the speaker does not like waiting for a long time.',
        },
      ],
    },
    speakingDiscussion: [
      'How do you usually get around your city? Why?',
      'Have you ever traveled by plane? What was your experience like?',
      'What is good and bad about walking in a new place?',
    ],
    followUpPrompts: [
      'Why do you prefer that?',
      'Was it crowded or comfortable?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Match Transportation & Travel Groups',
      instructions:
        'Match each travel word on the left with its category on the right.',
      pairs: [
        {
          id: 'tr1',
          left: '1. Bus & Subway',
          right: 'City public transportation',
        },
        {
          id: 'tr2',
          left: '2. Plane & Flight',
          right: 'Air travel for far cities',
        },
        {
          id: 'tr3',
          left: '3. Passport & Check in',
          right: 'Airport requirements',
        },
        { id: 'tr4', left: '4. Walking', right: 'Best way to explore on foot' },
        {
          id: 'tr5',
          left: '5. Crowded',
          right: 'Too many people in one place',
        },
        { id: 'tr6', left: '6. Exciting', right: 'Fun and full of adventure' },
      ],
    },
    finalTask: {
      title: 'My Travel Preferences',
      instruction: 'Talk about how you travel in your city and on trips.',
      fields: [
        {
          key: 'city',
          label: 'City transport',
          placeholder: 'e.g., take the bus or walk',
        },
        {
          key: 'trip',
          label: 'Long trip transport',
          placeholder: 'e.g., travel by plane because it is faster',
        },
      ],
      template: (v) =>
        `In my city, I usually ${
          v.city || 'take the bus'
        }. When I travel to another city, I prefer to ${
          v.trip || 'travel by plane because it is faster'
        }. Traveling can be tiring, but it is always exciting.`,
    },
  },
  {
    id: 18,
    levelNumber: 8,
    level: 'A2',
    title: 'Talking About the Past Weekend',
    skillFocus: 'Speaking + Listening',
    iconName: 'Calendar',
    goal: 'Talk about past weekend activities using past simple verbs like woke up, cleaned, met, watched, and visited.',
    rememberTip:
      'Use Past Simple verbs for finished weekend actions: woke up, had, cleaned, met, watched, visited.',
    warmUp: [
      'Did you wake up late last weekend?',
      'Who did you meet last weekend?',
      'Did you watch a movie or series?',
      'Did you visit anyone in your family?',
    ],
    preListening: ['What makes a simple weekend feel relaxing and memorable?'],
    vocabulary: [
      {
        word: 'woke up late',
        meaning: 'Stopped sleeping later than usual (past of wake up).',
        emoji: '⏰',
      },
      {
        word: 'cleaned my room',
        meaning: 'Made my bedroom neat and tidy.',
        emoji: '🧹',
      },
      {
        word: 'met my friends',
        meaning: 'Saw and spent time with friends (past of meet).',
        emoji: '🤝',
      },
      {
        word: 'shopping mall',
        meaning: 'A large building with many stores and restaurants.',
        emoji: '🏬',
      },
      {
        word: 'visited my grandmother',
        meaning: 'Went to see my grandmother.',
        emoji: '👵',
      },
      { word: 'old photos', meaning: 'Pictures from the past.', emoji: '🖼️' },
    ],
    expressions: [
      'On Saturday morning, I woke up late because I was very tired.',
      'Then, I had breakfast and cleaned my room.',
      'In the afternoon, I met my friends at a shopping mall.',
      'We had lunch together and watched a movie.',
      'On Sunday, I visited my grandmother.',
      'After lunch, we talked and looked at old photos.',
    ],
    miniPractice: [
      {
        prompt: 'On Saturday morning, I woke up ______ because I was tired.',
        answer: 'late',
        hint: 'not early',
      },
      {
        prompt: 'After breakfast, I ______ my room.',
        answer: 'cleaned',
        hint: 'made tidy',
      },
      {
        prompt: 'In the afternoon, I ______ my friends at a mall.',
        answer: 'met',
        hint: 'past of meet',
      },
      {
        prompt: 'We had lunch and ______ a movie.',
        answer: 'watched',
        hint: 'saw a film',
      },
      {
        prompt: 'On Sunday, I ______ my grandmother.',
        answer: 'visited',
        hint: 'went to see',
      },
    ],
    audio: {
      title: 'A2 Audio 08 – Talking About the Past Weekend',
      description:
        'The speaker describes what they did last Saturday and Sunday.',
      script: [
        'Hi. Today I want to talk about my past weekend. On Saturday morning, I woke up late because I was very tired. Then, I had breakfast and cleaned my room.',
        'In the afternoon, I met my friends at a shopping mall. We had lunch together and watched a movie. The movie was funny, and I liked it a lot.',
        'On Saturday night, I stayed home. On Sunday, I visited my grandmother. She cooked lunch for us, and the food was delicious. After lunch, we talked and looked at old photos.',
      ],
      questions: [
        {
          q: '1. Why did the speaker wake up late on Saturday?',
          options: ['She was excited', 'She was very tired', 'She had a party'],
          correctIndex: 1,
        },
        {
          q: '2. Where did she meet her friends?',
          options: ['At a park', 'At a shopping mall', 'At school'],
          correctIndex: 1,
        },
        {
          q: '3. What did she do after lunch on Sunday?',
          options: [
            'Watched TV',
            'Talked and looked at old photos',
            'Went to a movie',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Who cooked lunch on Sunday?',
          a: 'Her grandmother cooked a delicious lunch.',
        },
      ],
    },
    speakingDiscussion: [
      'What did you do last Saturday morning?',
      'Who did you spend time with last weekend?',
      'What was your favorite part of your weekend?',
    ],
    followUpPrompts: ['Was it fun?', 'What did you eat?', 'Did you rest?'],
    specialActivity: {
      type: 'routine_order',
      title: 'Put the Past Weekend Events in Order (1–6)',
      instructions:
        'Click the events in the exact order they happened in the audio!',
      scrambledItems: [
        { id: 'pw4', text: 'I watched a movie.', correctOrder: 4 },
        { id: 'pw1', text: 'I woke up late.', correctOrder: 1 },
        { id: 'pw6', text: 'I looked at old photos.', correctOrder: 6 },
        { id: 'pw3', text: 'I met my friends.', correctOrder: 3 },
        { id: 'pw2', text: 'I had breakfast.', correctOrder: 2 },
        { id: 'pw5', text: 'I visited my grandmother.', correctOrder: 5 },
      ],
    },
    finalTask: {
      title: 'My Last Weekend Story',
      instruction:
        'Tell Teacher Bruno about what you did last Saturday and Sunday.',
      fields: [
        {
          key: 'sat',
          label: 'Saturday activities',
          placeholder:
            'e.g., woke up late, cleaned my room, and met my friends',
        },
        {
          key: 'sun',
          label: 'Sunday activities',
          placeholder: 'e.g., visited my family and rested',
        },
      ],
      template: (v) =>
        `Last weekend was very nice. On Saturday, I ${
          v.sat || 'woke up late and met my friends'
        }. On Sunday, I ${v.sun || 'visited my family and rested'}.`,
    },
  },
  {
    id: 19,
    levelNumber: 9,
    level: 'A2',
    title: 'Making Plans and Invitations',
    skillFocus: 'Speaking + Listening',
    iconName: 'Calendar',
    goal: "Invite a friend to go out, suggest activities with 'How about...?', and agree on a meeting time.",
    rememberTip:
      "Use friendly invitation phrases: 'Do you want to...?', 'How about 7 o'clock?', 'See you there!'",
    warmUp: [
      'Do you usually go out on weekends?',
      'Do you often make plans with your friends?',
      'Do you like inviting your friends to go out?',
      'Is it easy to choose a time to meet?',
    ],
    preListening: ['How do you invite a friend to the cinema or a restaurant?'],
    vocabulary: [
      {
        word: 'make plans',
        meaning: 'Decide what to do together.',
        emoji: '📅',
      },
      { word: 'go out', meaning: 'Leave home to have fun.', emoji: '🚪' },
      { word: 'cinema', meaning: 'A place to watch movies.', emoji: '🍿' },
      { word: 'great idea', meaning: 'A very good suggestion.', emoji: '💡' },
      {
        word: 'how about',
        meaning: 'Used to suggest a time or activity.',
        emoji: '🤔',
      },
      {
        word: 'walk and talk',
        meaning: 'Walk together with someone while chatting.',
        emoji: '🚶‍♂️',
      },
    ],
    expressions: [
      'Hi, do you want to go out this weekend?',
      'Maybe we can go to the cinema on Saturday.',
      'Great idea. What time?',
      "How about 7 o'clock?",
      "Perfect. Let's meet at the cinema at 6:30.",
      'Okay, see you there.',
    ],
    miniPractice: [
      {
        prompt: "Let's ______ plans together for this weekend.",
        answer: 'make',
        hint: 'create',
      },
      {
        prompt: 'Do you want to ______ out on Saturday night?',
        answer: 'go',
        hint: 'leave home',
      },
      {
        prompt: 'I want to watch a movie at the ______.',
        answer: 'cinema',
        hint: 'movie theater',
      },
      { prompt: "That's a ______ idea!", answer: 'great', hint: 'wonderful' },
      {
        prompt: "Let's ______ at 6:30 at the cinema.",
        answer: 'meet',
        hint: 'come together',
      },
    ],
    audio: {
      title: 'A2 Audio 09 – Making Plans and Invitations',
      description:
        'Two friends call each other to plan a Saturday trip to the cinema.',
      script: [
        "Hello. Today I want to make plans with my friend. I call my friend and say, 'Hi, do you want to go out this weekend?'",
        "My friend says, 'Yes, that sounds good. What do you want to do?' I say, 'Maybe we can go to the cinema on Saturday.'",
        "She says, 'Great idea. What time?' I say, 'How about 7 o'clock?' She says, 'Perfect. Let's meet at the cinema at 6:30.'",
        "I say, 'Okay, see you there.' I like making plans with friends because it makes the weekend more fun.",
      ],
      questions: [
        {
          q: '1. What do they plan to do on Saturday?',
          options: ['Go to a restaurant', 'Go to the cinema', 'Go shopping'],
          correctIndex: 1,
        },
        {
          q: '2. What time do they decide to meet?',
          options: ['6:30', '7:00', '8:00'],
          correctIndex: 0,
        },
        {
          q: '3. Why does the speaker like making plans with friends?',
          options: [
            'It saves money',
            'It makes the weekend more fun',
            'It is easy',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What else do the friends sometimes do besides going to the cinema?',
          a: 'Go to a restaurant or just walk and talk.',
        },
      ],
    },
    speakingDiscussion: [
      'Invite your partner to go out this weekend. What do you say?',
      'What time do you suggest?',
      'After the cinema, what do you want to do?',
    ],
    followUpPrompts: ['How about 6:30?', 'Shall we go to a restaurant after?'],
    specialActivity: {
      type: 'matching',
      title: 'Match Invitations with Natural Responses',
      instructions:
        'Match each invitation on the left with the best response on the right.',
      pairs: [
        {
          id: 'iv1',
          left: '1. Do you want to go to the cinema?',
          right: "Sure, I'd love to!",
        },
        {
          id: 'iv2',
          left: '2. How about meeting at 6:30?',
          right: 'That sounds great!',
        },
        {
          id: 'iv3',
          left: '3. Shall we go to a restaurant after?',
          right: "Yes, let's do that.",
        },
        {
          id: 'iv4',
          left: '4. Or we can just walk and talk.',
          right: 'I like that idea!',
        },
      ],
    },
    finalTask: {
      title: 'Invite a Friend Out',
      instruction:
        'Create a natural voice message inviting a friend to go out this weekend.',
      fields: [
        {
          key: 'activity',
          label: 'Activity',
          placeholder: 'e.g., go to the cinema',
        },
        {
          key: 'dayTime',
          label: 'Day & Time',
          placeholder: 'e.g., Saturday at 6:30',
        },
      ],
      template: (v) =>
        `Hi! Do you want to go out this weekend? Maybe we can ${
          v.activity || 'go to the cinema'
        } on ${
          v.dayTime || 'Saturday at 6:30'
        }. Let me know if that sounds good. See you there!`,
    },
  },
  {
    id: 20,
    levelNumber: 10,
    level: 'A2',
    title: 'Health, Feelings and Simple Advice',
    skillFocus: 'Speaking + Listening',
    iconName: 'Stethoscope',
    goal: "Talk about health, stress, and emotions, and give simple advice using 'You should...' and 'If you are...'",
    rememberTip:
      "Use 'You should...' for advice and 'If you are tired, take a break.'",
    warmUp: [
      'How do you feel today?',
      'What advice do you give to a tired friend?',
      'What helps you relax when you feel stressed?',
      'Why is it important to talk about our feelings?',
    ],
    preListening: ['Why is health about both the body and feelings?'],
    vocabulary: [
      { word: 'stressed', meaning: 'Worried or under pressure.', emoji: '😫' },
      { word: 'advice', meaning: 'A helpful suggestion.', emoji: '💬' },
      {
        word: 'listen to your body',
        meaning: 'Notice what your body needs.',
        emoji: '🧘',
      },
      {
        word: 'healthy food',
        meaning: 'Food that is good for you.',
        emoji: '🥗',
      },
      {
        word: 'breathe slowly',
        meaning: 'Take calm, slow breaths to relax.',
        emoji: '🌬️',
      },
      {
        word: 'balance',
        meaning: 'A healthy mix of body, work, and feelings.',
        emoji: '⚖️',
      },
    ],
    expressions: [
      "My friend says, 'You should drink some water and sleep early.'",
      'When we feel sick, we should listen to our body.',
      'If you are tired, take a break.',
      'If you are hungry, eat something healthy.',
      'If you are stressed, breathe slowly and relax.',
      'Health is also about feelings and balance.',
    ],
    miniPractice: [
      {
        prompt: 'I have a ______, so I need to lie down.',
        answer: 'headache',
        hint: 'head pain',
      },
      {
        prompt: 'My friend gives me good ______.',
        answer: 'advice',
        hint: 'suggestion',
      },
      {
        prompt: 'When we feel sick, we should ______.',
        answer: 'rest',
        hint: 'relax',
      },
      {
        prompt: 'If you are hungry, eat something ______.',
        answer: 'healthy',
        hint: 'good for you',
      },
      {
        prompt: 'If you are ______, breathe slowly and relax.',
        answer: 'stressed',
        hint: 'worried',
      },
    ],
    audio: {
      title: 'A2 Audio 10 – Health, Feelings and Simple Advice',
      description:
        'The speaker shares simple advice for physical health, stress, and emotional balance.',
      script: [
        "Hi. Today I am not feeling very well. I have a headache, and I feel tired. My friend says, 'You should drink some water and sleep early.'",
        'When we feel sick, we should listen to our body. We should rest, drink water, and eat healthy food. Sometimes, people feel stressed or sad too.',
        'In this situation, it is important to talk to someone. If you are tired, take a break. If you are stressed, breathe slowly and relax. Health is also about feelings and balance.',
      ],
      questions: [
        {
          q: '1. What advice does the friend give?',
          options: [
            'Drink water and sleep early',
            'Go for a run',
            'Eat sweets',
          ],
          correctIndex: 0,
        },
        {
          q: '2. What should you do if you are stressed?',
          options: ['Work faster', 'Breathe slowly and relax', 'Ignore it'],
          correctIndex: 1,
        },
        {
          q: '3. What does health include besides the body?',
          options: ['Only medicine', 'Feelings and balance', 'Expensive gyms'],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What can help when someone feels sad?',
          a: 'Talking to someone.',
        },
      ],
    },
    speakingDiscussion: [
      'What advice would you give to a tired friend?',
      'What helps you feel calm and balanced?',
      'Who can you talk to when you feel sad?',
    ],
    followUpPrompts: ['Why does that help?', 'How often do you take breaks?'],
    specialActivity: {
      type: 'matching',
      title: 'Match the Situation with the Best Advice',
      instructions:
        'Match each feeling or situation on the left with the helpful advice on the right.',
      pairs: [
        { id: 'ad1', left: '1. You are tired.', right: 'Take a break.' },
        { id: 'ad2', left: '2. You are thirsty.', right: 'Drink some water.' },
        {
          id: 'ad3',
          left: '3. You are hungry.',
          right: 'Eat something healthy.',
        },
        {
          id: 'ad4',
          left: '4. You are stressed.',
          right: 'Breathe slowly and relax.',
        },
        { id: 'ad5', left: '5. You are sad.', right: 'Talk to someone.' },
      ],
    },
    finalTask: {
      title: 'Give Helpful Advice',
      instruction:
        "Give friendly advice using 'You should...' and 'If you are...'",
      fields: [
        {
          key: 'tired',
          label: 'Advice for a tired friend',
          placeholder: 'e.g., drink water and sleep early',
        },
        {
          key: 'stressed',
          label: 'Advice for stress',
          placeholder: 'e.g., breathe slowly and talk to a friend',
        },
      ],
      template: (v) =>
        `If you are tired, you should ${
          v.tired || 'drink water and sleep early'
        }. If you feel stressed, I think you should ${
          v.stressed || 'breathe slowly and take a break'
        }. Balance is very important.`,
    },
  },

  // ======================== LEVEL B1 (LESSONS 21–30) ========================
  {
    id: 21,
    levelNumber: 1,
    level: 'B1',
    title: 'Talking About Life Experiences',
    skillFocus: 'Speaking + Listening',
    iconName: 'Compass',
    goal: 'Talk about past experiences, personal growth, and challenges using Past Simple and Present Perfect.',
    rememberTip:
      "Connect experiences with what you learned: 'At first I felt nervous, but it helped me become more confident.'",
    warmUp: [
      'What is one interesting experience you have had?',
      'Have you ever traveled alone?',
      'Have you ever tried something new that was difficult?',
      'Do you think experiences are more important than things?',
    ],
    preListening: [
      'What problems can happen during a first trip alone, and what can we learn from them?',
    ],
    vocabulary: [
      {
        word: 'life experience',
        meaning: 'An event or situation that teaches you something in life.',
        emoji: '🌍',
      },
      {
        word: 'grow',
        meaning: 'To develop and become wiser or stronger as a person.',
        emoji: '🌱',
      },
      {
        word: 'nervous',
        meaning: 'Worried or slightly afraid before something new.',
        emoji: '😬',
      },
      {
        word: 'solve problems',
        meaning: 'To find solutions when things go wrong.',
        emoji: '🧩',
      },
      {
        word: 'independent',
        meaning: 'Able to do things by yourself without depending on others.',
        emoji: '🦅',
      },
      {
        word: 'confident',
        meaning: 'Sure of yourself and your abilities.',
        emoji: '💪',
      },
      {
        word: 'challenge',
        meaning: 'Something difficult that tests your ability.',
        emoji: '⛰️',
      },
      {
        word: 'mature',
        meaning: 'Wise and responsible like an adult.',
        emoji: '🎓',
      },
    ],
    expressions: [
      'One experience that changed me was my first trip alone.',
      'At first, I felt nervous because I had to organize everything by myself.',
      "It wasn't perfect, but I learned how to stay calm and find solutions.",
      'After that trip, I felt more independent and confident.',
      'In my opinion, every experience teaches us something.',
    ],
    miniPractice: [
      {
        prompt: 'My first solo ______ taught me a lot.',
        answer: 'trip',
        hint: 'journey',
      },
      {
        prompt: 'I felt ______ before traveling alone.',
        answer: 'nervous',
        hint: 'anxious',
      },
      {
        prompt: 'I had to ______ everything by myself.',
        answer: 'organize',
        hint: 'plan',
      },
      {
        prompt: 'After the trip, I felt more ______.',
        answer: 'independent',
        hint: 'self-reliant',
      },
      {
        prompt: 'Facing a new situation can be a big ______.',
        answer: 'challenge',
        hint: 'difficult test',
      },
    ],
    audio: {
      title: 'B1 Audio 01 – Talking About Life Experiences',
      description:
        'A speaker reflects on how their first solo trip helped them grow more confident and independent.',
      script: [
        'Hello. Today I want to talk about life experiences. Life experiences are important because they help us learn, grow, and understand ourselves better.',
        'One experience that changed me was my first trip alone. At first, I felt nervous because I had to organize everything by myself. I needed to buy tickets, find the hotel, use public transportation, and solve small problems during the trip.',
        "It wasn't perfect; I got lost once, and I missed a bus. But I learned how to stay calm and find solutions. After that trip, I felt more independent and confident.",
        'Facing a challenge can help us become more mature. In my opinion, every experience teaches us something, even when it is difficult.',
      ],
      questions: [
        {
          q: '1. What experience changed the speaker?',
          options: ['A first trip alone', 'A new job', 'Moving house'],
          correctIndex: 0,
        },
        {
          q: '2. Which problem happened during the trip?',
          options: [
            'The speaker got sick',
            'The speaker missed a bus',
            'The hotel was closed',
          ],
          correctIndex: 1,
        },
        {
          q: '3. Facing challenges can help us become...',
          options: ['Richer', 'More mature', 'More famous'],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why did the speaker feel nervous at first?',
          a: 'Because they had to organize everything by themselves.',
        },
        {
          q: 'How did the speaker feel after the trip?',
          a: 'More independent and confident.',
        },
      ],
    },
    speakingDiscussion: [
      'What is one experience that changed you?',
      'What was the most challenging experience you have had?',
      'What did you learn from that experience?',
      'Do you think difficult experiences make people stronger?',
    ],
    followUpPrompts: ['How did you feel at first?', 'What did it teach you?'],
    specialActivity: {
      type: 'matching',
      title: 'Life Experience Vocabulary Match',
      instructions:
        'Match each key concept on the left with its meaning on the right.',
      pairs: [
        {
          id: 'b1e1',
          left: '1. Independent',
          right: 'Able to organize and act by yourself',
        },
        {
          id: 'b1e2',
          left: '2. Challenge',
          right: 'A difficult situation that helps you grow',
        },
        {
          id: 'b1e3',
          left: '3. Mature',
          right: 'Developing wisdom and emotional balance',
        },
        {
          id: 'b1e4',
          left: '4. Confident',
          right: 'Believing in your ability to handle problems',
        },
      ],
    },
    finalTask: {
      title: 'An Experience That Changed Me',
      instruction:
        'Tell a short story about an experience that helped you grow.',
      fields: [
        {
          key: 'event',
          label: 'What happened',
          placeholder: 'e.g., my first solo trip / starting a new job',
        },
        {
          key: 'feeling',
          label: 'How I felt at first',
          placeholder: 'e.g., nervous because everything was new',
        },
        {
          key: 'lesson',
          label: 'What I learned',
          placeholder: 'e.g., stay calm and be more confident',
        },
      ],
      template: (v) =>
        `One experience that changed me was ${
          v.event || 'my first trip alone'
        }. At first, I felt ${
          v.feeling || 'nervous'
        }. However, it was a great lesson because it helped me ${
          v.lesson || 'become more confident and independent'
        }.`,
    },
  },
  {
    id: 22,
    levelNumber: 2,
    level: 'B1',
    title: 'Giving Opinions and Explaining Reasons',
    skillFocus: 'Speaking + Listening',
    iconName: 'MessageSquare',
    goal: "Express opinions clearly using 'In my opinion', 'From my point of view', and support ideas with reasons and examples.",
    rememberTip:
      "Never stop at 'I think...'. Always add 'because...' and 'For example,...' to make your answer complete!",
    warmUp: [
      'When do people give opinions in everyday life?',
      'Why is it useful to explain your opinion?',
      'What expressions do you use to say what you think?',
      'Why do examples help communication?',
    ],
    preListening: [
      'How can adding a reason and an example make an answer much stronger?',
    ],
    vocabulary: [
      {
        word: 'point of view',
        meaning: "A person's way of thinking about something.",
        emoji: '👁️',
      },
      {
        word: 'practical',
        meaning: 'Useful and effective in real life.',
        emoji: '🛠️',
      },
      {
        word: 'complete',
        meaning: 'Having all necessary parts and details.',
        emoji: '✅',
      },
      {
        word: 'communicate',
        meaning: 'To share ideas and information clearly with others.',
        emoji: '💬',
      },
      {
        word: 'clearly',
        meaning: 'In a way that is easy to understand.',
        emoji: '🔍',
      },
      {
        word: 'save time',
        meaning: 'To use less time to do something.',
        emoji: '⏱️',
      },
    ],
    expressions: [
      'In my opinion, online classes are practical.',
      'I think that examples help communication.',
      'From my point of view, clear answers are better.',
      'One reason is that it saves time.',
      'For example, learning English can help people travel and work.',
    ],
    miniPractice: [
      {
        prompt: 'Everyone has an ______ about something.',
        answer: 'opinion',
        hint: 'personal belief',
      },
      {
        prompt: 'We often give a ______ to explain why we think that way.',
        answer: 'reason',
        hint: 'explanation',
      },
      {
        prompt: 'Online classes can be ______ because they save time.',
        answer: 'practical',
        hint: 'convenient',
      },
      {
        prompt: 'From my ______ of view is another way to give an opinion.',
        answer: 'point',
        hint: 'perspective',
      },
      {
        prompt: 'We should express our ideas ______ with others.',
        answer: 'clearly',
        hint: 'easy to understand',
      },
    ],
    audio: {
      title: 'B1 Audio 02 – Giving Opinions and Explaining Reasons',
      description:
        'Learn how to structure complete opinions with reasons and examples.',
      script: [
        'Hi. Today I want to talk about giving opinions and explaining reasons. When we speak English, it is useful to express our opinion clearly.',
        "For example, instead of saying only 'I like online classes,' we can say, 'I like online classes because they are practical and save time.' This makes the answer more complete.",
        "We can say, 'In my opinion,' 'I think that,' or 'From my point of view.' After that, we can explain our reason with words like 'because,' 'for example,' or 'one reason is.'",
        'Good communication is not only about saying what you think; it is also about helping other people understand your ideas.',
      ],
      questions: [
        {
          q: '1. Which answer is more complete?',
          options: [
            'I like online classes.',
            'I like online classes because they are practical and save time.',
            'Classes are interesting.',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Which expression gives an opinion?',
          options: [
            'From my point of view',
            'Once a week',
            'At the train station',
          ],
          correctIndex: 0,
        },
        {
          q: '3. Why are reasons and examples useful?',
          options: [
            'They make answers shorter',
            'They help other people understand your ideas',
            'They replace opinions',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why is learning English important according to the example?',
          a: 'Because it can help people travel, work, and communicate with others.',
        },
      ],
    },
    speakingDiscussion: [
      'What opinion do you have about online classes vs. in-person classes?',
      "What expression do you prefer: 'I think that' or 'In my opinion'? Why?",
      'Do you agree that English can open opportunities? Give an example.',
    ],
    followUpPrompts: ['Why do you think that?', 'Can you give one example?'],
    specialActivity: {
      type: 'matching',
      title: 'Match Opinion Starters & Connectors',
      instructions:
        'Match each phrase on the left with its function on the right.',
      pairs: [
        {
          id: 'op1',
          left: '1. From my point of view,',
          right: 'Introduces your personal opinion',
        },
        {
          id: 'op2',
          left: '2. One reason is that...',
          right: 'Explains WHY you think something',
        },
        {
          id: 'op3',
          left: '3. For example,',
          right: 'Gives a real situation to clarify',
        },
        {
          id: 'op4',
          left: '4. Because it saves time',
          right: 'Connects a practical benefit',
        },
      ],
    },
    finalTask: {
      title: 'Structured Opinion Statement',
      instruction: 'Give a complete opinion with one reason and one example.',
      fields: [
        {
          key: 'opinion',
          label: 'In my opinion,',
          placeholder: 'e.g., studying English every day is essential',
        },
        {
          key: 'reason',
          label: 'One reason is...',
          placeholder: 'e.g., it helps us communicate at work and travel',
        },
        {
          key: 'example',
          label: 'For example,',
          placeholder: 'e.g., we can talk to people from around the world',
        },
      ],
      template: (v) =>
        `In my opinion, ${
          v.opinion || 'studying English regularly is essential'
        }. One reason is that ${
          v.reason || 'it opens career and travel opportunities'
        }. For example, ${
          v.example || 'you can communicate confidently anywhere'
        }.`,
    },
  },
  {
    id: 23,
    levelNumber: 3,
    level: 'B1',
    title: 'Work, Jobs and Responsibilities',
    skillFocus: 'Speaking + Listening',
    iconName: 'Briefcase',
    goal: 'Describe professional responsibilities, workplace qualities, and how good communication reduces work stress.',
    rememberTip:
      "Use 'A [profession] needs to...' to describe job duties clearly.",
    warmUp: [
      'What job would you like to have? Why?',
      'What responsibilities does a teacher have?',
      'What makes a good professional?',
      'Is money the most important part of a job?',
    ],
    preListening: [
      'What makes a work environment positive even when there are deadlines?',
    ],
    vocabulary: [
      {
        word: 'responsibility',
        meaning: 'A duty or task that you must do at work.',
        emoji: '📋',
      },
      {
        word: 'customer',
        meaning: 'A person who buys goods or services.',
        emoji: '🛍️',
      },
      {
        word: 'treatment',
        meaning: 'Medical care given to a patient.',
        emoji: '🩺',
      },
      {
        word: 'receptionist',
        meaning: 'A person who answers calls and greets visitors at an office.',
        emoji: '☎️',
      },
      {
        word: 'deadline',
        meaning: 'The final date or time to finish a task.',
        emoji: '⏰',
      },
      {
        word: 'stressful',
        meaning: 'Causing worry or mental pressure.',
        emoji: '😓',
      },
    ],
    expressions: [
      'Every job has different responsibilities.',
      'A teacher needs to prepare lessons and help students improve.',
      'A doctor needs to talk to patients and suggest treatment.',
      'A good professional is responsible, organized, and respectful.',
      'A good job is not only about money; it is also about feeling useful.',
    ],
    miniPractice: [
      {
        prompt: 'Every job has different ______.',
        answer: 'responsibilities',
        hint: 'duties',
      },
      {
        prompt: 'A ______ needs to prepare lessons and help students.',
        answer: 'teacher',
        hint: 'educator',
      },
      {
        prompt: 'A doctor may suggest ______.',
        answer: 'treatment',
        hint: 'medical care',
      },
      {
        prompt: 'A ______ can make work stressful.',
        answer: 'deadline',
        hint: 'due date',
      },
      {
        prompt: 'Being polite and ______ is important at work.',
        answer: 'respectful',
        hint: 'courteous',
      },
    ],
    audio: {
      title: 'B1 Audio 03 – Work, Jobs and Responsibilities',
      description:
        'An overview of different professions, key responsibilities, and workplace qualities.',
      script: [
        'Hello. Today I want to talk about work, jobs, and responsibilities. Every job has different responsibilities. For example, a teacher needs to prepare lessons and help students improve.',
        'A doctor needs to talk to patients, understand their problems, and suggest treatment. A receptionist needs to answer calls, organize information, and help people when they arrive.',
        'In my opinion, a good professional is responsible, organized, and respectful. Work can be stressful when people have deadlines, but good communication makes the work environment better. A good job is also about learning, growing, and feeling useful.',
      ],
      questions: [
        {
          q: '1. What does a receptionist need to do?',
          options: [
            'Suggest medical treatment',
            'Answer calls and help people when they arrive',
            'Prepare school lessons',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What can make work stressful?',
          options: [
            'Deadlines and difficult tasks',
            'Free time',
            'Organizing information',
          ],
          correctIndex: 0,
        },
        {
          q: '3. Besides money, what is a good job about?',
          options: [
            'Working alone',
            'Learning, growing, and feeling useful',
            'Fame',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What three qualities define a good professional in the audio?',
          a: 'Responsible, organized, and respectful.',
        },
      ],
    },
    speakingDiscussion: [
      'What responsibilities would you like to have in your future job?',
      'What job do you think is the most stressful? Why?',
      'Do you prefer working with people or with technology?',
    ],
    followUpPrompts: [
      'What skills are important for that job?',
      'How can people improve the work environment?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Match Professions with Their Responsibilities',
      instructions:
        'Match each job on the left with its primary responsibility on the right.',
      pairs: [
        {
          id: 'jb1',
          left: '1. Teacher',
          right: 'Prepare lessons and help students improve',
        },
        {
          id: 'jb2',
          left: '2. Doctor',
          right: 'Talk to patients and suggest treatment',
        },
        {
          id: 'jb3',
          left: '3. Receptionist',
          right: 'Answer calls and welcome visitors',
        },
        {
          id: 'jb4',
          left: '4. Good Professional',
          right: 'Communicates well and respects deadlines',
        },
      ],
    },
    finalTask: {
      title: 'A Job I Admire',
      instruction:
        'Describe a profession, its responsibilities, and why it is useful.',
      fields: [
        {
          key: 'job',
          label: 'Job title',
          placeholder: 'e.g., A doctor / A software engineer',
        },
        {
          key: 'duties',
          label: 'Main responsibilities',
          placeholder: 'e.g., solve complex problems and help people',
        },
        {
          key: 'qualities',
          label: 'Important qualities',
          placeholder: 'e.g., patient, organized, and respectful',
        },
      ],
      template: (v) =>
        `In my opinion, ${
          v.job || 'a teacher'
        } has a very meaningful job. They need to ${
          v.duties || 'prepare lessons and guide students'
        }. To succeed, they must be ${
          v.qualities || 'patient, organized, and respectful'
        }.`,
    },
  },
  {
    id: 24,
    levelNumber: 4,
    level: 'B1',
    title: 'Technology in Everyday Life (B1)',
    skillFocus: 'Speaking + Listening',
    iconName: 'Smartphone',
    goal: 'Discuss the benefits of technology, phone distractions, and how to use technology in a balanced way.',
    rememberTip:
      "Use 'I use technology to...' for benefits and 'One problem is...' for challenges.",
    warmUp: [
      'How often do you use technology every day?',
      'What apps do you use the most?',
      'How does technology help you study or work?',
      'Do you think people spend too much time online?',
    ],
    preListening: [
      'When does technology become a problem instead of a helpful tool?',
    ],
    vocabulary: [
      {
        word: 'everyday life',
        meaning: 'Normal daily activities and routines.',
        emoji: '🏡',
      },
      {
        word: 'focus',
        meaning: 'Concentration and attention on one task.',
        emoji: '🎯',
      },
      {
        word: 'social media',
        meaning: 'Apps and websites for sharing posts and chatting.',
        emoji: '📱',
      },
      {
        word: 'compare',
        meaning: 'To look at similarities and differences with others.',
        emoji: '⚖️',
      },
      {
        word: 'balanced',
        meaning: 'Healthy and controlled without extremes.',
        emoji: '☯️',
      },
      {
        word: 'attention',
        meaning: 'Mental focus given to something.',
        emoji: '👀',
      },
    ],
    expressions: [
      'Technology is part of almost everything we do.',
      'I use technology to study, work, and talk to friends.',
      'Many people spend too much time on their phones and find it hard to focus.',
      'Technology is useful when we control it.',
      'We need to use it in a healthier and more balanced way.',
    ],
    miniPractice: [
      {
        prompt: 'We use ______ every day to study, work, and communicate.',
        answer: 'technology',
        hint: 'phones and computers',
      },
      {
        prompt: 'Too much phone use can make it hard to ______.',
        answer: 'focus',
        hint: 'concentrate',
      },
      {
        prompt: 'Some people check ______ many times a day.',
        answer: 'social media',
        hint: 'online networks',
      },
      {
        prompt: 'People sometimes ______ their lives to what they see online.',
        answer: 'compare',
        hint: 'measure against',
      },
      {
        prompt: 'It is important to use technology in a ______ way.',
        answer: 'balanced',
        hint: 'healthy mix',
      },
    ],
    audio: {
      title: 'B1 Audio 04 – Technology in Everyday Life',
      description:
        'A balanced look at how phones and apps help us and how to avoid losing focus.',
      script: [
        'Hi. Today I want to talk about technology in everyday life. Technology is part of almost everything we do. We use technology to study, work, talk to friends, and find information in seconds.',
        'However, technology can also create problems. Many people spend too much time on their phones and find it hard to focus. People also sometimes compare their lives to what they see online, which can make them feel stressed.',
        "In my opinion, technology is useful when we control it. We don't need to stop using technology; we just need to use it in a healthier and more balanced way.",
      ],
      questions: [
        {
          q: '1. What is one benefit of technology mentioned?',
          options: [
            'Cooking dinner',
            'Sending messages quickly and finding information',
            'Sleeping more',
          ],
          correctIndex: 1,
        },
        {
          q: '2. When is technology useful according to the speaker?',
          options: [
            'When it is expensive',
            'When we control it',
            'When we use it every minute',
          ],
          correctIndex: 1,
        },
        {
          q: '3. What do we need to do instead of stopping technology completely?',
          options: [
            'Use it in a healthier and more balanced way',
            'Buy more devices',
            'Ignore problems',
          ],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why can social media make people feel stressed?',
          a: 'Because people sometimes compare their lives to what they see online.',
        },
      ],
    },
    speakingDiscussion: [
      'What apps help you the most with work or study?',
      'What online habit would you like to improve?',
      'What helps you stay balanced with technology?',
    ],
    followUpPrompts: [
      'Is technology more helpful or distracting for you?',
      'Why?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Technology: Helpful Use vs. Problem',
      instructions:
        'Match each phrase on the left with its category on the right.',
      pairs: [
        {
          id: 'tc1',
          left: '1. Finding information in seconds',
          right: 'Advantage of technology',
        },
        {
          id: 'tc2',
          left: '2. Checking social media all day',
          right: 'Cause of losing focus',
        },
        {
          id: 'tc3',
          left: '3. Comparing lives online',
          right: 'Cause of stress',
        },
        {
          id: 'tc4',
          left: '4. Controlling screen time',
          right: 'Healthy, balanced habit',
        },
      ],
    },
    finalTask: {
      title: 'My Balanced Tech Routine',
      instruction: 'Explain how you use technology and one habit for balance.',
      fields: [
        {
          key: 'use',
          label: 'How I use technology',
          placeholder: 'e.g., study English and organize my work',
        },
        {
          key: 'balance',
          label: 'How I stay balanced',
          placeholder: 'e.g., turn off notifications when studying',
        },
      ],
      template: (v) =>
        `I use technology every day to ${
          v.use || 'study English and stay organized'
        }. One problem is losing focus, so I try to ${
          v.balance || 'limit my screen time and take breaks'
        }.`,
    },
  },
  {
    id: 25,
    levelNumber: 5,
    level: 'B1',
    title: 'Healthy Habits and Lifestyle',
    skillFocus: 'Speaking + Listening',
    iconName: 'Heart',
    goal: 'Talk about realistic daily habits, balanced meals, rest, and mental health.',
    rememberTip:
      "Use 'I try to...' and 'Small habits can create big changes over time.'",
    warmUp: [
      'What healthy habit do you already have?',
      'What habits would you like to improve?',
      'What do you do to relax or rest?',
      'Do you think small habits can create big changes?',
    ],
    preListening: [
      'Why is starting with small, realistic habits better than trying to be perfect?',
    ],
    vocabulary: [
      {
        word: 'lifestyle',
        meaning: 'The way a person lives, works, and takes care of themselves.',
        emoji: '🌿',
      },
      {
        word: 'balanced meal',
        meaning: 'A meal with healthy amounts of different nutrients.',
        emoji: '🥗',
      },
      {
        word: 'realistic',
        meaning: 'Practical and possible to achieve in real life.',
        emoji: '🎯',
      },
      {
        word: 'mental health',
        meaning: 'Emotional and psychological well-being.',
        emoji: '🧠',
      },
      {
        word: 'over time',
        meaning: 'Gradually, across weeks, months, or years.',
        emoji: '📈',
      },
    ],
    expressions: [
      'A healthy lifestyle is about small choices that we make regularly.',
      "It's better to start with small habits, like walking for 20 minutes.",
      'Mental health is also important.',
      'Taking breaks and talking to friends can help you feel better.',
      'Small habits, when repeated, can create big changes over time.',
    ],
    miniPractice: [
      {
        prompt: 'Small ______ can create big changes over time.',
        answer: 'habits',
        hint: 'daily actions',
      },
      {
        prompt: 'Drinking ______ is important for your body.',
        answer: 'water',
        hint: 'H2O',
      },
      {
        prompt: 'It is better to make changes that feel ______.',
        answer: 'realistic',
        hint: 'possible',
      },
      {
        prompt: '______ health is also important for a healthy life.',
        answer: 'Mental',
        hint: 'mind and emotions',
      },
      {
        prompt: 'Better daily ______ can improve your lifestyle.',
        answer: 'choices',
        hint: 'decisions',
      },
    ],
    audio: {
      title: 'B1 Audio 05 – Healthy Habits and Lifestyle',
      description:
        'Why realistic small choices and mental rest matter more than perfection.',
      script: [
        'Hello. Today I want to talk about healthy habits and lifestyle. A healthy lifestyle is not only about going to the gym every day; it is about small choices that we make regularly.',
        'You can walk for 20 minutes, eat more fruit, sleep a little earlier, or reduce fast food during the week. Mental health is also important. Taking breaks, talking to friends, and doing things you enjoy can help you feel better.',
        'In my opinion, a healthy lifestyle should be possible and realistic. Small habits, when repeated, can create big changes over time.',
      ],
      questions: [
        {
          q: '1. According to the speaker, a healthy lifestyle is about:',
          options: [
            'Small choices we make regularly',
            'Going to the gym every day',
            'Changing everything at once',
          ],
          correctIndex: 0,
        },
        {
          q: '2. What can help mental health?',
          options: [
            'Skipping meals',
            'Talking to friends and taking breaks',
            'Staying busy all the time',
          ],
          correctIndex: 1,
        },
        {
          q: '3. Small habits can create:',
          options: ['More stress', 'Big changes over time', 'Less free time'],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: "Why shouldn't people try to change everything at once?",
          a: 'Because it is not always realistic.',
        },
      ],
    },
    speakingDiscussion: [
      'What is one small habit that can make a big difference?',
      'Why is rest important for a healthy lifestyle?',
      'What realistic habit could you start this week?',
    ],
    followUpPrompts: [
      'Why does that matter to you?',
      'How can you stay consistent?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Match Healthy Habits & Benefits',
      instructions:
        'Match each healthy action on the left with its benefit on the right.',
      pairs: [
        {
          id: 'hh1',
          left: '1. Walking 20 minutes',
          right: 'Moves your body without extreme effort',
        },
        {
          id: 'hh2',
          left: '2. Taking short breaks',
          right: 'Protects mental health on busy days',
        },
        {
          id: 'hh3',
          left: '3. Realistic goals',
          right: 'Easy to repeat consistently over time',
        },
        {
          id: 'hh4',
          left: '4. Eating balanced meals',
          right: 'Gives steady energy during the day',
        },
      ],
    },
    finalTask: {
      title: 'My Healthy Habit Plan',
      instruction:
        'Share one healthy habit you have and one realistic change you want to make.',
      fields: [
        {
          key: 'current',
          label: 'Habit I already have',
          placeholder: 'e.g., drinking plenty of water every day',
        },
        {
          key: 'newHabit',
          label: 'Realistic change this week',
          placeholder: 'e.g., walking for 20 minutes and sleeping earlier',
        },
      ],
      template: (v) =>
        `I already try to stay healthy by ${
          v.current || 'drinking water every day'
        }. This week, I want to start a realistic habit: ${
          v.newHabit || 'walking for 20 minutes'
        }. Small habits create big changes over time.`,
    },
  },
  {
    id: 26,
    levelNumber: 6,
    level: 'B1',
    title: 'Travel Problems and Solutions',
    skillFocus: 'Speaking + Listening',
    iconName: 'MapPin',
    goal: 'Talk about common travel challenges (delayed flights, lost luggage, getting lost) and practical solutions.',
    rememberTip:
      "Use First Conditional: 'If I get lost, I can use a map or ask someone for help.'",
    warmUp: [
      'What travel problems have you had before?',
      'What can people do if they get lost?',
      'What should people prepare before a trip?',
      'How can technology help travelers?',
    ],
    preListening: [
      'Why is staying calm the most important reaction during a travel problem?',
    ],
    vocabulary: [
      {
        word: 'flight delayed',
        meaning: 'When a plane leaves later than scheduled.',
        emoji: '🛫',
      },
      {
        word: 'luggage',
        meaning: 'Suitcases and bags you carry when traveling.',
        emoji: '🧳',
      },
      {
        word: 'directions',
        meaning: 'Instructions on how to get to a place.',
        emoji: '🧭',
      },
      {
        word: 'translation app',
        meaning: 'An app that translates words into another language.',
        emoji: '📲',
      },
      {
        word: 'documents',
        meaning: 'Official papers like passports and tickets.',
        emoji: '📄',
      },
      { word: 'solution', meaning: 'A way to solve a problem.', emoji: '💡' },
    ],
    expressions: [
      'Your flight can be delayed, or your luggage can be lost.',
      'If you miss a bus or train, stay calm and check the next option.',
      "If you don't understand directions, you can use a map or a translation app.",
      'Before you travel, save important addresses and keep copies of documents.',
      'In my opinion, problems are part of traveling.',
    ],
    miniPractice: [
      {
        prompt: 'A flight can be ______ when it leaves late.',
        answer: 'delayed',
        hint: 'postponed',
      },
      {
        prompt: 'Your ______ can be lost at the airport.',
        answer: 'luggage',
        hint: 'suitcases',
      },
      {
        prompt: "If you don't know the city, you can get ______.",
        answer: 'lost',
        hint: "don't know where you are",
      },
      {
        prompt: 'A ______ app can help you understand another language.',
        answer: 'translation',
        hint: 'language converter',
      },
      {
        prompt: 'It is important to stay ______ and look for solutions.',
        answer: 'calm',
        hint: 'not panicked',
      },
    ],
    audio: {
      title: 'B1 Audio 06 – Travel Problems and Solutions',
      description:
        'How to prepare for trips and react calmly when travel problems happen.',
      script: [
        'Hi. Today I want to talk about travel problems and solutions. Traveling can be exciting, but your flight can be delayed, your luggage can be lost, or you can get lost in a new city.',
        "If you miss a bus or train, it is important to stay calm and check the next option. If you don't understand directions, you can use a map, ask someone for help, or use a translation app.",
        'Before you travel, save important addresses and keep copies of documents. If we stay calm and look for solutions, the trip can still be a good experience.',
      ],
      questions: [
        {
          q: '1. What should you do if you miss a bus or train?',
          options: [
            'Go home immediately',
            'Stay calm and check the next option',
            'Get angry',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What can help when you do not understand directions?',
          options: [
            'A map, help from someone, or a translation app',
            'More clothes',
            'A menu',
          ],
          correctIndex: 0,
        },
        {
          q: '3. What is a good thing to do before traveling?',
          options: [
            'Save addresses and check transportation options',
            'Keep no documents',
            'Sleep at the station',
          ],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'What makes a trip stay a good experience even with problems?',
          a: 'Staying calm, asking for help, and looking for solutions.',
        },
      ],
    },
    speakingDiscussion: [
      'What would you do if your flight was delayed?',
      'What should you do if luggage is lost?',
      'What apps or tools help the most while traveling?',
    ],
    followUpPrompts: [
      'How would you ask for help politely?',
      'What would you prepare next time?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Match Travel Problems with Smart Solutions',
      instructions:
        'Match each travel problem on the left with the best solution on the right.',
      pairs: [
        {
          id: 'tp1',
          left: '1. You get lost in a new city',
          right: 'Use a map or ask someone politely',
        },
        {
          id: 'tp2',
          left: "2. You don't speak the local language",
          right: 'Open a translation app',
        },
        {
          id: 'tp3',
          left: '3. You miss the bus or train',
          right: 'Stay calm and check the next schedule',
        },
        {
          id: 'tp4',
          left: '4. You want to prevent document loss',
          right: 'Keep digital and paper copies before traveling',
        },
      ],
    },
    finalTask: {
      title: 'Travel Problem & Solution',
      instruction: 'Describe a travel problem and how you would solve it.',
      fields: [
        {
          key: 'problem',
          label: 'The travel problem',
          placeholder: 'e.g., missing a train in another country',
        },
        {
          key: 'solution',
          label: 'How I would solve it',
          placeholder:
            'e.g., stay calm, use a translation app, and check the next train',
        },
      ],
      template: (v) =>
        `If I had a travel problem like ${
          v.problem || 'getting lost in a new city'
        }, I would ${
          v.solution ||
          'stay calm, check my map, and ask someone for directions'
        }. Preparation and staying calm always help.`,
    },
  },
  {
    id: 27,
    levelNumber: 7,
    level: 'B1',
    title: 'Making Suggestions and Giving Advice',
    skillFocus: 'Speaking + Listening',
    iconName: 'Lightbulb',
    goal: "Give polite, kind, and realistic advice using 'You should...', 'You could...', 'Why don't you...?', and 'Maybe you could try...'",
    rememberTip:
      "Use soft expressions like 'Maybe you could try...' or 'I think it might help to...' so your advice sounds polite.",
    warmUp: [
      'When do people usually ask for advice?',
      'How can people give advice politely?',
      'What advice would you give to someone who wants to improve English?',
      'Why should advice be realistic?',
    ],
    preListening: [
      'Why do people sometimes prefer gentle suggestions instead of direct orders?',
    ],
    vocabulary: [
      {
        word: 'suggestion',
        meaning: 'An idea or plan offered for someone to consider.',
        emoji: '💡',
      },
      {
        word: 'should',
        meaning: 'Used to say what is the right or good thing to do.',
        emoji: '👍',
      },
      {
        word: 'could',
        meaning: 'Used to make a polite, gentle suggestion.',
        emoji: '🤝',
      },
      {
        word: 'improve',
        meaning: 'To become better at something.',
        emoji: '📈',
      },
      {
        word: 'polite',
        meaning: 'Showing good manners and respect for feelings.',
        emoji: '😊',
      },
    ],
    expressions: [
      'You should practice a little every day.',
      'Maybe you could sleep earlier tonight.',
      "Why don't you watch short videos in English?",
      'I think it might help to study in short sessions.',
      'In my opinion, good advice should be kind, clear, and realistic.',
    ],
    miniPractice: [
      {
        prompt: 'If your friend is ______, you can suggest a break.',
        answer: 'tired',
        hint: 'needing rest',
      },
      {
        prompt: 'You ______ study a little every day.',
        answer: 'should',
        hint: 'advice modal',
      },
      {
        prompt: 'A good way to ______ your English is to practice often.',
        answer: 'improve',
        hint: 'get better',
      },
      {
        prompt: 'It is better to give ______ advice, not rude advice.',
        answer: 'kind',
        hint: 'caring',
      },
      {
        prompt: 'Good advice should also be ______, not impossible.',
        answer: 'realistic',
        hint: 'achievable',
      },
    ],
    audio: {
      title: 'B1 Audio 07 – Making Suggestions and Giving Advice',
      description: 'How to give polite, realistic suggestions to help friends.',
      script: [
        "Hello. Today I want to talk about making suggestions and giving advice. We can say, 'You should,' 'You could,' or 'Why don't you?'",
        "If someone wants to improve their English, you can say, 'You should practice a little every day,' or 'Why don't you watch short videos in English?'",
        "Sometimes, people don't want someone to tell them what to do. So, soft expressions like 'Maybe you could try' or 'I think it might help to' are useful. Good advice should be kind, clear, and realistic.",
      ],
      questions: [
        {
          q: '1. What is one suggestion for improving English?',
          options: [
            'Sleep all day',
            'Practice a little every day',
            'Stop studying',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Which expression is softer and more polite?',
          options: ['Do it now.', 'Maybe you could try.', 'You must do this.'],
          correctIndex: 1,
        },
        {
          q: "3. In the speaker's opinion, good advice should be:",
          options: [
            'Fast and strict',
            'Kind, clear, and realistic',
            'Formal and difficult',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why are soft expressions useful?',
          a: 'Because people do not always want someone to tell them directly what to do.',
        },
      ],
    },
    speakingDiscussion: [
      'What advice would you give to a friend who is stressed?',
      'What polite expression do you like to use when giving advice?',
      'What suggestion would help a student improve English speaking?',
    ],
    followUpPrompts: [
      'How could you make that advice sound softer?',
      'Is that realistic for a busy person?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Match Direct Orders with Polite Suggestions',
      instructions:
        'Match each direct statement on the left with a softer, polite B1 suggestion on the right.',
      pairs: [
        {
          id: 'sg1',
          left: "1. 'Sleep early!'",
          right: "'Maybe you could sleep a little earlier tonight.'",
        },
        {
          id: 'sg2',
          left: "2. 'Watch English videos!'",
          right: "'Why don't you watch short videos in English?'",
        },
        {
          id: 'sg3',
          left: "3. 'Take notes!'",
          right: "'I think it might help to take short notes.'",
        },
        {
          id: 'sg4',
          left: "4. 'Stop working!'",
          right: "'You look tired—you should take a short break.'",
        },
      ],
    },
    finalTask: {
      title: 'Give Polite Advice',
      instruction:
        "Choose a friend's problem and give two polite, realistic suggestions.",
      fields: [
        {
          key: 'problem',
          label: "Friend's problem",
          placeholder: 'e.g., wants to speak English with more confidence',
        },
        {
          key: 'sug1',
          label: "Suggestion 1 (Why don't you...)",
          placeholder: 'e.g., record short voice messages every day',
        },
        {
          key: 'sug2',
          label: 'Suggestion 2 (Maybe you could...)',
          placeholder: 'e.g., watch short English videos',
        },
      ],
      template: (v) =>
        `If my friend ${
          v.problem || 'wants to improve their English'
        }, I would say: "Why don't you ${
          v.sug1 || 'practice a little every day'
        }? Maybe you could also ${
          v.sug2 || 'watch short videos in English'
        }." Good advice should always be kind and realistic.`,
    },
  },
  {
    id: 28,
    levelNumber: 8,
    level: 'B1',
    title: 'Talking About Future Plans',
    skillFocus: 'Speaking + Listening',
    iconName: 'Target',
    goal: "Discuss future goals, travel, and English milestones using 'I want to...', 'Next year, I would like to...', and 'I need to...'",
    rememberTip:
      'Plans need action, organization, and patience to move forward.',
    warmUp: [
      'What future plans do you have for next year?',
      'What goals are important to you now?',
      'How can English help your future?',
      'Why do plans need action and patience?',
    ],
    preListening: [
      'How can traveling to another country help you practice English in real situations?',
    ],
    vocabulary: [
      {
        word: 'opportunity',
        meaning: 'A chance to do something good or advance in life.',
        emoji: '🚪',
      },
      {
        word: 'exam',
        meaning: 'An official test of knowledge or ability.',
        emoji: '📝',
      },
      {
        word: 'culture',
        meaning: 'The traditions, art, and way of life of a country.',
        emoji: '🌎',
      },
      {
        word: 'patience',
        meaning: 'The ability to stay calm and keep trying over time.',
        emoji: '⏳',
      },
      {
        word: 'direction',
        meaning: 'A clear path or purpose toward a goal.',
        emoji: '🧭',
      },
      {
        word: 'move forward',
        meaning: 'To make progress toward the future.',
        emoji: '➡️',
      },
    ],
    expressions: [
      'I want to improve my English because it can open new opportunities.',
      'Next year, I would like to take an English exam.',
      'I think traveling is a great way to learn about different cultures.',
      "Plans don't happen automatically; we need action, organization, and patience.",
      'In my opinion, future plans are important because they give us direction.',
    ],
    miniPractice: [
      {
        prompt: 'Learning English can open new ______.',
        answer: 'opportunities',
        hint: 'chances',
      },
      {
        prompt: 'Next year, she would like to take an English ______.',
        answer: 'exam',
        hint: 'test',
      },
      {
        prompt: 'Traveling helps people learn about different ______.',
        answer: 'cultures',
        hint: 'traditions',
      },
      {
        prompt: 'We need ______ because good results take time.',
        answer: 'patience',
        hint: 'calm persistence',
      },
      {
        prompt: 'Future plans give us ______.',
        answer: 'direction',
        hint: 'a clear path',
      },
    ],
    audio: {
      title: 'B1 Audio 08 – Talking About Future Plans',
      description:
        'How setting goals for English and travel gives us direction and motivation.',
      script: [
        'Hi. Today I want to talk about future plans. In my case, I want to improve my English because I believe it can open new opportunities.',
        'Next year, I would like to take an English exam and feel more confident when I speak. I also want to travel to another country to learn about different cultures.',
        "Plans don't happen automatically; we need action, organization, and patience. In my opinion, future plans are important because they give us direction and help us move forward.",
      ],
      questions: [
        {
          q: '1. What would the speaker like to do next year?',
          options: ['Buy a car', 'Take an English exam', 'Stop studying'],
          correctIndex: 1,
        },
        {
          q: '2. What do plans need according to the speaker?',
          options: [
            'Luck only',
            'Action, organization, and patience',
            'Perfect conditions',
          ],
          correctIndex: 1,
        },
        {
          q: '3. Why are future plans important?',
          options: [
            'They give us direction',
            'They remove all problems',
            'They stop change',
          ],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'What does the speaker need to do regularly to improve English?',
          a: 'Study regularly, practice speaking, and listen to English every week.',
        },
      ],
    },
    speakingDiscussion: [
      'What future plan is most important to you now?',
      'What actions can help you reach that plan this month?',
      'Why is patience important for long-term goals?',
    ],
    followUpPrompts: [
      'What is your first step?',
      'How will English help with that goal?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Match Future Goals with Required Actions',
      instructions:
        'Match each goal on the left with the realistic action on the right.',
      pairs: [
        {
          id: 'fp1',
          left: '1. Speak English confidently',
          right: 'Practice speaking and listening every week',
        },
        {
          id: 'fp2',
          left: '2. Pass an English exam',
          right: 'Study regularly with organization',
        },
        {
          id: 'fp3',
          left: '3. Learn about new cultures',
          right: 'Travel and talk to local people',
        },
        {
          id: 'fp4',
          left: '4. Reach long-term goals',
          right: 'Combine action with patience',
        },
      ],
    },
    finalTask: {
      title: 'My Future Plan',
      instruction:
        'Share one important future goal and the actions you need to achieve it.',
      fields: [
        {
          key: 'goal',
          label: 'Next year, I would like to...',
          placeholder: 'e.g., travel abroad and speak English fluently',
        },
        {
          key: 'action',
          label: 'Actions I need to take',
          placeholder: 'e.g., practice speaking every week with patience',
        },
      ],
      template: (v) =>
        `Next year, I would like to ${
          v.goal ||
          'travel to another country and feel confident speaking English'
        }. To achieve this goal, I need to ${
          v.action || 'study regularly and stay patient'
        }. Future plans give me clear direction.`,
    },
  },
  {
    id: 29,
    levelNumber: 9,
    level: 'B1',
    title: 'Social Media and Online Habits',
    skillFocus: 'Speaking + Listening',
    iconName: 'Smartphone',
    goal: 'Discuss the pros and cons of social media, scrolling, comparison, and healthy screen-time boundaries.',
    rememberTip:
      'Remember: Social media should be a tool, not something that controls our routine or emotions.',
    warmUp: [
      'How often do you use social media?',
      'What are some good things about social media?',
      'What online habits can become unhealthy?',
      'How can people use social media in a better way?',
    ],
    preListening: [
      'Why can comparing your real life to social media posts make you feel insecure?',
    ],
    vocabulary: [
      {
        word: 'connected',
        meaning: 'In touch with friends, family, or communities.',
        emoji: '🔗',
      },
      {
        word: 'community',
        meaning: 'A group of people who share similar interests.',
        emoji: '👥',
      },
      {
        word: 'scrolling',
        meaning: 'Moving continuously down a screen feed.',
        emoji: '📲',
      },
      {
        word: 'comparison',
        meaning: 'Measuring your life against others.',
        emoji: '⚖️',
      },
      {
        word: 'insecure',
        meaning: 'Not confident or feeling bad about yourself.',
        emoji: '😔',
      },
      {
        word: 'screen time',
        meaning: 'Total hours spent looking at screens.',
        emoji: '⏳',
      },
      {
        word: 'positive content',
        meaning: 'Posts that inspire, educate, or help you.',
        emoji: '✨',
      },
    ],
    expressions: [
      'Social media helps people stay connected and find communities.',
      'Some people spend many hours scrolling without realizing how much time they lose.',
      'People often post only the best parts of their lives.',
      'We can limit screen time, follow positive content, and take breaks.',
      'Social media should be a tool, not a master.',
    ],
    miniPractice: [
      {
        prompt: 'Social media helps people stay ______.',
        answer: 'connected',
        hint: 'in touch',
      },
      {
        prompt: 'Many users spend hours ______ without noticing the time.',
        answer: 'scrolling',
        hint: 'swiping feeds',
      },
      {
        prompt: 'Online ______ can make people feel bad about themselves.',
        answer: 'comparison',
        hint: 'comparing to others',
      },
      {
        prompt: 'It is useful to limit daily ______.',
        answer: 'screen time',
        hint: 'phone hours',
      },
      {
        prompt: 'Social media should be a ______, not a master.',
        answer: 'tool',
        hint: 'useful instrument',
      },
    ],
    audio: {
      title: 'B1 Audio 09 – Social Media and Online Habits',
      description:
        'How to enjoy communities online while avoiding endless scrolling and comparison.',
      script: [
        'Hello. Today I want to talk about social media and online habits. Social media helps people stay connected, learn new things, and find communities with similar interests.',
        "However, some people spend many hours scrolling and don't realize how much time they lose. Another problem is comparison. People often post only the best parts of their lives, and this can make others feel insecure.",
        'Healthy online habits are important. We can limit screen time, follow positive content, and take breaks from our phones. Social media should be a tool, not something that controls our routine.',
      ],
      questions: [
        {
          q: '1. What is one positive thing about social media?',
          options: [
            'It makes people sleep more',
            'It helps people stay connected',
            'It removes all problems',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What problem is mentioned in the audio?',
          options: ['Losing passports', 'Comparison', 'Bad weather'],
          correctIndex: 1,
        },
        {
          q: "3. In the speaker's opinion, social media should be:",
          options: ['Something that controls us', 'A tool', 'A competition'],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What are three healthy online habits mentioned in the audio?',
          a: 'Limiting screen time, following positive content, and taking breaks from our phones.',
        },
      ],
    },
    speakingDiscussion: [
      'What do you like and dislike about social media?',
      'How much screen time is too much?',
      'What positive accounts or communities do you follow?',
    ],
    followUpPrompts: [
      'Why is comparison harmful?',
      'What online habit do you want to improve?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Social Media: Unhealthy Habit vs. Healthy Boundary',
      instructions:
        'Match each online behavior on the left with its effect or solution on the right.',
      pairs: [
        {
          id: 'sm1',
          left: '1. Endless scrolling',
          right: 'Losing hours without noticing',
        },
        {
          id: 'sm2',
          left: '2. Comparing to highlight posts',
          right: 'Feeling insecure or stressed',
        },
        {
          id: 'sm3',
          left: '3. Following positive content',
          right: 'Learning new things and feeling inspired',
        },
        {
          id: 'sm4',
          left: '4. Limiting screen time',
          right: 'Keeping social media as a helpful tool',
        },
      ],
    },
    finalTask: {
      title: 'My Healthy Online Habits',
      instruction:
        'Talk about how you use social media and one healthy boundary you practice.',
      fields: [
        {
          key: 'use',
          label: 'What I use social media for',
          placeholder: 'e.g., stay connected with friends and learn English',
        },
        {
          key: 'habit',
          label: 'My healthy habit',
          placeholder: 'e.g., limit screen time and follow positive content',
        },
      ],
      template: (v) =>
        `I usually use social media to ${
          v.use || 'stay connected and learn new things'
        }. Because comparison and scrolling can waste time, I try to ${
          v.habit || 'limit my screen time and take breaks'
        }.`,
    },
  },
  {
    id: 30,
    levelNumber: 10,
    level: 'B1',
    title: 'Solving Problems in Daily Life',
    skillFocus: 'Speaking + Listening',
    iconName: 'Lightbulb',
    goal: 'Describe step-by-step problem-solving strategies and resolve disagreements calmly.',
    rememberTip:
      'Step 1: Stay calm. Step 2: Understand the problem. Step 3: Think about possible solutions.',
    warmUp: [
      'What small problems happen in daily life?',
      'Why is it important to stay calm when there is a problem?',
      'What do you usually do when you are late?',
      'How can people solve disagreements politely?',
    ],
    preListening: ['Why does panicking make it harder to solve a problem?'],
    vocabulary: [
      {
        word: 'conflict',
        meaning: 'A serious disagreement or argument.',
        emoji: '⚡',
      },
      {
        word: 'decision',
        meaning: 'A choice you make after thinking.',
        emoji: '🔀',
      },
      {
        word: 'option',
        meaning: 'One possible choice or solution.',
        emoji: '🛤️',
      },
      {
        word: 'deal with',
        meaning: 'To handle or take action on a problem.',
        emoji: '🛠️',
      },
      {
        word: 'panic',
        meaning: 'To feel sudden strong fear that stops clear thinking.',
        emoji: '😱',
      },
    ],
    expressions: [
      'When we have a problem, the first step is to stay calm.',
      'If we panic, it becomes harder to think clearly.',
      'If you are late, you can send a message and explain the situation.',
      'If you have a disagreement, listen and explain your point of view.',
      'In my opinion, solving problems is a skill.',
    ],
    miniPractice: [
      {
        prompt: 'When we have a problem, the first step is to stay ______.',
        answer: 'calm',
        hint: 'peaceful',
      },
      {
        prompt: 'If we ______, it becomes harder to think clearly.',
        answer: 'panic',
        hint: 'freak out',
      },
      {
        prompt: 'Sometimes, there is more than one ______.',
        answer: 'option',
        hint: 'choice',
      },
      {
        prompt: 'A disagreement at work can be a ______.',
        answer: 'conflict',
        hint: 'clash',
      },
      {
        prompt: 'We need to learn how to ______ problems.',
        answer: 'deal with',
        hint: 'handle',
      },
    ],
    audio: {
      title: 'B1 Audio 10 – Solving Problems in Daily Life',
      description:
        'A practical 3-step method for handling daily problems and conflicts.',
      script: [
        'Hi. Today I want to talk about solving problems in daily life. When we have a problem, the first step is to stay calm. If we panic, it becomes harder to think clearly.',
        'The second step is to understand the problem. After that, think about possible solutions. For example, if you are late, you can send a message and explain the situation.',
        'If you have a disagreement with someone, you can listen, explain your point of view, and try to find a solution together. Solving problems is a skill.',
      ],
      questions: [
        {
          q: '1. What is the first step when we have a problem?',
          options: ['Stay calm', 'Ignore it', 'Complain'],
          correctIndex: 0,
        },
        {
          q: '2. If you are late, what can you do?',
          options: [
            'Hide the problem',
            'Send a message and explain the situation',
            'Get angry',
          ],
          correctIndex: 1,
        },
        {
          q: '3. In a disagreement, what should people try to do?',
          options: [
            'Win the argument',
            'Find a solution together',
            'Stop listening',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why is solving problems called a skill?',
          a: 'Because the more we practice, the better we become.',
        },
      ],
    },
    speakingDiscussion: [
      'What small daily problem happens to you sometimes?',
      'What do you do to stay calm?',
      'Why is listening important in a disagreement?',
    ],
    followUpPrompts: [
      'What options do you consider?',
      'How do you explain your point of view politely?',
    ],
    specialActivity: {
      type: 'routine_order',
      title: 'Put the 4 Problem-Solving Steps in Order',
      instructions: 'Click the steps in the logical order from 1 to 4!',
      scrambledItems: [
        {
          id: 'ps3',
          text: '3. Think about possible options and solutions.',
          correctOrder: 3,
        },
        {
          id: 'ps1',
          text: '1. Stay calm and avoid panicking.',
          correctOrder: 1,
        },
        {
          id: 'ps4',
          text: '4. Communicate clearly and take action.',
          correctOrder: 4,
        },
        {
          id: 'ps2',
          text: '2. Understand what happened and why.',
          correctOrder: 2,
        },
      ],
    },
    finalTask: {
      title: 'My Problem-Solving Approach',
      instruction:
        'Describe a daily problem and how you solve it step by step.',
      fields: [
        {
          key: 'prob',
          label: 'The problem',
          placeholder: 'e.g., being late for an important meeting',
        },
        {
          key: 'step',
          label: 'My solution',
          placeholder: 'e.g., stay calm, send a message, and explain clearly',
        },
      ],
      template: (v) =>
        `When I face a problem like ${
          v.prob || 'being late'
        }, the first step is to stay calm. Then I ${
          v.step || 'send a message and explain the situation clearly'
        }. Practicing problem-solving helps me handle stress.`,
    },
  },

  // ======================== LEVEL B2 (LESSONS 31–40) ========================
  {
    id: 31,
    levelNumber: 1,
    level: 'B2',
    title: 'Artificial Intelligence in Daily Life',
    skillFocus: 'Speaking + Listening',
    iconName: 'Brain',
    goal: 'Discuss how AI is used in everyday life, weigh productivity benefits against privacy and over-dependence, and defend nuanced opinions.',
    rememberTip:
      "Support your opinions with balanced arguments: 'One advantage is..., however, one concern is...'",
    warmUp: [
      'What apps or AI tools do you use every day?',
      'Have you ever used ChatGPT, Google Translate, or an AI assistant?',
      'In your opinion, is artificial intelligence making life easier? Why?',
      'What are some areas where AI is becoming more common?',
    ],
    preListening: [
      'What possible risks could AI create regarding privacy and human judgment?',
    ],
    vocabulary: [
      {
        word: 'AI (Artificial Intelligence)',
        meaning:
          'Technology that performs tasks usually requiring human intelligence.',
        emoji: '🤖',
      },
      {
        word: 'productivity',
        meaning: 'The ability to complete tasks efficiently and save time.',
        emoji: '⚡',
      },
      {
        word: 'rely on',
        meaning: 'To depend on something or someone.',
        emoji: '🔗',
      },
      {
        word: 'accurate',
        meaning: 'Correct, exact, and without errors.',
        emoji: '🎯',
      },
      {
        word: 'privacy',
        meaning: 'Protection of personal information and data.',
        emoji: '🔒',
      },
      {
        word: 'human judgment',
        meaning:
          'Human decision-making based on ethics, creativity, and context.',
        emoji: '🧠',
      },
    ],
    expressions: [
      'AI can help us write emails, organize schedules, and brainstorm ideas.',
      'One reason people like AI tools is because they save time.',
      'One concern is that people may start relying too much on AI.',
      'Another concern is privacy when apps collect personal information.',
      'AI should support people, not completely replace human judgment or creativity.',
    ],
    miniPractice: [
      {
        prompt: 'AI tools are popular because they save ______.',
        answer: 'time',
        hint: 'efficiency',
      },
      {
        prompt: 'People may start ______ too much on AI instead of thinking.',
        answer: 'relying',
        hint: 'depending',
      },
      {
        prompt: 'Another major concern when apps collect data is ______.',
        answer: 'privacy',
        hint: 'data protection',
      },
      {
        prompt: 'AI should not replace human ______ or creativity.',
        answer: 'judgment',
        hint: 'decision-making',
      },
      {
        prompt: 'AI can help students check grammar and ______ ideas.',
        answer: 'brainstorm',
        hint: 'generate thoughts',
      },
    ],
    audio: {
      title: 'B2 Audio 01 – Artificial Intelligence in Daily Life',
      description:
        'An exploration of everyday AI benefits, productivity, privacy, and human responsibility.',
      script: [
        'Artificial intelligence is becoming a normal part of everyday life. For example, AI can help write emails, suggest music, organize schedules, translate texts, and answer questions online.',
        'One reason people like AI tools is because they save time and help people be more productive. However, there are also some concerns. One issue is that people may start relying too much on AI instead of thinking for themselves.',
        'Another concern is privacy, especially when apps collect personal information. In my opinion, AI is a useful tool when used in a balanced way, but it should not completely replace human judgment, creativity, or responsibility.',
      ],
      questions: [
        {
          q: '1. According to the speaker, what is one common use of AI?',
          options: [
            'Driving taxis',
            'Writing messages and organizing tasks',
            'Building houses',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What is one benefit of AI mentioned in the audio?',
          options: [
            'It makes everything cheaper',
            'It saves time',
            'It eliminates all mistakes',
          ],
          correctIndex: 1,
        },
        {
          q: '3. What concern does the speaker mention?',
          options: [
            'People may become too dependent on AI',
            'AI is too expensive for schools',
            'Students dislike technology',
          ],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'According to the speaker, what should AI never replace?',
          a: 'Human judgment, creativity, or responsibility.',
        },
      ],
    },
    speakingDiscussion: [
      'What are the biggest advantages and dangers of relying on AI?',
      'Do you think students should use AI for schoolwork? Why or why not?',
      'Do you think AI will create more jobs or replace more jobs?',
      'How might AI change daily life in the next 10 years?',
    ],
    followUpPrompts: [
      'Can you give an example?',
      'Where would you draw the line?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'AI Impact Analysis: Match Concepts & Implications',
      instructions:
        'Match each AI factor on the left with its real-world implication on the right.',
      pairs: [
        {
          id: 'ai1',
          left: '1. Brainstorming & Drafting',
          right: 'Saves time and boosts daily productivity',
        },
        {
          id: 'ai2',
          left: '2. Over-reliance on AI',
          right: 'Weakens independent critical thinking',
        },
        {
          id: 'ai3',
          left: '3. Data collection by apps',
          right: 'Creates personal privacy concerns',
        },
        {
          id: 'ai4',
          left: '4. Human creativity & ethics',
          right: 'Must remain under human responsibility',
        },
      ],
    },
    finalTask: {
      title: 'Mini Opinion Talk: Is AI Making Us Better or Too Dependent?',
      instruction:
        'Deliver a 1-minute balanced opinion talk with examples, benefits, and risks.',
      fields: [
        {
          key: 'benefit',
          label: 'Main benefit & example',
          placeholder: 'e.g., saves time when organizing work and translating',
        },
        {
          key: 'risk',
          label: 'Main risk or concern',
          placeholder: 'e.g., over-reliance and privacy issues',
        },
        {
          key: 'verdict',
          label: 'Your conclusion',
          placeholder: 'e.g., AI is a great tool if humans keep final judgment',
        },
      ],
      template: (v) =>
        `In my opinion, artificial intelligence is making life easier because it ${
          v.benefit || 'saves time and boosts productivity'
        }. However, one major concern is ${
          v.risk || 'that people may rely on it too much'
        }. Ultimately, I believe ${
          v.verdict || 'AI should support human judgment rather than replace it'
        }.`,
    },
  },
  {
    id: 32,
    levelNumber: 2,
    level: 'B2',
    title: 'Digital Detox',
    skillFocus: 'Speaking + Listening',
    iconName: 'Smartphone',
    goal: 'Discuss screen time, notification overload, and the experience of disconnecting for a weekend.',
    rememberTip:
      "Use contrast connectors: 'At first it felt strange, however, after a few hours I felt much more relaxed.'",
    warmUp: [
      'How much time do you usually spend on your phone every day?',
      'Which apps do you use the most?',
      'Do you ever feel that you spend too much time online? Why?',
      'What would be difficult if you stopped using your phone for one day?',
    ],
    preListening: ['Why do people feel overwhelmed by constant notifications?'],
    vocabulary: [
      {
        word: 'notification',
        meaning: 'A message or alert from an app or device.',
        emoji: '🔔',
      },
      {
        word: 'distraction',
        meaning: 'Something that pulls your attention away.',
        emoji: '⚡',
      },
      {
        word: 'mindful',
        meaning: 'Paying conscious attention to your habits and feelings.',
        emoji: '🧘',
      },
      {
        word: 'overwhelmed',
        meaning: 'Feeling stressed because there is too much stimulation.',
        emoji: '😵',
      },
      {
        word: 'disconnect',
        meaning: 'To intentionally stop using digital devices for a while.',
        emoji: '📵',
      },
    ],
    expressions: [
      'I noticed I was checking my phone in the morning, during meals, and before bed.',
      'I felt distracted, tired, and a little overwhelmed.',
      'At first it felt strange, but after a few hours I felt more relaxed.',
      'I did not need to stop using technology completely; I just needed better habits.',
      'Small changes can make a big difference.',
    ],
    miniPractice: [
      {
        prompt: 'Constant ______ pull our attention away from deep work.',
        answer: 'notifications',
        hint: 'app alerts',
      },
      {
        prompt: 'Checking messages nonstop made the speaker feel ______.',
        answer: 'overwhelmed',
        hint: 'overloaded',
      },
      {
        prompt: 'Doing a digital detox means choosing to ______ for a weekend.',
        answer: 'disconnect',
        hint: 'unplug',
      },
      {
        prompt: 'Being ______ helps us notice how apps affect our mood.',
        answer: 'mindful',
        hint: 'aware',
      },
      {
        prompt:
          'Better digital ______ are more realistic than quitting forever.',
        answer: 'habits',
        hint: 'routines',
      },
    ],
    audio: {
      title: 'B2 Audio 02 – Digital Detox',
      description:
        'A speaker shares what happened when they turned off notifications for a weekend.',
      script: [
        'Last month, I decided to try a digital detox for one weekend. I noticed that I was checking my phone all the time: in the morning, during meals, and before sleeping. I felt distracted, tired, and a little overwhelmed.',
        'On Saturday morning, I turned off most notifications and put my phone in another room. At first, it felt strange. But after a few hours, I started to feel more relaxed. I read a book, went for a walk, and had longer conversations.',
        'By Sunday evening, I realized that I did not need to stop using technology completely. I just needed better habits.',
      ],
      questions: [
        {
          q: '1. Why did the speaker decide to try a digital detox?',
          options: [
            'They wanted a new phone',
            'They felt distracted and tired from being online',
            'They had no internet',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What did the speaker do instead of using the phone?',
          options: [
            'Watched TV all day',
            'Read, went for walks, and spent time with family',
            'Worked longer hours',
          ],
          correctIndex: 1,
        },
        {
          q: '3. What did the speaker realize after the weekend?',
          options: [
            'Technology is always bad',
            'Small changes can help create better digital habits',
            'It is impossible to live without a phone',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What new habits did the speaker adopt after the weekend?',
          a: 'Not checking the phone during meals and avoiding social media before bed.',
        },
      ],
    },
    speakingDiscussion: [
      'Are notifications helpful or stressful? Explain your opinion.',
      'Should people have phone-free moments during the day?',
      'Would you try a digital detox for one weekend? Why or why not?',
    ],
    followUpPrompts: [
      'What would be a realistic solution?',
      'How would you feel at first?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Digital Detox Cause & Effect',
      instructions:
        'Match each digital habit on the left with its outcome on the right.',
      pairs: [
        {
          id: 'dd1',
          left: '1. Checking phone during meals',
          right: 'Shorter, distracted conversations',
        },
        {
          id: 'dd2',
          left: '2. Turning off notifications',
          right: 'Lower stress and deeper focus',
        },
        {
          id: 'dd3',
          left: '3. Avoiding screens before bed',
          right: 'Better rest and calmer evenings',
        },
        {
          id: 'dd4',
          left: '4. Weekend digital detox',
          right: 'Realizing you just need healthier habits',
        },
      ],
    },
    finalTask: {
      title: 'My One-Day Digital Detox Plan',
      instruction: 'Create a realistic one-day digital detox action plan.',
      fields: [
        {
          key: 'avoid',
          label: 'App or habit to avoid',
          placeholder: 'e.g., checking social media during meals',
        },
        {
          key: 'offline',
          label: 'Offline activity to do instead',
          placeholder: 'e.g., reading a book and going for a long walk',
        },
        {
          key: 'benefit',
          label: 'Expected benefit',
          placeholder: 'e.g., feeling calmer and more present',
        },
      ],
      template: (v) =>
        `For my one-day digital detox, I would avoid ${
          v.avoid || 'checking notifications during meals'
        }. Instead, I would spend time ${
          v.offline || 'reading and walking outdoors'
        }. Even though it might feel strange at first, the expected benefit is ${
          v.benefit || 'feeling much more relaxed and focused'
        }.`,
    },
  },
  {
    id: 33,
    levelNumber: 3,
    level: 'B2',
    title: 'Social Media Pressure',
    skillFocus: 'Speaking + Listening',
    iconName: 'Heart',
    goal: "Analyze online comparison, curated 'highlight reels', validation, and protecting self-image.",
    rememberTip:
      "Distinguish between real life and a curated 'highlight reel' when discussing social media.",
    warmUp: [
      'Do you think social media shows real life? Why or why not?',
      'Have you ever felt pressure because of something you saw online?',
      'Why do people compare themselves to others online?',
    ],
    preListening: [
      'What happens when people connect their self-worth to likes and comments?',
    ],
    vocabulary: [
      {
        word: 'highlight reel',
        meaning:
          "Only the best, most exciting moments of someone's life shown online.",
        emoji: '🎞️',
      },
      {
        word: 'validation',
        meaning: 'Approval or positive attention from other people.',
        emoji: '❤️',
      },
      { word: 'unrealistic', meaning: 'Not close to real life.', emoji: '🎭' },
      {
        word: 'self-image',
        meaning: 'The way a person sees and values themselves.',
        emoji: '🪞',
      },
      {
        word: 'awareness',
        meaning: 'Conscious knowledge of how something affects you.',
        emoji: '💡',
      },
    ],
    expressions: [
      'Social media often shows a highlight reel, not the full story.',
      'People usually post their best moments, not their difficult feelings.',
      'Some people start feeling that likes and comments define their value.',
      'A healthier relationship with social media starts with awareness.',
      'Remember that online life is not the same as real life.',
    ],
    miniPractice: [
      {
        prompt: 'Social media often shows a ______ reel, not the full story.',
        answer: 'highlight',
        hint: 'best moments',
      },
      {
        prompt: 'Depending on likes for approval is seeking online ______.',
        answer: 'validation',
        hint: 'external approval',
      },
      {
        prompt: 'Edited photos can create ______ expectations.',
        answer: 'unrealistic',
        hint: 'not real',
      },
      {
        prompt: "Constant comparison can damage a person's ______.",
        answer: 'self-image',
        hint: 'how you see yourself',
      },
      {
        prompt:
          'A healthier habit starts with ______ of how apps make you feel.',
        answer: 'awareness',
        hint: 'mindfulness',
      },
    ],
    audio: {
      title: 'B2 Audio 03 – Social Media Pressure',
      description:
        'Why curated online posts create pressure and how awareness protects self-esteem.',
      script: [
        'Social media is a normal part of daily life, but it can also create pressure. When people see perfect photos, exciting trips, and successful careers online, they may start comparing their own lives to what they see on the screen.',
        'The problem is that social media often shows a highlight reel, not the full story. Another issue is validation: some people start feeling that likes and followers define their value.',
        'A healthier relationship with social media starts with awareness. It is important to follow accounts that help us, take breaks, and remember that online life is not the same as real life.',
      ],
      questions: [
        {
          q: '1. What is one problem mentioned in the audio?',
          options: [
            'Online posts are often selected and edited',
            'Social media is only for teenagers',
            'All content is educational',
          ],
          correctIndex: 0,
        },
        {
          q: '2. What does the speaker suggest?',
          options: [
            'Stop using the internet completely',
            'Be more aware of how social media makes you feel',
            'Post every day',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why does social media create unrealistic expectations?',
          a: 'Because people post their best moments, not their boring days or personal problems.',
        },
      ],
    },
    speakingDiscussion: [
      'Do you think social media creates more connection or more pressure?',
      'Should influencers be more honest about their real lives?',
      'How can people protect their mental health while using social media?',
    ],
    followUpPrompts: [
      'Why do you think people feel that way?',
      'What would be a healthier habit?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Social Media Pressure: Myth vs. Reality',
      instructions:
        'Match each online illusion on the left with the reality on the right.',
      pairs: [
        {
          id: 'smp1',
          left: "1. 'Everyone online has a perfect life'",
          right: 'Posts are a curated highlight reel',
        },
        {
          id: 'smp2',
          left: "2. 'More likes mean higher self-worth'",
          right: 'External validation does not define your value',
        },
        {
          id: 'smp3',
          left: "3. 'I feel stressed after scrolling'",
          right: 'Unfollow accounts that trigger comparison',
        },
      ],
    },
    finalTask: {
      title: 'Advice Talk: Overcoming Social Media Pressure',
      instruction:
        'Give thoughtful advice to someone who feels insecure after using social media.',
      fields: [
        {
          key: 'reminder',
          label: 'What they should remember',
          placeholder: 'e.g., social media is only a highlight reel',
        },
        {
          key: 'habit',
          label: 'One habit to change',
          placeholder: 'e.g., unfollow unrealistic accounts and take breaks',
        },
      ],
      template: (v) =>
        `If someone feels pressured by social media, they should remember that ${
          v.reminder || 'online posts are only a curated highlight reel'
        }. A great first step is to ${
          v.habit ||
          'follow inspiring accounts and check how each app makes them feel'
        }.`,
    },
  },
  {
    id: 34,
    levelNumber: 4,
    level: 'B2',
    title: 'Procrastination and Productivity',
    skillFocus: 'Speaking + Listening',
    iconName: 'Clock',
    goal: 'Discuss why people procrastinate when tasks feel overwhelming and how taking one small step builds momentum.',
    rememberTip:
      'Key insight: Motivation does not always come before action—often action comes first!',
    warmUp: [
      'Do you usually do important tasks early or leave them until the last minute?',
      'What kinds of tasks do you often procrastinate on?',
      'Do you think being busy always means being productive?',
    ],
    preListening: [
      "Why does saying 'I will work on this for 10 minutes' beat waiting for motivation?",
    ],
    vocabulary: [
      {
        word: 'procrastination',
        meaning: 'The habit of delaying tasks you need to do.',
        emoji: '⏳',
      },
      {
        word: 'priority',
        meaning: 'Something more important than other tasks.',
        emoji: '⭐',
      },
      {
        word: 'overwhelmed',
        meaning: 'Feeling paralyzed because a task seems too big.',
        emoji: '🌊',
      },
      {
        word: 'momentum',
        meaning: 'Forward progress that makes continuing easier.',
        emoji: '🚀',
      },
      {
        word: 'steady progress',
        meaning: 'Consistent small steps rather than perfection.',
        emoji: '📈',
      },
    ],
    expressions: [
      'Procrastination usually happens when a task feels too big or unclear.',
      'Waiting made everything more stressful as the deadline got closer.',
      'One strategy that helped me was starting with one small step.',
      'Motivation does not always come before action; sometimes action comes first.',
      'Productivity is about progress, not perfection.',
    ],
    miniPractice: [
      {
        prompt: '______ is the habit of delaying important tasks.',
        answer: 'Procrastination',
        hint: 'putting things off',
      },
      {
        prompt: 'Big, unclear tasks can make people feel ______.',
        answer: 'overwhelmed',
        hint: 'stressed',
      },
      {
        prompt: 'Starting with one small ______ makes it easier to continue.',
        answer: 'step',
        hint: 'action',
      },
      {
        prompt: 'Sometimes action comes first, and ______ appears later.',
        answer: 'motivation',
        hint: 'drive',
      },
      {
        prompt: 'Productivity is about steady ______, not perfection.',
        answer: 'progress',
        hint: 'moving forward',
      },
    ],
    audio: {
      title: 'B2 Audio 04 – Procrastination and Productivity',
      description:
        'Overcoming overwhelm by taking a 10-minute first step instead of waiting for motivation.',
      script: [
        'I used to think procrastination meant being lazy, but for me it usually happened when a task felt too big or unclear. Waiting made everything more stressful as the deadline got closer.',
        "One strategy that helped me was starting with one small step. Instead of saying, 'I need to finish the whole project,' I would say, 'I will work on this for ten minutes.'",
        'I also learned that motivation does not always come before action. Sometimes action comes first, and motivation appears later. Productivity is about progress, not perfection.',
      ],
      questions: [
        {
          q: '1. Why did the speaker often procrastinate?',
          options: [
            'They did not care',
            'They felt overwhelmed by big tasks',
            'They had too much free time',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What strategy helped the speaker become more productive?',
          options: [
            'Working without breaks',
            'Starting with one small step',
            'Waiting for motivation',
          ],
          correctIndex: 1,
        },
        {
          q: '3. What did the speaker learn about productivity?',
          options: [
            'It means doing everything perfectly',
            'It is about making steady progress',
            'It means never resting',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why did the speaker stop waiting for motivation?',
          a: 'Because action often comes first, and motivation appears after starting.',
        },
      ],
    },
    speakingDiscussion: [
      'What is the difference between being busy and being productive?',
      'Is it better to do one task at a time or multitask?',
      'What is one habit that could make someone more productive?',
    ],
    followUpPrompts: [
      'What usually helps you focus?',
      'What would be a smaller first step?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Match Procrastination Traps with Productivity Shifts',
      instructions:
        'Match each trap on the left with the healthier mindset on the right.',
      pairs: [
        {
          id: 'pr1',
          left: "1. 'I must finish the whole project today'",
          right: "'I will work on this for just 10 minutes'",
        },
        {
          id: 'pr2',
          left: "2. 'I'll start when I feel motivated'",
          right: "'Action comes first; motivation follows'",
        },
        {
          id: 'pr3',
          left: "3. 'Everything has to be perfect'",
          right: "'Focus on steady, realistic progress'",
        },
      ],
    },
    finalTask: {
      title: 'Anti-Procrastination Action Plan',
      instruction:
        'Create a realistic productivity plan for a task people often delay.',
      fields: [
        {
          key: 'task',
          label: 'Task often delayed',
          placeholder: 'e.g., studying for an English exam',
        },
        {
          key: 'step',
          label: '10-minute small first step',
          placeholder:
            'e.g., review 5 vocabulary words with my phone on silent',
        },
      ],
      template: (v) =>
        `When someone procrastinates on ${
          v.task || 'studying for an exam'
        }, the best strategy is to start with one small step: ${
          v.step || 'study for just ten minutes'
        }. Once you begin, momentum builds and motivation follows.`,
    },
  },
  {
    id: 35,
    levelNumber: 5,
    level: 'B2',
    title: 'Decision Making',
    skillFocus: 'Speaking + Listening',
    iconName: 'Scale',
    goal: 'Evaluate options, risks, and consequences, and explain how to avoid overthinking decisions.',
    rememberTip:
      'Ask three clarifying questions: What are my options? What are the risks? Which choice matches my values?',
    warmUp: [
      'Are you usually quick or slow when you need to make a decision?',
      'What was a difficult decision you had to make recently?',
      'Do you prefer making decisions alone or asking for advice?',
    ],
    preListening: [
      "Why can searching for the 'perfect' decision lead to overthinking and low confidence?",
    ],
    vocabulary: [
      {
        word: 'consequence',
        meaning: 'A result or effect of an action or decision.',
        emoji: '🎯',
      },
      {
        word: 'risk',
        meaning:
          'The possibility that something unexpected or negative may happen.',
        emoji: '⚠️',
      },
      {
        word: 'regret',
        meaning: 'A sad feeling about something you did or did not do.',
        emoji: '😔',
      },
      {
        word: 'overthink',
        meaning: 'To think too much about something until you feel anxious.',
        emoji: '🌀',
      },
      {
        word: 'values',
        meaning: 'Core principles that matter most to you in life.',
        emoji: '🧭',
      },
    ],
    expressions: [
      'I used to overthink even small decisions.',
      'I ask myself three questions: What are my options? What are the risks? Which choice matches my values?',
      'I ask for advice when I need a different perspective.',
      'Not every decision will be perfect; we make the best choice with the information we have.',
    ],
    miniPractice: [
      {
        prompt: 'A ______ is a possible result or effect of a choice.',
        answer: 'consequence',
        hint: 'outcome',
      },
      {
        prompt: 'Spending too much time worrying about every choice is ______.',
        answer: 'overthinking',
        hint: 'thinking too much',
      },
      {
        prompt: 'Before deciding, it helps to evaluate possible ______.',
        answer: 'risks',
        hint: 'dangers',
      },
      {
        prompt: 'Good choices usually align with your personal ______.',
        answer: 'values',
        hint: 'principles',
      },
    ],
    audio: {
      title: 'B2 Audio 05 – Decision Making',
      description:
        'How to organize your thoughts and make confident choices without overthinking.',
      script: [
        'I used to think that making a good decision meant choosing the perfect option, so I often overthought even small decisions. Now, when I need to make an important decision, I ask myself three questions: What are my options? What are the possible risks? And which choice is closer to my values?',
        "I also ask for advice when I need a different perspective. One thing I have learned is that not every decision will be perfect, and even when it doesn't work out as planned, it teaches us something useful.",
      ],
      questions: [
        {
          q: '1. What problem did the speaker have with decisions?',
          options: [
            'They decided too quickly',
            'They overthought even small decisions',
            'They never asked for advice',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What helped the speaker make better decisions?',
          options: [
            'Thinking about values, risks, and realistic consequences',
            'Letting others decide everything',
            'Choosing the easiest option',
          ],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'What three questions does the speaker ask before deciding?',
          a: 'What are my options? What are the possible risks? Which choice is closer to my values?',
        },
      ],
    },
    speakingDiscussion: [
      'Is it better to take calculated risks or choose the safest option?',
      'How important is advice from friends or family?',
      "What is one decision that can change someone's life?",
    ],
    followUpPrompts: [
      'What would be the biggest risk?',
      'Would you ask anyone for advice?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Decision-Making Framework Match',
      instructions:
        'Match each question on the left with what it helps you evaluate.',
      pairs: [
        {
          id: 'dm1',
          left: "1. 'What are my options?'",
          right: 'Prevents feeling trapped in only one choice',
        },
        {
          id: 'dm2',
          left: "2. 'What are the realistic risks?'",
          right: 'Prepares you for possible consequences',
        },
        {
          id: 'dm3',
          left: "3. 'Which choice fits my values?'",
          right: 'Ensures long-term satisfaction without regret',
        },
      ],
    },
    finalTask: {
      title: 'Decision Scenario Analysis',
      instruction:
        'Imagine choosing between two job offers (higher pay vs. better future growth) and explain your decision.',
      fields: [
        {
          key: 'choice',
          label: 'My decision',
          placeholder: 'e.g., choose the role with better long-term growth',
        },
        {
          key: 'risk',
          label: 'Risk & how I handle it',
          placeholder: 'e.g., lower starting salary, so I budget carefully',
        },
      ],
      template: (v) =>
        `If I had to choose between higher immediate pay and better future growth, I would ${
          v.choice ||
          'choose the opportunity with better growth because it matches my long-term values'
        }. The main risk is ${
          v.risk || 'earning less at first'
        }, which I can manage with careful planning.`,
    },
  },
  {
    id: 36,
    levelNumber: 6,
    level: 'B2',
    title: 'The Future of Work',
    skillFocus: 'Speaking + Listening',
    iconName: 'Briefcase',
    goal: 'Discuss remote work, automation, job security, and the human skills needed in the future workplace.',
    rememberTip:
      "Compare work models clearly: 'While remote work offers flexibility, it can also make some workers feel isolated.'",
    warmUp: [
      'Do you prefer working or studying from home or in person? Why?',
      'What jobs do you think will change a lot in the future?',
      'What skills do you think will be most important in the future?',
    ],
    preListening: [
      'What are the main advantages and challenges of remote work?',
    ],
    vocabulary: [
      {
        word: 'remote work',
        meaning: 'Working from home or outside a traditional office.',
        emoji: '💻',
      },
      {
        word: 'flexibility',
        meaning: 'The ability to adapt schedules and work styles easily.',
        emoji: '🤸',
      },
      {
        word: 'automation',
        meaning: 'Using machines or software to perform repetitive tasks.',
        emoji: '⚙️',
      },
      {
        word: 'work-life balance',
        meaning: 'Healthy separation between job duties and personal life.',
        emoji: '⚖️',
      },
      {
        word: 'adapt',
        meaning: 'To adjust successfully to new conditions and tools.',
        emoji: '🦎',
      },
    ],
    expressions: [
      'Remote work has become more common, giving employees more flexibility.',
      'Some workers feel isolated or find it hard to separate work from personal time.',
      'Automation can complete repetitive tasks faster, creating concerns about job security.',
      'Skills like communication, problem-solving, creativity, and adaptability will be essential.',
    ],
    miniPractice: [
      {
        prompt: 'Working from home gives employees greater ______.',
        answer: 'flexibility',
        hint: 'schedule freedom',
      },
      {
        prompt: '______ allows technology to complete repetitive tasks faster.',
        answer: 'Automation',
        hint: 'automated systems',
      },
      {
        prompt: 'Remote workers must protect their ______-life balance.',
        answer: 'work',
        hint: 'job vs personal time',
      },
      {
        prompt: 'In a changing economy, workers need the ability to ______.',
        answer: 'adapt',
        hint: 'adjust',
      },
    ],
    audio: {
      title: 'B2 Audio 06 – The Future of Work',
      description:
        'How remote work and automation are transforming careers and required skills.',
      script: [
        'The way people work is changing quickly. Remote work gives employees more flexibility and helps them avoid long commutes, though some workers feel isolated or struggle to separate work time from personal time.',
        'Meanwhile, automation and AI can complete repetitive tasks faster, which creates concerns about job security. Because of this, workers will need to keep learning. Skills like communication, problem-solving, creativity, and the ability to adapt will be very important.',
      ],
      questions: [
        {
          q: '1. What does the speaker say about remote work?',
          options: [
            'It will disappear soon',
            'It gives people more flexibility',
            'It is only for big companies',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What skill does the speaker say will be important?',
          options: [
            'Memorizing information',
            'Adapting to change',
            'Avoiding technology',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What problem can remote work create?',
          a: 'Workers may feel isolated or struggle to separate work time from personal time.',
        },
      ],
    },
    speakingDiscussion: [
      'Would you prefer a fully remote job, an office job, or a hybrid job?',
      'Do you think automation is a threat or an opportunity?',
      'What jobs are difficult to replace with technology?',
    ],
    followUpPrompts: [
      'How would that affect workers?',
      'What skills should schools teach?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Future of Work: Pros, Cons & Human Skills',
      instructions:
        'Match each trend on the left with its impact on the right.',
      pairs: [
        {
          id: 'fw1',
          left: '1. Avoiding long commutes',
          right: 'Saves time and increases flexibility',
        },
        {
          id: 'fw2',
          left: '2. Working from home all week',
          right: 'Risk of feeling isolated from colleagues',
        },
        {
          id: 'fw3',
          left: '3. Automation of repetitive tasks',
          right: 'Increases demand for human creativity & empathy',
        },
      ],
    },
    finalTask: {
      title: 'Future Job Profile',
      instruction:
        'Describe a modern or future job, the skills required, and how technology helps.',
      fields: [
        {
          key: 'role',
          label: 'Job title',
          placeholder: 'e.g., Remote AI Learning Coach',
        },
        {
          key: 'skills',
          label: 'Key human skills',
          placeholder: 'e.g., empathy, communication, and adaptability',
        },
      ],
      template: (v) =>
        `In the future, a role like ${
          v.role || 'an AI Learning Coach'
        } will rely on technology for routine tasks, while human skills such as ${
          v.skills || 'empathy, creativity, and adaptability'
        } will remain irreplaceable.`,
    },
  },
  {
    id: 37,
    levelNumber: 7,
    level: 'B2',
    title: 'Job Interviews and Personal Branding',
    skillFocus: 'Speaking + Listening',
    iconName: 'Users',
    goal: 'Talk about job interviews, authentic personal branding, strengths, weaknesses, and real examples.',
    rememberTip:
      'Use the STAR method (Situation, Task, Action, Result) to back up your strengths with real evidence.',
    warmUp: [
      'Have you ever had a job interview or an interview for a course?',
      'What makes a job interview stressful?',
      'How can people make a good first impression?',
    ],
    preListening: [
      'Why is sounding natural with real examples better than memorizing scripted answers?',
    ],
    vocabulary: [
      {
        word: 'candidate',
        meaning: 'A person who applies for a job or position.',
        emoji: '🧑‍💼',
      },
      {
        word: 'strength',
        meaning: 'A positive skill, quality, or ability.',
        emoji: '💪',
      },
      {
        word: 'weakness',
        meaning: 'An area a person is actively working to improve.',
        emoji: '🌱',
      },
      {
        word: 'personal branding',
        meaning: 'Communicating your skills, values, and reputation honestly.',
        emoji: '🪪',
      },
      {
        word: 'first impression',
        meaning: 'The initial opinion someone forms about you.',
        emoji: '✨',
      },
    ],
    expressions: [
      'Many candidates prepare perfect sentences, but sound nervous or unnatural.',
      'Personal branding is about showing your skills, values, and professional image honestly.',
      'If you say you are organized, it is useful to give a real example.',
      'A good answer about weaknesses shows self-awareness and a desire to improve.',
    ],
    miniPractice: [
      {
        prompt: 'A person applying for a job is a ______.',
        answer: 'candidate',
        hint: 'applicant',
      },
      {
        prompt: 'Communicating your real skills and values is personal ______.',
        answer: 'branding',
        hint: 'professional image',
      },
      {
        prompt: 'Back up every strength with a real ______.',
        answer: 'example',
        hint: 'evidence',
      },
      {
        prompt: 'Talking about a ______ should show how you are improving.',
        answer: 'weakness',
        hint: 'area to grow',
      },
    ],
    audio: {
      title: 'B2 Audio 07 – Job Interviews and Personal Branding',
      description:
        'How to prepare authentically for interviews using real examples instead of memorized scripts.',
      script: [
        'Preparing for a job interview is not only about memorizing answers. Many candidates try to prepare perfect sentences, but during the interview they may sound unnatural.',
        'Personal branding is not about pretending to be someone different; it is about showing your skills, values, and professional image clearly and honestly. If you say you are organized, give a real example of a project you planned or a problem you solved.',
        'A strong candidate is prepared, honest, and able to explain their value with real examples.',
      ],
      questions: [
        {
          q: '1. What mistake do many candidates make?',
          options: [
            'They prepare perfect answers but forget to sound natural',
            'They refuse to talk about experience',
            'They avoid researching',
          ],
          correctIndex: 0,
        },
        {
          q: '2. What does the speaker suggest candidates do?',
          options: [
            'Memorize word by word',
            'Be honest and give real examples',
            'Avoid talking about weaknesses',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What three things do interviewers want to understand?',
          a: 'What you can do, how you think, and whether you would be a good fit for the team.',
        },
      ],
    },
    speakingDiscussion: [
      'What makes a candidate stand out in a job interview?',
      'How can someone talk about their weaknesses in a positive way?',
      "What is the best way to answer: 'Tell me about yourself'?",
    ],
    followUpPrompts: [
      'Can you give a real example?',
      'How would you end confidently?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Interview Strategy Match',
      instructions:
        'Match each interview question type on the left with the winning strategy on the right.',
      pairs: [
        {
          id: 'ivw1',
          left: "1. 'What are your strengths?'",
          right: 'Name a strength + prove it with a real example',
        },
        {
          id: 'ivw2',
          left: "2. 'What is your weakness?'",
          right: 'Show self-awareness + explain how you are improving',
        },
        {
          id: 'ivw3',
          left: "3. 'Tell me about yourself'",
          right: 'Summarize background, core values, and future goal',
        },
      ],
    },
    finalTask: {
      title: 'Interview Practice: Strengths & Value',
      instruction:
        "Answer 'What are your main strengths?' as if you were in a real job interview.",
      fields: [
        {
          key: 'strength',
          label: 'My main strength',
          placeholder: 'e.g., clear communication and problem-solving',
        },
        {
          key: 'example',
          label: 'Real example',
          placeholder: 'e.g., organized a team project under a tight deadline',
        },
      ],
      template: (v) =>
        `One of my main strengths is ${
          v.strength || 'organization and clear communication'
        }. For example, I recently ${
          v.example ||
          'coordinated a complex project and helped my team meet our deadline'
        }. I enjoy solving problems and contributing to a positive team.`,
    },
  },
  {
    id: 38,
    levelNumber: 8,
    level: 'B2',
    title: 'Learning Skills for the Future',
    skillFocus: 'Speaking + Listening',
    iconName: 'Lightbulb',
    goal: 'Discuss lifelong learning, critical thinking, curiosity, and how feedback accelerates growth.',
    rememberTip:
      "A good learner doesn't know everything—they stay curious, ask questions, and learn from feedback.",
    warmUp: [
      'What is one skill you would like to learn in the future?',
      'Do you prefer learning alone, with a teacher, or in a group?',
      'Why do people need to keep learning throughout life?',
    ],
    preListening: [
      'Why is critical thinking so important when reading information online?',
    ],
    vocabulary: [
      {
        word: 'lifelong learning',
        meaning:
          'Continuing to learn and develop skills throughout your entire life.',
        emoji: '📚',
      },
      {
        word: 'critical thinking',
        meaning:
          'Analyzing information and questioning sources before accepting them.',
        emoji: '🔍',
      },
      {
        word: 'adaptability',
        meaning: 'Adjusting smoothly to new tools and situations.',
        emoji: '🔄',
      },
      {
        word: 'curiosity',
        meaning: 'A strong desire to ask questions and discover new things.',
        emoji: '💡',
      },
      {
        word: 'growth mindset',
        meaning: 'Believing abilities can grow through effort and feedback.',
        emoji: '🌱',
      },
    ],
    expressions: [
      'Technology, work, and society are changing quickly, so learning has become a lifelong process.',
      'People will need human skills such as communication, problem-solving, creativity, and adaptability.',
      'Critical thinking helps people compare sources and think carefully.',
      'Feedback helps learners notice what they can improve.',
    ],
    miniPractice: [
      {
        prompt: 'Education today has become a ______ learning process.',
        answer: 'lifelong',
        hint: 'throughout life',
      },
      {
        prompt:
          '______ thinking helps us evaluate online information carefully.',
        answer: 'Critical',
        hint: 'analytical',
      },
      {
        prompt: '______ helps learners see blind spots and improve.',
        answer: 'Feedback',
        hint: 'constructive comments',
      },
      {
        prompt: 'Staying ______ and asking questions makes learning faster.',
        answer: 'curious',
        hint: 'eager to learn',
      },
    ],
    audio: {
      title: 'B2 Audio 08 – Learning Skills for the Future',
      description:
        'Why lifelong learning, critical thinking, and openness to feedback protect your future.',
      script: [
        'In the past, many people believed education happened mainly at school or university. Today, technology and work are changing so quickly that learning has become a lifelong process.',
        'For the future, people will need human skills like communication, problem-solving, creativity, adaptability, and critical thinking. Feedback is also essential because it helps people notice what they can improve.',
        'A good learner stays curious, asks questions, practices regularly, and learns from mistakes.',
      ],
      questions: [
        {
          q: '1. What does the speaker say about learning?',
          options: [
            'It stops after university',
            'It is becoming a lifelong process',
            'It is only for young people',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What does the speaker say about feedback?',
          options: [
            'It should be ignored',
            'It can help people improve',
            'It is only for teachers',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What habits define a good learner?',
          a: 'Staying curious, asking questions, practicing regularly, and learning from mistakes.',
        },
      ],
    },
    speakingDiscussion: [
      'Is it more important to learn facts or learn how to think?',
      'How do you usually react to feedback?',
      'How can technology help people learn new skills?',
    ],
    followUpPrompts: [
      'Why is that skill important?',
      'How could someone practice that weekly?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Future Learner Skills Match',
      instructions:
        'Match each skill on the left with its purpose on the right.',
      pairs: [
        {
          id: 'ls1',
          left: '1. Critical thinking',
          right: 'Evaluating sources before trusting online info',
        },
        {
          id: 'ls2',
          left: '2. Curiosity',
          right: 'Asking questions and exploring new ideas',
        },
        {
          id: 'ls3',
          left: '3. Openness to feedback',
          right: 'Identifying areas to improve faster',
        },
      ],
    },
    finalTask: {
      title: 'My Future Skills Plan',
      instruction:
        'Present one skill you want to develop and how you will practice it.',
      fields: [
        {
          key: 'skill',
          label: 'Skill to develop',
          placeholder: 'e.g., public speaking in English',
        },
        {
          key: 'method',
          label: 'How I will practice',
          placeholder: 'e.g., weekly conversation classes and recording audio',
        },
      ],
      template: (v) =>
        `One key skill I want to develop for the future is ${
          v.skill || 'confident communication in English'
        }. I plan to practice it through ${
          v.method || 'regular conversation practice and feedback'
        }. In a fast-changing world, lifelong learning is essential.`,
    },
  },
  {
    id: 39,
    levelNumber: 9,
    level: 'B2',
    title: 'Dealing with Feedback',
    skillFocus: 'Speaking + Listening',
    iconName: 'MessageSquare',
    goal: 'Distinguish constructive feedback from negative criticism and respond calmly without becoming defensive.',
    rememberTip:
      "Pause before reacting and ask: 'Is there something useful here? Could you give me an example?'",
    warmUp: [
      'Do you usually like receiving feedback? Why or why not?',
      'What is the difference between feedback and criticism?',
      'How do people sometimes react when they receive negative feedback?',
    ],
    preListening: [
      "Why is specific feedback ('Your introduction was too long') much more helpful than vague criticism?",
    ],
    vocabulary: [
      {
        word: 'criticism',
        meaning: 'Comments pointing out flaws or problems.',
        emoji: '⚠️',
      },
      {
        word: 'defensive',
        meaning: 'Reacting as if you are being attacked instead of listening.',
        emoji: '🛡️',
      },
      {
        word: 'constructive',
        meaning:
          'Specific, respectful, and focused on helping someone improve.',
        emoji: '🏗️',
      },
      {
        word: 'performance',
        meaning: 'How well someone executes a task or role.',
        emoji: '📊',
      },
    ],
    expressions: [
      'In the past, I was listening to defend myself, not to improve.',
      'Over time, I learned to pause before reacting.',
      'Specific feedback is usually more helpful than general comments.',
      "If feedback is not clear, we can ask: 'Could you give me an example?'",
      "Thanks for pointing that out—I'll try to improve that.",
    ],
    miniPractice: [
      {
        prompt: 'Reacting as if you are being attacked is feeling ______.',
        answer: 'defensive',
        hint: 'self-protective',
      },
      {
        prompt: 'Useful, respectful advice is called ______ feedback.',
        answer: 'constructive',
        hint: 'helpful',
      },
      {
        prompt: 'It is helpful to ______ before reacting to criticism.',
        answer: 'pause',
        hint: 'wait a moment',
      },
      {
        prompt: 'Specific feedback helps us improve our ______.',
        answer: 'performance',
        hint: 'work results',
      },
    ],
    audio: {
      title: 'B2 Audio 09 – Dealing with Feedback',
      description:
        'How pausing and asking clarifying questions turns feedback into personal growth.',
      script: [
        'Receiving feedback can be difficult. In the past, I often became defensive when someone gave me feedback—I was listening to defend myself, not to improve.',
        'Over time, I learned to pause before reacting and ask: Is there something useful here? Specific feedback is much more helpful than general comments.',
        "We can also ask: 'Could you give me an example?' When feedback is constructive, it helps us grow and improve our performance.",
      ],
      questions: [
        {
          q: '1. How did the speaker usually react to feedback in the past?',
          options: [
            'Calmly every time',
            'Became defensive and uncomfortable',
            'Ignored it',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What helped the speaker deal with feedback better?',
          options: [
            'Asking questions and focusing on improvement',
            'Avoiding people',
            'Explaining why every comment was wrong',
          ],
          correctIndex: 0,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why is specific feedback more useful?',
          a: 'Because it gives clear information about what needs to change or improve.',
        },
      ],
    },
    speakingDiscussion: [
      'How can people give honest feedback without being rude?',
      'Do you prefer direct feedback or gentle feedback?',
      'How can someone turn negative feedback into something useful?',
    ],
    followUpPrompts: [
      'What would be a mature response?',
      'How could that be said more constructively?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Defensive Reaction vs. Constructive Response',
      instructions:
        'Match each situation on the left with the mature B2 response on the right.',
      pairs: [
        {
          id: 'fb1',
          left: '1. Feedback feels vague',
          right: "'Could you give me a specific example?'",
        },
        {
          id: 'fb2',
          left: '2. You feel embarrassed at first',
          right: 'Pause, breathe, and separate self-worth from work',
        },
        {
          id: 'fb3',
          left: '3. Teacher suggests longer answers',
          right: "'Thanks for pointing that out—I'll add more examples.'",
        },
      ],
    },
    finalTask: {
      title: 'Feedback Response Role-Play',
      instruction:
        'Respond constructively to a teacher or manager giving you feedback.',
      fields: [
        {
          key: 'feedback',
          label: 'Feedback received',
          placeholder: 'e.g., my answers are clear, but need more examples',
        },
        {
          key: 'response',
          label: 'My positive response',
          placeholder:
            'e.g., Thank you! Could you show me an example? I will practice expanding my answers.',
        },
      ],
      template: (v) =>
        `When someone tells me that ${
          v.feedback || 'I need to give longer answers'
        }, instead of feeling defensive, I respond: "${
          v.response ||
          'Thanks for pointing that out! I will practice adding reasons and examples.'
        }"`,
    },
  },
  {
    id: 40,
    levelNumber: 10,
    level: 'B2',
    title: 'Career Changes',
    skillFocus: 'Speaking + Listening',
    iconName: 'Compass',
    goal: 'Discuss career transitions, stability vs. purpose, transferable skills, and overcoming the fear of starting over.',
    rememberTip:
      'Key concept: Starting over does not mean starting from zero—you carry transferable skills with you.',
    warmUp: [
      'Do you think it is common for people to change careers today?',
      'Why do some people want to change their career?',
      'Would you prefer a stable job or a job that gives you more purpose?',
    ],
    preListening: [
      'What transferable skills can help someone transition into a brand-new field?',
    ],
    vocabulary: [
      {
        word: 'career change',
        meaning: 'Moving from one profession or industry to another.',
        emoji: '🔄',
      },
      {
        word: 'stability',
        meaning: 'Safety, security, and predictability in a job.',
        emoji: '🏛️',
      },
      {
        word: 'purpose',
        meaning: 'A deep sense of meaning behind your work.',
        emoji: '🌟',
      },
      {
        word: 'transferable skills',
        meaning:
          'Skills like communication and problem-solving useful in any job.',
        emoji: '🧰',
      },
      {
        word: 'comfort zone',
        meaning: 'A familiar situation where you feel safe but stop growing.',
        emoji: '🛋️',
      },
    ],
    expressions: [
      'I felt that my work no longer matched my goals or the life I wanted to build.',
      'Instead of quitting immediately, I decided to make a plan.',
      'Skills like communication, organization, and problem-solving are transferable.',
      'Starting over does not mean losing everything; it means using what you know in a new direction.',
    ],
    miniPractice: [
      {
        prompt: 'Moving from one profession to another is a ______ change.',
        answer: 'career',
        hint: 'profession',
      },
      {
        prompt:
          'Skills useful across many different industries are ______ skills.',
        answer: 'transferable',
        hint: 'portable',
      },
      {
        prompt: 'A safe, predictable job provides financial ______.',
        answer: 'stability',
        hint: 'security',
      },
      {
        prompt: 'A job aligned with your values gives you a sense of ______.',
        answer: 'purpose',
        hint: 'meaning',
      },
    ],
    audio: {
      title: 'B2 Audio 10 – Career Changes',
      description:
        'How planning and transferable skills reduce the fear of starting a new career.',
      script: [
        'A few years ago, I started thinking seriously about changing careers. My job looked stable, but it no longer matched my goals. Instead of quitting immediately, I made a plan, researched the new area, and looked at the skills I already had.',
        'Skills like communication, organization, and problem-solving are useful in many different careers. I learned that starting over does not mean losing everything—sometimes it means using what you already know in a new direction.',
      ],
      questions: [
        {
          q: '1. Why did the speaker think about changing careers?',
          options: [
            'They wanted to stop working',
            'Their job no longer matched their goals',
            'They copied a friend',
          ],
          correctIndex: 1,
        },
        {
          q: '2. What helped the speaker feel more prepared?',
          options: [
            'Ignoring risks',
            'Identifying transferable skills and making a plan',
            'Quitting immediately',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: "Why isn't starting over the same as starting from zero?",
          a: 'Because you bring transferable skills like communication and problem-solving with you.',
        },
      ],
    },
    speakingDiscussion: [
      'Why do people sometimes stay in jobs they do not like?',
      'What is more important in a career: money, stability, growth, or purpose?',
      'What skills can be useful in many different careers?',
    ],
    followUpPrompts: [
      'What would be the biggest risk?',
      'What first step would help someone prepare?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Career Transition Planning Match',
      instructions:
        'Match each career change step on the left with its purpose on the right.',
      pairs: [
        {
          id: 'cc1',
          left: '1. Identifying transferable skills',
          right: 'Proves you are not starting from zero',
        },
        {
          id: 'cc2',
          left: '2. Researching & talking to professionals',
          right: 'Reduces uncertainty before quitting',
        },
        {
          id: 'cc3',
          left: '3. Breaking transition into small steps',
          right: 'Makes a big change less frightening',
        },
      ],
    },
    finalTask: {
      title: 'Career Change Plan',
      instruction:
        'Present a realistic career change plan highlighting transferable skills.',
      fields: [
        {
          key: 'newPath',
          label: 'New career direction',
          placeholder: 'e.g., UX Design or International Project Management',
        },
        {
          key: 'skills',
          label: 'Two transferable skills',
          placeholder: 'e.g., communication and problem-solving',
        },
        {
          key: 'step',
          label: 'First step to take',
          placeholder: 'e.g., take an introductory course and network',
        },
      ],
      template: (v) =>
        `If someone wants to transition into ${
          v.newPath || 'a new career'
        }, they are not starting from zero because they already have transferable skills like ${
          v.skills || 'communication and organization'
        }. A smart first step is to ${
          v.step || 'research the field and build a step-by-step plan'
        }.`,
    },
  },

  // ======================== LEVEL C1 (LESSONS 41–50) ========================
  {
    id: 41,
    levelNumber: 1,
    level: 'C1',
    title: 'Artificial Intelligence and Human Judgment',
    skillFocus: 'Speaking + Listening',
    iconName: 'Brain',
    goal: 'Discuss the role of artificial intelligence in decision-making, creativity, critical thinking, ethical bias, and human accountability.',
    rememberTip:
      "Support your opinions with reasons, examples, and balanced arguments using discourse markers like 'On the one hand...' and 'That being said...'",
    warmUp: [
      'In what areas of life do people already rely on artificial intelligence?',
      'Do you think AI makes people more independent or more dependent?',
      'What decisions should always require human judgment?',
      'Can AI be creative, or can it only imitate human creativity?',
    ],
    preListening: [
      'Why might people trust AI-generated answers too quickly?',
      'What are the risks of using AI to make important decisions?',
      'Where should we draw the line between AI assistance and human responsibility?',
    ],
    vocabulary: [
      {
        word: 'human judgment',
        meaning:
          'The ability to make decisions based on experience, values, context, and critical thinking.',
        emoji: '⚖️',
      },
      {
        word: 'overreliance',
        meaning: 'Depending too much on something or someone.',
        emoji: '🔗',
      },
      {
        word: 'ethical concern',
        meaning: 'A worry related to what is morally right or wrong.',
        emoji: '🧭',
      },
      {
        word: 'bias',
        meaning:
          'An unfair preference or tendency that can influence decisions.',
        emoji: '📐',
      },
      {
        word: 'accountability',
        meaning:
          'Responsibility for decisions, actions, and their consequences.',
        emoji: '🛡️',
      },
      {
        word: 'autonomy',
        meaning: 'The ability to make independent decisions.',
        emoji: '🦅',
      },
      {
        word: 'critical thinking',
        meaning:
          'The ability to analyze information carefully before accepting or acting on it.',
        emoji: '🔍',
      },
      {
        word: 'trade-off',
        meaning:
          'A situation where gaining one benefit means accepting a disadvantage.',
        emoji: '🔄',
      },
    ],
    expressions: [
      'One ethical concern is...',
      'The main trade-off is...',
      'AI should support human judgment by...',
      'There is a risk of overreliance when...',
      'Humans should remain accountable because...',
    ],
    miniPractice: [
      {
        prompt:
          'Depending too much on AI without questioning it is called ______.',
        answer: 'overreliance',
        hint: 'excessive dependence',
      },
      {
        prompt: 'AI systems trained on flawed data can reflect hidden ______.',
        answer: 'bias',
        hint: 'unfair tendency',
      },
      {
        prompt: 'Gaining speed while losing autonomy is a classic ______.',
        answer: 'trade-off',
        hint: 'compromise',
      },
      {
        prompt:
          'Human beings must retain final ______ for high-stakes outcomes.',
        answer: 'accountability',
        hint: 'responsibility',
      },
      {
        prompt:
          'Treating AI as an authority weakens independent ______ thinking.',
        answer: 'critical',
        hint: 'analytical',
      },
    ],
    audio: {
      title: 'C1 Audio 01 – Artificial Intelligence and Human Judgment',
      description:
        'A speaker discusses the benefits and risks of using AI in decisions that require context, ethics, and human responsibility.',
      script: [
        'Artificial intelligence is increasingly present in the way we work, study, communicate, and make decisions. In many situations, AI can be extremely useful. It can process large amounts of information, identify patterns, and offer suggestions much faster than humans.',
        'However, the real issue is not whether AI is useful. The question is how much judgment we are willing to delegate to it. One concern is overreliance. When an AI tool gives a confident answer, people may accept it without questioning the source, the context, or the limitations behind that answer.',
        'Another concern is bias. AI systems are trained on data, and that data may contain human assumptions, social inequalities, or incomplete information. As a result, an AI recommendation can look neutral while still reflecting unfair patterns. This becomes especially serious in areas such as hiring, healthcare, education, and justice.',
        'In my view, AI should support human judgment, not replace it. Humans should remain accountable for the way AI is used, especially when the consequences are significant.',
      ],
      questions: [
        {
          q: "1. What is the speaker's main concern about AI?",
          options: [
            'AI is never useful for complex tasks',
            'People may accept AI suggestions without enough critical thinking',
            'AI will immediately replace all human decision-making',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker mention bias?',
          options: [
            'To show that AI systems can reflect problems in the data they are trained on',
            'To argue that humans are always more objective than machines',
            'To suggest that bias only exists in human decisions',
          ],
          correctIndex: 0,
        },
        {
          q: '3. What does the speaker suggest about responsibility?',
          options: [
            'AI systems should be responsible for all final decisions',
            'Human beings should remain accountable for how AI is used',
            'Responsibility becomes irrelevant when technology is advanced',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why does the speaker think AI can be helpful but also risky?',
          a: 'Because AI can process information quickly and identify patterns, but people may depend on it too much or accept its suggestions without critical thinking.',
        },
        {
          q: 'How can bias affect AI-generated suggestions?',
          a: 'AI systems are trained on data that may contain human assumptions, inequalities, or incomplete information, so suggestions may look neutral while reflecting unfair patterns.',
        },
        {
          q: 'Why does the speaker believe humans should remain accountable?',
          a: 'Because AI-assisted decisions can have serious consequences in areas like hiring, healthcare, education, and justice.',
        },
      ],
    },
    speakingDiscussion: [
      'To what extent should people rely on AI when making important decisions?',
      'Should AI be used in areas such as hiring, healthcare, education, or justice? Why or why not?',
      'What is the difference between using AI as a tool and depending on it too much?',
      'Can AI improve human creativity, or does it risk making creative work less original?',
      'Who should be responsible when an AI-assisted decision causes harm?',
      'What human skills may become more valuable as AI becomes more powerful?',
    ],
    followUpPrompts: [
      'What makes you say that?',
      'Can you think of a real-world example?',
      'Where would you draw the line?',
      'What would be a reasonable compromise?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'AI Ethics & Judgment: Match the Concept with Its Risk',
      instructions:
        'Match each C1 AI concept on the left with its real-world implication on the right.',
      pairs: [
        {
          id: 'c1ai1',
          left: '1. Overreliance',
          right: 'Treating AI as an authority instead of questioning sources',
        },
        {
          id: 'c1ai2',
          left: '2. Algorithmic Bias',
          right:
            'Recommendations appearing neutral while reflecting flawed training data',
        },
        {
          id: 'c1ai3',
          left: '3. Human Accountability',
          right:
            'Ensuring humans answer for high-stakes outcomes in health or justice',
        },
        {
          id: 'c1ai4',
          left: '4. Decision Trade-off',
          right: 'Balancing rapid efficiency against careful ethical oversight',
        },
      ],
    },
    finalTask: {
      title: 'Ethical Decision Debate',
      instruction:
        'Choose a context (hiring screening, hospital triage, or grading essays) and argue whether AI should be used, including benefits, ethical concerns, accountability, and a safeguard rule.',
      fields: [
        {
          key: 'context',
          label: 'Situation & Position',
          placeholder:
            'e.g., Using AI to screen job candidates should be limited',
        },
        {
          key: 'benefit',
          label: 'One possible benefit',
          placeholder: 'e.g., it processes large numbers of resumes quickly',
        },
        {
          key: 'concern',
          label: 'Ethical concern & accountability',
          placeholder:
            'e.g., hidden bias in historical data; HR managers must remain accountable',
        },
        {
          key: 'rule',
          label: 'Rule or safeguard limit',
          placeholder:
            'e.g., require human review before rejecting any applicant',
        },
      ],
      template: (v) =>
        `Regarding ${
          v.context || 'using AI to screen job candidates'
        }, on the one hand, ${
          v.benefit || 'it can process applications efficiently'
        }. That being said, one major ethical concern is ${
          v.concern ||
          'hidden bias in training data, so humans must remain accountable'
        }. A reasonable safeguard would be to ${
          v.rule ||
          'require transparent human oversight before any final decision is made'
        }.`,
    },
  },
  {
    id: 42,
    levelNumber: 2,
    level: 'C1',
    title: 'Digital Well-being and Attention Economy',
    skillFocus: 'Speaking + Listening',
    iconName: 'Smartphone',
    goal: 'Discuss digital well-being, screen habits, the attention economy, algorithms, and the impact of persuasive technology on focus.',
    rememberTip:
      'Analyze both individual habits and systemic business incentives when discussing digital well-being.',
    warmUp: [
      'How often do you feel that your attention is being pulled in different directions?',
      "Do you think people control their digital habits, or do apps control people's attention?",
      'What makes it so difficult to disconnect from digital platforms?',
      "Can technology companies be held responsible for users' screen habits?",
    ],
    preListening: [
      'Why do apps often feel designed to be difficult to stop using?',
      'How can constant notifications affect focus and emotional well-being?',
      'What is the difference between using technology intentionally and using it automatically?',
    ],
    vocabulary: [
      {
        word: 'digital well-being',
        meaning:
          'The ability to use technology in a healthy, balanced, and intentional way.',
        emoji: '🌿',
      },
      {
        word: 'attention economy',
        meaning:
          "A system in which companies compete to capture and keep people's attention.",
        emoji: '🧲',
      },
      {
        word: 'algorithm',
        meaning:
          'A set of rules or calculations used by digital platforms to decide what content users see.',
        emoji: '⚙️',
      },
      {
        word: 'dopamine loop',
        meaning:
          'A repeated cycle of reward and anticipation that encourages people to keep checking an app.',
        emoji: '🔁',
      },
      {
        word: 'mindless scrolling',
        meaning:
          'Using social media or digital platforms without a clear purpose or awareness.',
        emoji: '📲',
      },
      {
        word: 'self-regulation',
        meaning: 'The ability to control your behavior, emotions, and habits.',
        emoji: '🧘',
      },
      {
        word: 'cognitive load',
        meaning: 'The amount of mental effort needed to process information.',
        emoji: '🧠',
      },
      {
        word: 'intentional use',
        meaning:
          'Using technology with a clear purpose rather than automatically or impulsively.',
        emoji: '🎯',
      },
    ],
    expressions: [
      'The attention economy encourages people to...',
      'Algorithms can shape our behavior by...',
      'One consequence of mindless scrolling is...',
      'Digital well-being depends on...',
      'A healthier digital habit would be...',
    ],
    miniPractice: [
      {
        prompt: 'Platforms compete for engagement inside the ______ economy.',
        answer: 'attention',
        hint: 'focus monetization',
      },
      {
        prompt:
          'Checking apps impulsively for small rewards creates a ______ loop.',
        answer: 'dopamine',
        hint: 'brain reward cycle',
      },
      {
        prompt: 'Swiping feeds without purpose is called ______ scrolling.',
        answer: 'mindless',
        hint: 'unaware',
      },
      {
        prompt: 'Constant context-switching increases our ______ load.',
        answer: 'cognitive',
        hint: 'mental effort',
      },
      {
        prompt: 'Asking why we open an app promotes ______ use.',
        answer: 'intentional',
        hint: 'purposeful',
      },
    ],
    audio: {
      title: 'C1 Audio 02 – Digital Well-being and Attention Economy',
      description:
        'A speaker discusses how digital platforms compete for attention and why intentional technology use is essential.',
      script: [
        'Digital well-being is no longer just a personal lifestyle issue. It has become a serious question about how technology is designed, how attention is monetized, and how much control users actually have over their own habits.',
        'Many digital platforms operate within what is often called the attention economy. In this model, attention is valuable because the more time users spend on a platform, the more data, engagement, and advertising revenue the platform can generate.',
        'Algorithms play a central role in this process. They decide what content appears next, which notifications feel urgent, and what keeps users emotionally engaged. Mindless scrolling is one visible consequence, causing people to lose time, focus, and mental energy.',
        'A healthier relationship with technology requires intentional use—asking why we are opening an app and whether it supports or distracts from our real priorities. In my view, digital well-being is both an individual responsibility and a design responsibility.',
      ],
      questions: [
        {
          q: '1. What does the speaker say about the attention economy?',
          options: [
            'It helps people avoid distractions',
            "It is based on capturing and keeping users' attention",
            'It only affects tech workers',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker mention algorithms?',
          options: [
            'To explain how platforms influence what people see and how long they stay online',
            'To argue that algorithms are neutral',
            'To suggest users have complete control',
          ],
          correctIndex: 0,
        },
        {
          q: '3. What does the speaker suggest as a healthier approach?',
          options: [
            'Avoiding all technology permanently',
            'Using digital tools with more awareness and intention',
            'Letting platforms decide how we spend time',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why does the speaker say attention has become valuable?',
          a: 'Because platforms generate more data, engagement, and advertising revenue when users spend more time online.',
        },
        {
          q: 'What problem can mindless scrolling create?',
          a: 'It can make people lose time, focus, and mental energy without realizing it.',
        },
      ],
    },
    speakingDiscussion: [
      'To what extent are individuals responsible for managing their own screen time?',
      'Should technology companies be required to design less addictive platforms?',
      'Is the attention economy mainly a business model or a public health issue?',
      "How do algorithms influence people's opinions, habits, and emotional state?",
      'Where should we draw the line between persuasive design and manipulation?',
    ],
    followUpPrompts: [
      'Who benefits from that system?',
      'What would be the long-term consequence?',
      'What would be a realistic safeguard?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Attention Economy: Mechanism vs. Effect',
      instructions:
        'Match each digital mechanism on the left with its psychological or behavioral effect.',
      pairs: [
        {
          id: 'c1dw1',
          left: '1. Engagement Algorithms',
          right: 'Curate emotionally sticky feeds to extend session time',
        },
        {
          id: 'c1dw2',
          left: '2. Dopamine Loop',
          right: 'Reinforces habitual checking through unpredictable rewards',
        },
        {
          id: 'c1dw3',
          left: '3. Fragmented Attention',
          right: 'Increases cognitive load and weakens deep concentration',
        },
        {
          id: 'c1dw4',
          left: '4. Intentional Use',
          right: 'Aligns app usage with clear personal priorities',
        },
      ],
    },
    finalTask: {
      title: 'Digital Well-being Policy',
      instruction:
        'Create a responsible digital well-being policy for a school, company, or social media platform.',
      fields: [
        {
          key: 'policy',
          label: 'Policy idea & context',
          placeholder:
            'e.g., Right-to-disconnect policy after 7 PM at a company',
        },
        {
          key: 'benefit',
          label: 'Problem solved & benefit',
          placeholder: 'e.g., reduces burnout and protects cognitive recovery',
        },
        {
          key: 'limitation',
          label: 'Potential limitation & metric',
          placeholder:
            'e.g., requires clear emergency protocols; measured via employee stress surveys',
        },
      ],
      template: (v) =>
        `To improve digital well-being, I propose ${
          v.policy || 'a clear after-hours communication boundary'
        }. From a practical perspective, this solves ${
          v.benefit || 'constant availability and fragmented focus'
        }. One potential drawback is ${
          v.limitation ||
          'coordinating across time zones, so success should be measured through employee well-being and productivity'
        }.`,
    },
  },
  {
    id: 43,
    levelNumber: 3,
    level: 'C1',
    title: 'Social Media, Identity and Validation',
    skillFocus: 'Speaking + Listening',
    iconName: 'Heart',
    goal: 'Discuss how social media shapes identity, self-esteem, curated online personas, external validation, and authentic self-expression.',
    rememberTip:
      'Contrast authentic self-expression with curated performance for external approval.',
    warmUp: [
      'How has social media changed the way people present themselves?',
      'Why do people seek validation online? Is it always negative?',
      'Do you think social media helps or hurts self-esteem more?',
      'Can someone be authentic on social media? Why or why not?',
    ],
    preListening: [
      'What makes likes, comments, and followers feel so powerful?',
      "How can constant comparison affect people's mental health?",
      'What strategies can help people stay true to themselves online?',
    ],
    vocabulary: [
      {
        word: 'curated',
        meaning:
          'Carefully selected and arranged to create a certain impression.',
        emoji: '🖼️',
      },
      {
        word: 'self-image',
        meaning: 'The way someone sees and thinks about themselves.',
        emoji: '🪞',
      },
      {
        word: 'validation',
        meaning:
          'Approval or support that makes someone feel accepted or good about themselves.',
        emoji: '❤️',
      },
      {
        word: 'social comparison',
        meaning:
          'Comparing yourself to others in appearance, success, lifestyle, or status.',
        emoji: '⚖️',
      },
      {
        word: 'FOMO (fear of missing out)',
        meaning:
          'Anxiety that others are having rewarding experiences without you.',
        emoji: '😟',
      },
      {
        word: 'online persona',
        meaning: 'The identity someone creates or presents on the internet.',
        emoji: '🎭',
      },
      {
        word: 'boundaries',
        meaning:
          'Limits you set to protect your time, energy, privacy, and well-being.',
        emoji: '🚧',
      },
      {
        word: 'authenticity',
        meaning: 'Being true to your real values, feelings, and identity.',
        emoji: '💎',
      },
    ],
    expressions: [
      'Social media can influence identity by...',
      'A culture of comparison can lead to...',
      'A healthier approach would be to...',
      'Validation becomes unhealthy when...',
      'One problem is that people often...',
    ],
    miniPractice: [
      {
        prompt:
          'An online profile filled only with selected highlights is heavily ______.',
        answer: 'curated',
        hint: 'carefully selected',
      },
      {
        prompt:
          'Anxiety that others are having better experiences is called ______.',
        answer: 'FOMO',
        hint: 'fear of missing out',
      },
      {
        prompt:
          'The public identity someone constructs on apps is an online ______.',
        answer: 'persona',
        hint: 'mask or character',
      },
      {
        prompt: 'Setting healthy ______ protects your time and self-worth.',
        answer: 'boundaries',
        hint: 'limits',
      },
      {
        prompt: 'Choosing values over applause is practicing ______.',
        answer: 'authenticity',
        hint: 'genuineness',
      },
    ],
    audio: {
      title: 'C1 Audio 03 – Social Media, Identity and Validation',
      description:
        'A speaker discusses how social media shapes identity, why people seek validation online, and how to build healthier boundaries.',
      script: [
        'Social media has changed the way people present themselves and the way they understand their own identity. However, it also encourages constant comparison and the desire for validation.',
        'One important point is that social media rarely shows life as it actually is. Most people share selected moments, edited images, and achievements that support a particular image—in other words, online identity is often curated.',
        "Validation is another powerful factor. Human beings naturally want connection and recognition. The problem begins when a person's self-worth becomes too dependent on external approval, amplified by algorithms that trigger comparison or fear of missing out.",
        'In the end, authenticity online is not about sharing everything. It is about making conscious choices that reflect your values rather than performing for approval.',
      ],
      questions: [
        {
          q: "1. What is the speaker's main point about social media?",
          options: [
            'It only creates negative experiences',
            'It can be helpful, but strongly influences identity and self-perception',
            'It cannot affect real self-esteem',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker mention validation?',
          options: [
            'To explain why approval online can become addictive',
            'To argue people should stop caring about others',
            'To suggest validation only happens offline',
          ],
          correctIndex: 0,
        },
        {
          q: '3. What does the speaker suggest as a healthier approach?',
          options: [
            'Spending more time online',
            'Setting boundaries, being intentional, and focusing on real connections',
            'Avoiding social media completely',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why can curated content create unrealistic expectations?',
          a: "Because people compare their everyday reality to others' carefully selected highlights.",
        },
        {
          q: 'How does the speaker define authenticity online?',
          a: 'Making conscious choices that reflect your values rather than performing for approval.',
        },
      ],
    },
    speakingDiscussion: [
      'To what extent does social media influence the way people see themselves?',
      'Is seeking validation online a natural human behavior or a harmful habit?',
      'Can an online persona ever be completely authentic?',
      'Should influencers have a responsibility to be more transparent about their lives?',
      'How can people build boundaries without disconnecting completely?',
    ],
    followUpPrompts: [
      'How might this affect someone long term?',
      'Where would you draw the line?',
      'What would a healthier alternative look like?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Identity & Validation: Distinguish the Dynamics',
      instructions:
        'Match each psychological concept on the left with its description on the right.',
      pairs: [
        {
          id: 'c1iv1',
          left: '1. Curated Online Persona',
          right: 'Selected achievements and edited moments presented publicly',
        },
        {
          id: 'c1iv2',
          left: '2. Contingent Self-Worth',
          right: 'Allowing likes and follower counts to define personal value',
        },
        {
          id: 'c1iv3',
          left: '3. FOMO',
          right: "Anxiety triggered by seeing others' highlight reels",
        },
        {
          id: 'c1iv4',
          left: '4. Intentional Boundaries',
          right: 'Consuming content that aligns with real values',
        },
      ],
    },
    finalTask: {
      title: 'Healthy Social Media Framework',
      instruction:
        'Design a practical framework for using social media intentionally while protecting self-esteem.',
      fields: [
        {
          key: 'boundary',
          label: 'One boundary to set',
          placeholder:
            'e.g., no social media during the first hour of the morning',
        },
        {
          key: 'content',
          label: 'Content to avoid vs. follow',
          placeholder:
            'e.g., mute comparison-heavy feeds and follow educational creators',
        },
        {
          key: 'reminder',
          label: 'Core reminder about identity',
          placeholder: 'e.g., an online persona is never the whole human being',
        },
      ],
      template: (v) =>
        `To build a healthier relationship with social media, users should set a clear boundary such as ${
          v.boundary || 'limiting evening scrolling'
        }. Specifically, we should ${
          v.content ||
          'avoid curated comparison traps and follow accounts that add genuine value'
        }, remembering that ${
          v.reminder ||
          'an online persona is never the full reality of a person'
        }.`,
    },
  },
  {
    id: 44,
    levelNumber: 4,
    level: 'C1',
    title: 'Procrastination, Motivation and Self-Discipline',
    skillFocus: 'Speaking + Listening',
    iconName: 'Clock',
    goal: 'Analyze procrastination as emotional avoidance and perfectionism, and build self-discipline through systems and momentum.',
    rememberTip:
      'Compare willpower vs. systems, and remember: momentum comes from reducing the size of the first step.',
    warmUp: [
      'Why do people procrastinate even when they know a task matters?',
      'Is procrastination mainly a time-management problem or an emotional problem?',
      'Do you think motivation is necessary before taking action?',
      'What is the difference between discipline and pressure?',
    ],
    preListening: [
      'Why might perfectionism lead to procrastination?',
      "How can emotions influence people's productivity?",
      'Is it better to wait for motivation or create systems that make action easier?',
    ],
    vocabulary: [
      {
        word: 'procrastination',
        meaning:
          'The act of delaying a task, often despite expecting negative consequences.',
        emoji: '⏳',
      },
      {
        word: 'self-discipline',
        meaning:
          'The ability to take action consistently even when motivation is low.',
        emoji: '🏛️',
      },
      {
        word: 'emotional avoidance',
        meaning:
          'Avoiding a task because it creates discomfort, fear, boredom, or anxiety.',
        emoji: '🙈',
      },
      {
        word: 'perfectionism',
        meaning:
          'The belief that work must be flawless before it is acceptable.',
        emoji: '🎯',
      },
      {
        word: 'willpower',
        meaning:
          'Mental effort used to control impulses and make yourself do something difficult.',
        emoji: '🔋',
      },
      {
        word: 'accountability',
        meaning:
          'Responsibility for following through on actions or commitments.',
        emoji: '🤝',
      },
      {
        word: 'momentum',
        meaning:
          'The feeling of progress that makes it easier to continue a task.',
        emoji: '🚀',
      },
      {
        word: 'delayed gratification',
        meaning:
          'The ability to accept short-term discomfort in exchange for a better long-term result.',
        emoji: '🏆',
      },
    ],
    expressions: [
      'Procrastination often happens when...',
      'The underlying issue may be...',
      'Self-discipline requires...',
      'One way to build momentum is...',
      'Delayed gratification matters because...',
    ],
    miniPractice: [
      {
        prompt:
          'Delaying tasks to escape anxiety is a form of emotional ______.',
        answer: 'avoidance',
        hint: 'escaping discomfort',
      },
      {
        prompt: 'Believing a first draft must be flawless is ______.',
        answer: 'perfectionism',
        hint: 'unrealistic standards',
      },
      {
        prompt: 'Working for just ten minutes helps create forward ______.',
        answer: 'momentum',
        hint: 'inertia of progress',
      },
      {
        prompt:
          'Accepting short-term effort for long-term success is delayed ______.',
        answer: 'gratification',
        hint: 'future reward',
      },
      {
        prompt: 'Long-term discipline relies more on systems than raw ______.',
        answer: 'willpower',
        hint: 'mental force',
      },
    ],
    audio: {
      title: 'C1 Audio 04 – Procrastination, Motivation and Self-Discipline',
      description:
        'A speaker discusses why procrastination is linked to emotional discomfort and how small actions build discipline.',
      script: [
        'Procrastination is often misunderstood. Many people assume it is simply a sign of laziness or poor time management, but in many cases, it is more connected to emotional discomfort. When a task feels too difficult, too boring, or too important, people may avoid it because starting creates anxiety.',
        'Perfectionism can make this worse. If someone believes their work must be excellent from the beginning, they may delay starting because the first attempt will probably feel imperfect. Motivation is also unreliable—often motivation appears after we begin, not before.',
        'A more effective strategy is to reduce the size of the first step, such as working for ten minutes. Small actions create momentum, and in the long run, discipline depends less on willpower and more on systems, environment, accountability, and delayed gratification.',
      ],
      questions: [
        {
          q: '1. What does the speaker suggest about procrastination?',
          options: [
            'It is caused by laziness alone',
            'It often involves avoiding uncomfortable emotions',
            'It can only be solved by working longer hours',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker mention perfectionism?',
          options: [
            'To show unrealistic standards can make people delay starting',
            'To argue perfectionism improves performance',
            'To suggest mistakes must be avoided',
          ],
          correctIndex: 0,
        },
        {
          q: '3. What does the speaker recommend?',
          options: [
            'Waiting until motivation appears naturally',
            'Starting with small actions that create momentum',
            'Ignoring long-term goals',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why can small actions be more effective than waiting for motivation?',
          a: 'Because small actions create momentum and reduce emotional resistance, whereas motivation often appears only after we begin.',
        },
        {
          q: 'What role does delayed gratification play in self-discipline?',
          a: 'It helps people accept short-term discomfort in exchange for a meaningful long-term goal.',
        },
      ],
    },
    speakingDiscussion: [
      'To what extent is procrastination a problem of emotion rather than time?',
      'Can self-discipline be developed, or is it mostly a personality trait?',
      'Are productivity systems useful, or do they sometimes become another form of procrastination?',
      'Should people rely on willpower or design better environments for themselves?',
      'How can someone balance discipline with self-compassion?',
    ],
    followUpPrompts: [
      'What would be the underlying cause?',
      'What would be a realistic first step?',
      'What might happen in the long run?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Psychology of Action: Match Root Causes & Solutions',
      instructions:
        'Match each psychological barrier on the left with the C1 behavioral strategy on the right.',
      pairs: [
        {
          id: 'c1pm1',
          left: '1. Emotional Avoidance',
          right: 'Acknowledge anxiety and shrink the task to 10 minutes',
        },
        {
          id: 'c1pm2',
          left: '2. Perfectionism Paralysis',
          right: 'Give yourself permission to write an imperfect first draft',
        },
        {
          id: 'c1pm3',
          left: '3. Depleted Willpower',
          right: 'Design an environment that removes friction and distractions',
        },
        {
          id: 'c1pm4',
          left: '4. Delayed Gratification',
          right:
            'Tolerate temporary discomfort for a meaningful long-term goal',
        },
      ],
    },
    finalTask: {
      title: 'Self-Discipline Strategy',
      instruction:
        'Create a behavioral strategy for someone procrastinating on a major goal, addressing emotion, first step, environment, and accountability.',
      fields: [
        {
          key: 'goal',
          label: 'Goal & underlying emotion',
          placeholder: 'e.g., writing a thesis; fear of imperfect results',
        },
        {
          key: 'step',
          label: 'Small first step & environment',
          placeholder:
            'e.g., outline for 10 minutes with phone in another room',
        },
        {
          key: 'accountability',
          label: 'Accountability method',
          placeholder: 'e.g., share weekly progress with a study partner',
        },
      ],
      template: (v) =>
        `When procrastinating on ${
          v.goal || 'a major writing project due to perfectionism'
        }, the underlying issue is emotional avoidance rather than laziness. To build momentum, they should ${
          v.step ||
          'commit to a 10-minute first step in a distraction-free environment'
        } and stay consistent through ${
          v.accountability || 'weekly accountability check-ins'
        }.`,
    },
  },
  {
    id: 45,
    levelNumber: 5,
    level: 'C1',
    title: 'Decision Making Under Pressure',
    skillFocus: 'Speaking + Listening',
    iconName: 'Scale',
    goal: 'Evaluate high-stakes decisions under uncertainty, recognize cognitive biases, and weigh trade-offs calmly.',
    rememberTip:
      'Distinguish between speed and impulse—pause briefly to assess risks, trade-offs, and blind spots.',
    warmUp: [
      'How do you usually react when you need to make a decision quickly?',
      'Do you trust your intuition when you are under pressure?',
      'What kinds of decisions become harder when emotions are involved?',
      'Is it better to make a decision quickly or delay it until you feel certain?',
    ],
    preListening: [
      'Why can pressure make people less rational?',
      'How can cognitive bias affect important decisions?',
      'What can people do to make better decisions when they do not have complete information?',
    ],
    vocabulary: [
      {
        word: 'high-stakes decision',
        meaning: 'A decision that can have serious or important consequences.',
        emoji: '🎯',
      },
      {
        word: 'uncertainty',
        meaning:
          'A situation in which the outcome is not clear or predictable.',
        emoji: '🌫️',
      },
      {
        word: 'cognitive bias',
        meaning:
          'A mental shortcut or pattern that can influence judgment in an unfair or irrational way.',
        emoji: '🧠',
      },
      {
        word: 'risk assessment',
        meaning:
          'The process of identifying possible risks and evaluating how serious they are.',
        emoji: '📊',
      },
      {
        word: 'intuition',
        meaning:
          'A feeling or judgment that appears quickly, without detailed conscious reasoning.',
        emoji: '⚡',
      },
      {
        word: 'impulse',
        meaning: 'A sudden desire to act without thinking carefully.',
        emoji: '💥',
      },
      {
        word: 'trade-off',
        meaning:
          'A situation where choosing one option means accepting a disadvantage.',
        emoji: '⚖️',
      },
      {
        word: 'regret',
        meaning: 'A negative feeling about a decision made in the past.',
        emoji: '😔',
      },
    ],
    expressions: [
      'Under pressure, people tend to...',
      'One possible bias is...',
      'The main trade-off is...',
      'A high-stakes decision requires...',
      'The long-term consequence could be...',
    ],
    miniPractice: [
      {
        prompt: 'A choice with major consequences is a ______-stakes decision.',
        answer: 'high',
        hint: 'serious impact',
      },
      {
        prompt:
          'Mental shortcuts that distort objectivity are called cognitive ______.',
        answer: 'biases',
        hint: 'irrational patterns',
      },
      {
        prompt:
          'Acting suddenly without reflection is driven by ______ rather than strategy.',
        answer: 'impulse',
        hint: 'rash urge',
      },
      {
        prompt: 'Evaluating what could go wrong is part of ______ assessment.',
        answer: 'risk',
        hint: 'danger analysis',
      },
      {
        prompt: 'Every strategic choice involves accepting a ______.',
        answer: 'trade-off',
        hint: 'sacrifice for gain',
      },
    ],
    audio: {
      title: 'C1 Audio 05 – Decision Making Under Pressure',
      description:
        'A speaker discusses why pressure distorts judgment and how pausing to weigh trade-offs improves choices.',
      script: [
        'Making decisions under pressure is difficult because pressure changes the way we process information. When time is limited or the consequences feel serious, people often focus on immediate relief rather than long-term outcomes.',
        'The challenge is to avoid confusing speed with impulse. Under stress, cognitive bias can cause people to overvalue recent information, fear losses more than they value gains, or look only for evidence that confirms what they already believe.',
        'A useful strategy is to pause briefly and ask: What problem am I actually trying to solve? What trade-off am I accepting? What would I think about this decision tomorrow?',
        'Good decision-making under pressure requires both clarity to act when needed, and humility to recognize uncertainty and blind spots.',
      ],
      questions: [
        {
          q: '1. What does the speaker say pressure can do?',
          options: [
            'It always improves decision-making',
            'It can make people focus only on short-term relief',
            'It removes all emotional influence',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker mention cognitive bias?',
          options: [
            'To show people may not evaluate options as objectively as they think',
            'To argue bias only affects beginners',
            'To suggest emotions should always guide decisions',
          ],
          correctIndex: 0,
        },
        {
          q: '3. What strategy does the speaker recommend?',
          options: [
            'Making decisions immediately to avoid doubt',
            'Pausing, identifying trade-offs, and considering long-term consequences',
            'Ignoring risks',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why is it useful to identify trade-offs before deciding?',
          a: 'Because trade-offs clarify what you gain and what you sacrifice with each option.',
        },
        {
          q: 'What two qualities does good decision-making under pressure require?',
          a: 'Clarity to act when needed, and humility to recognize uncertainty and blind spots.',
        },
      ],
    },
    speakingDiscussion: [
      'To what extent should intuition be trusted in high-pressure situations?',
      'Is overthinking always negative, or can it sometimes protect us from mistakes?',
      'What is the difference between a calculated risk and an impulsive decision?',
      'How can people reduce the influence of cognitive bias?',
      'Do emotions make decisions worse, or can they provide useful information?',
    ],
    followUpPrompts: [
      'What would be the safest option?',
      'What trade-off would be involved?',
      'What might happen in the long run?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Decision-Making Under Stress: Trap vs. Safeguard',
      instructions:
        'Match each cognitive trap on the left with the rational safeguard on the right.',
      pairs: [
        {
          id: 'c1dm1',
          left: '1. Seeking short-term relief',
          right: "Ask: 'What will I think about this decision tomorrow?'",
        },
        {
          id: 'c1dm2',
          left: '2. Confirmation bias under stress',
          right: 'Actively look for evidence against your first assumption',
        },
        {
          id: 'c1dm3',
          left: '3. Confusing speed with impulse',
          right: 'Take a brief pause to define the core problem',
        },
        {
          id: 'c1dm4',
          left: '4. Expecting 100% certainty',
          right:
            'Assess trade-offs and make the best choice with available data',
        },
      ],
    },
    finalTask: {
      title: 'Pressure Decision Scenario',
      instruction:
        'Choose a high-stakes dilemma (product launch with quality doubts, safe vs. risky career move, or team crisis) and explain your decision.',
      fields: [
        {
          key: 'decision',
          label: 'Situation & Decision',
          placeholder:
            'e.g., Delay the product launch slightly to fix critical bugs',
        },
        {
          key: 'bias',
          label: 'Risk & Cognitive Bias avoided',
          placeholder:
            'e.g., short-term deadline pressure; avoiding confirmation bias',
        },
        {
          key: 'tradeoff',
          label: 'Trade-off & Long-term outcome',
          placeholder:
            'e.g., short-term disappointment in exchange for long-term customer trust',
        },
      ],
      template: (v) =>
        `In this high-stakes situation, I would decide to ${
          v.decision || 'pause the launch to address quality concerns'
        }. Under pressure, people tend to prioritize immediate relief, so it is crucial to guard against ${
          v.bias || 'short-term thinking and confirmation bias'
        }. The main trade-off is ${
          v.tradeoff ||
          'accepting a brief delay now to protect long-term reputation and trust'
        }.`,
    },
  },
  {
    id: 46,
    levelNumber: 6,
    level: 'C1',
    title: 'The Future of Work and Human Skills',
    skillFocus: 'Speaking + Listening',
    iconName: 'Briefcase',
    goal: 'Analyze how automation, reskilling, upskilling, and hybrid work reshape industries and elevate human skills.',
    rememberTip:
      'Contrast technical skills (which can become outdated) with enduring human skills like empathy and ethical judgment.',
    warmUp: [
      'Which jobs do you think are most vulnerable to automation?',
      'What human skills are difficult for technology to replace?',
      "Has remote or hybrid work changed people's relationship with work?",
      'Do you think AI will create more opportunities or more insecurity?',
    ],
    preListening: [
      'Why might human skills become more valuable as technology improves?',
      'What responsibility should companies have when technology replaces tasks or jobs?',
      'How can workers prepare for industries that are changing quickly?',
    ],
    vocabulary: [
      {
        word: 'automation',
        meaning:
          'The use of technology to perform tasks with little or no human involvement.',
        emoji: '🤖',
      },
      {
        word: 'reskilling',
        meaning:
          'Learning new skills for a different role or professional area.',
        emoji: '🔄',
      },
      {
        word: 'upskilling',
        meaning:
          'Improving existing skills to stay relevant in a changing job market.',
        emoji: '📈',
      },
      {
        word: 'job displacement',
        meaning:
          'The loss or reduction of jobs because of technology or restructuring.',
        emoji: '📉',
      },
      {
        word: 'hybrid work',
        meaning: 'A work model that combines remote work and in-person work.',
        emoji: '🏢',
      },
      {
        word: 'human skills',
        meaning:
          'Abilities such as empathy, creativity, communication, leadership, and judgment.',
        emoji: '🤝',
      },
      {
        word: 'adaptability',
        meaning:
          'The ability to adjust to new situations, tools, or expectations.',
        emoji: '🦎',
      },
      {
        word: 'job security',
        meaning:
          'The feeling or reality that a job is stable and not likely to disappear.',
        emoji: '🛡️',
      },
    ],
    expressions: [
      'The future of work may require...',
      'One skill that is hard to automate is...',
      'Automation could lead to...',
      'The main concern for workers is...',
      'Companies should invest in...',
    ],
    miniPractice: [
      {
        prompt:
          'Learning brand-new skills for a different career role is ______.',
        answer: 'reskilling',
        hint: 'new career training',
      },
      {
        prompt:
          'Upgrading your current capabilities to stay competitive is ______.',
        answer: 'upskilling',
        hint: 'enhancing current skills',
      },
      {
        prompt:
          'Combining office days with remote days is known as ______ work.',
        answer: 'hybrid',
        hint: 'mixed model',
      },
      {
        prompt: 'Workforce reduction caused by automation is job ______.',
        answer: 'displacement',
        hint: 'job loss',
      },
      {
        prompt:
          'Empathy, leadership, and ethical judgment are vital ______ skills.',
        answer: 'human',
        hint: 'soft/interpersonal',
      },
    ],
    audio: {
      title: 'C1 Audio 06 – The Future of Work and Human Skills',
      description:
        'A speaker discusses how automation transforms work and why human skills and reskilling are essential.',
      script: [
        'The future of work is not only about machines replacing people. It is also about how technology changes the value of different skills. Automation and AI can make companies more efficient by handling repetitive tasks and processing data quickly.',
        'However, these changes also create uncertainty and job insecurity. This is where human skills become increasingly important. Abilities such as communication, empathy, leadership, creativity, ethical judgment, and complex problem-solving are difficult to automate because they depend on context and emotional intelligence.',
        'Technical skills may become outdated quickly, so reskilling and upskilling are essential. Organizations also have a responsibility to offer training, mentoring, and clear career pathways.',
      ],
      questions: [
        {
          q: '1. What does the speaker say about automation?',
          options: [
            'It only affects low-skilled jobs',
            'It can increase efficiency but may also create job insecurity',
            'It completely removes human workers',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker mention human skills?',
          options: [
            'To suggest technical skills are useless',
            'To explain why judgment, empathy, and communication become more valuable',
            'To argue technology cannot support workers',
          ],
          correctIndex: 1,
        },
        {
          q: '3. What does the speaker recommend?',
          options: [
            'Waiting until jobs disappear',
            'Developing adaptability, reskilling, and lifelong learning habits',
            'Avoiding technology',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What is the difference between reskilling and upskilling?',
          a: 'Reskilling is learning new skills for a different role; upskilling is improving existing skills to stay relevant.',
        },
        {
          q: 'What should companies do to support workers?',
          a: 'Provide training, mentoring, flexible learning opportunities, and clearer career pathways.',
        },
      ],
    },
    speakingDiscussion: [
      'To what extent should workers be responsible for keeping their skills updated?',
      'Should companies be required to help employees reskill when roles change?',
      'Can hybrid work improve productivity without damaging company culture?',
      'Will automation reduce meaningful work or free people from repetitive tasks?',
      "What would make someone 'future-proof' professionally?",
    ],
    followUpPrompts: [
      'Who benefits from that change?',
      'What would be a fair responsibility for companies?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Future of Work: Reskilling, Upskilling & Human Edge',
      instructions:
        'Match each workforce concept on the left with its definition on the right.',
      pairs: [
        {
          id: 'c1fw1',
          left: '1. Reskilling',
          right: 'Training for a completely new role after job displacement',
        },
        {
          id: 'c1fw2',
          left: '2. Upskilling',
          right: 'Mastering new AI tools to elevate your current profession',
        },
        {
          id: 'c1fw3',
          left: '3. Human Skills',
          right: 'Empathy, ethical judgment, and nuanced negotiation',
        },
        {
          id: 'c1fw4',
          left: '4. Hybrid Work',
          right: 'Balancing remote autonomy with in-person collaboration',
        },
      ],
    },
    finalTask: {
      title: 'Future-Ready Worker Profile',
      instruction:
        'Create a profile of a future-ready professional, covering technical skills, human skills, learning habits, and company support.',
      fields: [
        {
          key: 'skills',
          label: 'Technical + Two Human Skills',
          placeholder:
            'e.g., data analytics combined with empathy and strategic communication',
        },
        {
          key: 'habit',
          label: 'Continuous learning habit & risk',
          placeholder:
            'e.g., monthly upskilling sprints to counter tool obsolescence',
        },
        {
          key: 'support',
          label: 'Company support needed',
          placeholder: 'e.g., internal mentoring and paid reskilling programs',
        },
      ],
      template: (v) =>
        `A future-ready professional combines technical proficiency with enduring human skills such as ${
          v.skills || 'empathy, ethical judgment, and adaptability'
        }. To prepare for rapid industry shifts, they practice ${
          v.habit || 'continuous upskilling and self-directed learning'
        }, supported by organizations that invest in ${
          v.support || 'mentoring and clear reskilling pathways'
        }.`,
    },
  },
  {
    id: 47,
    levelNumber: 7,
    level: 'C1',
    title: 'Professional Identity and Personal Branding',
    skillFocus: 'Speaking + Listening',
    iconName: 'Users',
    goal: 'Discuss professional identity, credibility, networking, and balancing career visibility with genuine authenticity.',
    rememberTip:
      'Contrast confidence vs. arrogance, and image vs. real evidence and substance.',
    warmUp: [
      'How do people build a professional image today?',
      'Is personal branding useful, or does it make people seem artificial?',
      'How important is online presence for career opportunities?',
      'Can someone promote themselves and still remain authentic?',
    ],
    preListening: [
      'Why do some people feel uncomfortable promoting themselves?',
      'What makes a professional reputation trustworthy?',
      'How can people balance visibility and authenticity?',
    ],
    vocabulary: [
      {
        word: 'professional identity',
        meaning:
          'The way someone understands and presents who they are professionally.',
        emoji: '🪪',
      },
      {
        word: 'personal branding',
        meaning:
          "The intentional presentation of someone's skills, values, expertise, and reputation.",
        emoji: '✨',
      },
      {
        word: 'reputation',
        meaning:
          'The general opinion others have about someone based on actions and communication.',
        emoji: '🏛️',
      },
      {
        word: 'self-promotion',
        meaning:
          'The act of talking about your achievements, skills, or value.',
        emoji: '📣',
      },
      {
        word: 'credibility',
        meaning: 'The quality of being trusted and believed.',
        emoji: '🛡️',
      },
      {
        word: 'authenticity',
        meaning:
          'Being genuine and consistent with your real values and personality.',
        emoji: '💎',
      },
      {
        word: 'networking',
        meaning:
          'Building professional relationships that may lead to opportunities or support.',
        emoji: '🤝',
      },
      {
        word: 'visibility',
        meaning:
          'The degree to which someone is noticed, recognized, or remembered professionally.',
        emoji: '👁️',
      },
    ],
    expressions: [
      'A strong professional identity is based on...',
      'Personal branding becomes artificial when...',
      'Credibility is built through...',
      'Self-promotion can be useful if...',
      'Authenticity matters because...',
    ],
    miniPractice: [
      {
        prompt:
          'Being trusted because your actions match your words is ______.',
        answer: 'credibility',
        hint: 'trustworthiness',
      },
      {
        prompt:
          'Sharing achievements honestly so others understand your value is ______.',
        answer: 'self-promotion',
        hint: 'highlighting work',
      },
      {
        prompt:
          'Being recognized and remembered in your industry is professional ______.',
        answer: 'visibility',
        hint: 'being noticed',
      },
      {
        prompt: 'Building genuine career relationships is known as ______.',
        answer: 'networking',
        hint: 'professional connections',
      },
      {
        prompt:
          'Image without real ______ quickly damages long-term reputation.',
        answer: 'substance',
        hint: 'real skill/evidence',
      },
    ],
    audio: {
      title: 'C1 Audio 07 – Professional Identity and Personal Branding',
      description:
        'A speaker discusses how to build credibility and visibility without turning personal branding into exaggeration.',
      script: [
        'Personal branding has become a common part of modern professional life. For some people, it feels empowering; for others, it feels artificial or exhausting when it becomes a constant performance.',
        'In reality, everyone already has some kind of reputation. The question is whether that reputation is intentional, accurate, and supported by real evidence. Credibility is built over time through consistency—examples of your work, your decisions, and the way you treat others.',
        'Self-promotion is useful when it helps others understand what value you offer, but it becomes a problem when image becomes more important than substance. Authentic personal branding means communicating your strengths and values honestly while continuing to develop real skills.',
      ],
      questions: [
        {
          q: '1. What does the speaker say personal branding should not be?',
          options: [
            'A way to communicate value clearly',
            'A performance based on exaggeration',
            'A tool for visibility',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker mention credibility?',
          options: [
            'To show reputation depends on consistency, skills, and trust',
            'To argue confidence beats ability',
            'To suggest hiding your work',
          ],
          correctIndex: 0,
        },
        {
          q: '3. What does the speaker recommend?',
          options: [
            "Copying others' online identities",
            'Building visibility through honest communication and real evidence',
            'Promoting yourself regardless of substance',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'How is credibility built over time?',
          a: 'Through consistency, evidence, work quality, decisions, and how you treat others.',
        },
        {
          q: 'When does self-promotion become a problem?',
          a: 'When image becomes more important than substance.',
        },
      ],
    },
    speakingDiscussion: [
      "To what extent is personal branding necessary in today's job market?",
      'Where is the line between confidence and arrogance?',
      'Can a professional image be strategic without being fake?',
      'How can introverted people build visibility without pretending to be someone else?',
      'What are the risks of building a career around image rather than substance?',
    ],
    followUpPrompts: [
      'Where would you draw the line?',
      'What would make it feel authentic?',
      'What could be the long-term risk?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Authentic Branding vs. Empty Performance',
      instructions:
        'Match each branding principle on the left with its real-world execution on the right.',
      pairs: [
        {
          id: 'c1pb1',
          left: '1. Evidence-Based Credibility',
          right: 'Sharing real case studies, decisions, and lessons learned',
        },
        {
          id: 'c1pb2',
          left: '2. Ethical Self-Promotion',
          right: 'Clarifying how your skills solve problems for others',
        },
        {
          id: 'c1pb3',
          left: '3. Consistent Reputation',
          right: 'Treating colleagues with respect both online and offline',
        },
        {
          id: 'c1pb4',
          left: '4. Introvert Visibility',
          right: 'Publishing thoughtful written insights or portfolio projects',
        },
      ],
    },
    finalTask: {
      title: 'Professional Brand Statement',
      instruction:
        'Create a concise, authentic professional brand statement highlighting your area, core strength, value, evidence, and visibility channel.',
      fields: [
        {
          key: 'area',
          label: 'Professional area & key strength',
          placeholder:
            'e.g., bilingual educator specializing in clear communication',
        },
        {
          key: 'evidence',
          label: 'Value & piece of evidence',
          placeholder:
            'e.g., helping adult learners gain fluency through practical projects',
        },
        {
          key: 'visibility',
          label: 'Authentic visibility method',
          placeholder: 'e.g., sharing practical learning insights on LinkedIn',
        },
      ],
      template: (v) =>
        `I am a ${
          v.area ||
          'professional focused on clear communication and continuous growth'
        }. My core value lies in ${
          v.evidence ||
          'solving complex problems with practical, evidence-based strategies'
        }. Rather than relying on empty self-promotion, I build credibility and visibility by ${
          v.visibility ||
          'consistently sharing real results and helping others succeed'
        }.`,
    },
  },
  {
    id: 48,
    levelNumber: 8,
    level: 'C1',
    title: 'Lifelong Learning in a Fast-Changing World',
    skillFocus: 'Speaking + Listening',
    iconName: 'Lightbulb',
    goal: 'Discuss skill obsolescence, self-directed learning, learning curves, intellectual humility, and feedback literacy.',
    rememberTip:
      "The most valuable professionals aren't those who know everything—they are those who keep learning, unlearning, and adapting.",
    warmUp: [
      'Why has lifelong learning become more important today?',
      'What skills can become outdated quickly in modern careers?',
      'Do you prefer structured learning or self-directed learning?',
      'How can people stay motivated to keep learning after formal education?',
    ],
    preListening: [
      'Why can people resist learning something new?',
      'How can feedback accelerate learning?',
      'What is the difference between being experienced and being adaptable?',
    ],
    vocabulary: [
      {
        word: 'lifelong learning',
        meaning:
          'The continuous development of knowledge and skills throughout life.',
        emoji: '📚',
      },
      {
        word: 'skill obsolescence',
        meaning:
          'The process of a skill becoming less useful because of technological or social change.',
        emoji: '⏳',
      },
      {
        word: 'self-directed learning',
        meaning:
          "Learning that is guided by the learner's own goals, choices, and responsibility.",
        emoji: '🧭',
      },
      {
        word: 'adaptability',
        meaning:
          'The ability to adjust to new conditions, tools, or expectations.',
        emoji: '🦎',
      },
      {
        word: 'critical thinking',
        meaning:
          'The ability to evaluate information carefully and make reasoned judgments.',
        emoji: '🔍',
      },
      {
        word: 'learning curve',
        meaning: 'The process of gradually improving at something new.',
        emoji: '📈',
      },
      {
        word: 'intellectual humility',
        meaning:
          'The ability to recognize the limits of your knowledge and stay open to learning.',
        emoji: '🌱',
      },
      {
        word: 'feedback literacy',
        meaning:
          'The ability to understand, evaluate, and use feedback effectively.',
        emoji: '💬',
      },
    ],
    expressions: [
      'Lifelong learning matters because...',
      'One skill that may become outdated is...',
      'Self-directed learning requires...',
      'A steep learning curve can...',
      'Intellectual humility helps people...',
    ],
    miniPractice: [
      {
        prompt:
          'When a tool or routine becomes outdated, it suffers from skill ______.',
        answer: 'obsolescence',
        hint: 'becoming obsolete',
      },
      {
        prompt: 'Recognizing what you do not know yet is intellectual ______.',
        answer: 'humility',
        hint: 'modesty & openness',
      },
      {
        prompt:
          'Taking ownership of your own study goals is ______-directed learning.',
        answer: 'self',
        hint: 'autonomous',
      },
      {
        prompt:
          'A steep learning ______ feels challenging at first before mastery.',
        answer: 'curve',
        hint: 'progress slope',
      },
      {
        prompt:
          'Understanding and applying critique effectively is feedback ______.',
        answer: 'literacy',
        hint: 'skill with feedback',
      },
    ],
    audio: {
      title: 'C1 Audio 08 – Lifelong Learning in a Fast-Changing World',
      description:
        'A speaker discusses why continuous learning, adaptability, and intellectual humility protect your future.',
      script: [
        'In the past, many people imagined education as a stage of life: you studied, graduated, and applied what you had learned for many years. Today, technology and industries are changing so quickly that knowledge can become outdated faster than expected.',
        'Experience provides judgment and confidence, yet it becomes less useful when it turns into resistance to new ideas. One challenge today is skill obsolescence.',
        'Lifelong learning involves curiosity, self-direction, feedback, and intellectual humility—recognizing that you do not know everything and that your current knowledge may need to evolve. In a fast-changing world, the ability to learn may be the skill that protects all the others.',
      ],
      questions: [
        {
          q: '1. What does the speaker say about learning today?',
          options: [
            'It mainly ends after university',
            'It has become a continuous process throughout life',
            'It is only for technical careers',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker mention intellectual humility?',
          options: [
            'To show learning requires recognizing what we do not know',
            'To argue confidence is unnecessary',
            "To suggest experts don't need feedback",
          ],
          correctIndex: 0,
        },
        {
          q: '3. What does the speaker recommend?',
          options: [
            'Avoiding new tools until they are easy',
            'Developing learning habits, adaptability, and openness to feedback',
            'Focusing on only one skill forever',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'When does past experience become less useful?',
          a: 'When it turns into resistance to new ideas.',
        },
        {
          q: 'What is skill obsolescence?',
          a: 'When a tool, method, or skill becomes less useful because conditions and technology change.',
        },
      ],
    },
    speakingDiscussion: [
      'To what extent should professionals be responsible for their own continuous learning?',
      'Can lifelong learning become exhausting or unrealistic for some people?',
      'How can people balance depth of expertise with adaptability?',
      'Is self-directed learning more effective than traditional education?',
      'What is more valuable today: knowing a lot or learning quickly?',
    ],
    followUpPrompts: [
      'What would make learning sustainable?',
      'How could someone apply that practically?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Lifelong Learner Mindset Match',
      instructions:
        'Match each C1 learning concept on the left with its practical behavior on the right.',
      pairs: [
        {
          id: 'c1ll1',
          left: '1. Intellectual Humility',
          right:
            'Admitting knowledge gaps and questioning outdated assumptions',
        },
        {
          id: 'c1ll2',
          left: '2. Skill Obsolescence Defense',
          right:
            'Updating workflows proactively before tools become irrelevant',
        },
        {
          id: 'c1ll3',
          left: '3. Feedback Literacy',
          right:
            'Extracting actionable lessons from critique to uncover blind spots',
        },
        {
          id: 'c1ll4',
          left: '4. Self-Directed Learning',
          right: 'Designing weekly practice habits without waiting for a class',
        },
      ],
    },
    finalTask: {
      title: 'Lifelong Learning Roadmap',
      instruction:
        'Create a sustainable learning roadmap for staying relevant professionally.',
      fields: [
        {
          key: 'skill',
          label: 'Skill to develop & why it matters',
          placeholder:
            'e.g., advanced English negotiation to lead global projects',
        },
        {
          key: 'method',
          label: 'Self-directed learning method',
          placeholder: 'e.g., weekly speaking labs and industry podcasts',
        },
        {
          key: 'feedback',
          label: 'Feedback source & habit',
          placeholder:
            'e.g., regular coaching reviews and 20 minutes of daily practice',
        },
      ],
      template: (v) =>
        `Because skill obsolescence is a constant reality, my lifelong learning roadmap focuses on ${
          v.skill || 'mastering advanced communication and adaptability'
        }. Rather than waiting for formal training, I use ${
          v.method || 'self-directed weekly practice'
        }, paired with ${
          v.feedback ||
          'regular feedback to uncover blind spots and sustain steady progress'
        }.`,
    },
  },
  {
    id: 49,
    levelNumber: 9,
    level: 'C1',
    title: 'Feedback, Criticism and Emotional Intelligence',
    skillFocus: 'Speaking + Listening',
    iconName: 'MessageSquare',
    goal: 'Analyze defensiveness, distinguish constructive feedback from destructive criticism, and practice emotional regulation.',
    rememberTip:
      'Separate your self-worth from your performance, pause before reacting, and ask clarifying questions.',
    warmUp: [
      'Why do people often react defensively to feedback?',
      'What is the difference between useful feedback and harmful criticism?',
      'Do you find it easier to give feedback or receive it?',
      'Can criticism be uncomfortable and still be valuable?',
    ],
    preListening: [
      'Why can feedback feel personal even when it is about performance?',
      'How can emotional intelligence improve difficult conversations?',
      'What should people do before responding to criticism?',
    ],
    vocabulary: [
      {
        word: 'constructive feedback',
        meaning:
          'Feedback that is specific, respectful, and focused on improvement.',
        emoji: '🏗️',
      },
      {
        word: 'destructive criticism',
        meaning:
          'Criticism that attacks the person rather than helping them improve.',
        emoji: '💥',
      },
      {
        word: 'emotional intelligence',
        meaning:
          'The ability to understand, manage, and respond to emotions effectively.',
        emoji: '🧠',
      },
      {
        word: 'defensiveness',
        meaning:
          'A reaction in which someone protects themselves instead of listening openly.',
        emoji: '🛡️',
      },
      {
        word: 'self-awareness',
        meaning:
          'The ability to notice your own emotions, habits, and reactions.',
        emoji: '🪞',
      },
      {
        word: 'emotional regulation',
        meaning: 'The ability to manage emotional reactions before responding.',
        emoji: '🧘',
      },
      {
        word: 'blind spot',
        meaning:
          'Something about yourself that others may notice, but you do not easily see.',
        emoji: '👁️',
      },
      {
        word: 'growth mindset',
        meaning:
          'The belief that abilities can improve through effort, feedback, and learning.',
        emoji: '🌱',
      },
    ],
    expressions: [
      'Constructive feedback should...',
      'People become defensive when...',
      'One blind spot might be...',
      'Emotional intelligence helps people...',
      'Criticism becomes harmful when...',
    ],
    miniPractice: [
      {
        prompt:
          'Justifying and interrupting instead of listening is a sign of ______.',
        answer: 'defensiveness',
        hint: 'self-protection',
      },
      {
        prompt:
          'Pausing to calm your initial reaction demonstrates emotional ______.',
        answer: 'regulation',
        hint: 'self-control',
      },
      {
        prompt: 'A habit others notice in you that you miss is a ______ spot.',
        answer: 'blind',
        hint: 'hidden area',
      },
      {
        prompt:
          'Critique that attacks character with vague blame is ______ criticism.',
        answer: 'destructive',
        hint: 'harmful',
      },
      {
        prompt:
          'Believing skills improve through critique reflects a ______ mindset.',
        answer: 'growth',
        hint: 'learning-oriented',
      },
    ],
    audio: {
      title: 'C1 Audio 09 – Feedback, Criticism and Emotional Intelligence',
      description:
        'A speaker discusses why feedback triggers defensiveness and how emotional intelligence turns critique into growth.',
      script: [
        "Feedback is one of the most important tools for growth, yet it often challenges the way we see ourselves. When someone says our presentation was unclear, we may hear, 'I am not good enough,' and defensiveness begins.",
        'Of course, not all criticism is useful. Constructive feedback is specific, respectful, and focused on behavior, whereas destructive criticism attacks the person with vague judgment.',
        'Emotional intelligence helps people pause before reacting. A useful response is to ask: What part of this feedback is accurate? What can I learn from it? Sometimes feedback reveals blind spots we cannot see ourselves.',
        'Receiving feedback well means listening carefully, asking clarifying questions, and separating your self-worth from your performance.',
      ],
      questions: [
        {
          q: '1. What does the speaker say about feedback?',
          options: [
            'It is only useful when positive',
            'It can feel uncomfortable because it challenges self-image',
            'It should be ignored if it feels personal',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker mention emotional regulation?',
          options: [
            'To show people should suppress emotions',
            'To explain how people can pause before reacting defensively',
            'To argue emotions make feedback impossible',
          ],
          correctIndex: 1,
        },
        {
          q: '3. What does the speaker recommend?',
          options: [
            'Rejecting uncomfortable criticism',
            'Asking questions, looking for useful information, and responding calmly',
            'Agreeing with everything without thinking',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'What is the difference between constructive feedback and destructive criticism?',
          a: 'Constructive feedback is specific, respectful, and helps improve; destructive criticism attacks the person with vague judgment.',
        },
        {
          q: 'How can people separate self-worth from performance?',
          a: 'By pausing, listening without defensiveness, and viewing feedback as information about a skill rather than personal value.',
        },
      ],
    },
    speakingDiscussion: [
      'To what extent does feedback depend on the way it is delivered?',
      'Can direct criticism be more respectful than indirect or vague feedback?',
      'How can people separate their self-worth from their performance?',
      'Why are blind spots difficult to recognize without feedback?',
      'How can someone give honest feedback without damaging trust?',
    ],
    followUpPrompts: [
      'How could that be said more constructively?',
      'What would be a mature response?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Emotional Intelligence in Difficult Conversations',
      instructions:
        'Match each feedback challenge on the left with the emotionally intelligent response on the right.',
      pairs: [
        {
          id: 'c1fb1',
          left: '1. Feeling personally attacked',
          right: 'Pause, breathe, and separate self-worth from work output',
        },
        {
          id: 'c1fb2',
          left: '2. Receiving vague criticism',
          right: "Ask: 'Could you give me a specific example from today?'",
        },
        {
          id: 'c1fb3',
          left: '3. Uncovering a blind spot',
          right: "Thank the person for spotting a pattern you couldn't see",
        },
        {
          id: 'c1fb4',
          left: '4. Delivering tough feedback',
          right: 'Focus on specific behaviors and offer a clear path forward',
        },
      ],
    },
    finalTask: {
      title: 'Feedback Conversation Strategy',
      instruction:
        'Create a mature strategy for handling a difficult feedback conversation, including emotional regulation, constructive phrasing, a clarifying question, and next steps.',
      fields: [
        {
          key: 'situation',
          label: 'Situation & emotional challenge',
          placeholder:
            'e.g., manager critiques my report structure; initial embarrassment',
        },
        {
          key: 'phrase',
          label: 'Constructive response & question',
          placeholder:
            "e.g., 'Thanks for pointing that out—could you give an example of how to restructure section two?'",
        },
        {
          key: 'action',
          label: 'Concrete action afterward',
          placeholder:
            'e.g., revise the outline and request a quick follow-up check',
        },
      ],
      template: (v) =>
        `In a difficult situation where ${
          v.situation || 'my work receives critical feedback'
        }, the key is emotional regulation—pausing before reacting defensively. I would respond calmly by saying, "${
          v.phrase ||
          'Thank you for that perspective; could you give me a specific example so I can improve?'
        }" Afterward, I would ${
          v.action || 'turn that insight into a concrete revision plan'
        }.`,
    },
  },
  {
    id: 50,
    levelNumber: 10,
    level: 'C1',
    title: 'Career Reinvention and the Fear of Starting Over',
    skillFocus: 'Speaking + Listening',
    iconName: 'Compass',
    goal: 'Discuss career reinvention, professional identity, opportunity cost, resilience, and balancing courage with realism.',
    rememberTip:
      'Meaningful career reinvention requires both courage to question an unfulfilling path and realism to plan the transition.',
    warmUp: [
      'Why do some people feel the need to reinvent their careers?',
      'What makes starting over professionally so intimidating?',
      "Is career stability still realistic in today's job market?",
      'Would you rather stay in a safe career or take a risk for more purpose?',
    ],
    preListening: [
      'Why might someone leave a successful but unfulfilling career?',
      'How can people know whether they are making a brave decision or an impulsive one?',
      'What role do transferable skills play in career transitions?',
    ],
    vocabulary: [
      {
        word: 'career reinvention',
        meaning:
          "The process of changing or redefining one's professional path, identity, or goals.",
        emoji: '🦋',
      },
      {
        word: 'starting over',
        meaning:
          'Beginning again in a new area, often with less certainty or status.',
        emoji: '🌅',
      },
      {
        word: 'transferable skills',
        meaning:
          'Skills that can be applied across different roles, industries, or contexts.',
        emoji: '🧰',
      },
      {
        word: 'professional identity',
        meaning:
          'The way someone sees and presents themselves in relation to work.',
        emoji: '🪪',
      },
      {
        word: 'stability',
        meaning:
          'A sense of security, predictability, or safety in work or life.',
        emoji: '🏛️',
      },
      {
        word: 'purpose',
        meaning: "A deeper reason or meaning behind someone's choices or work.",
        emoji: '🌟',
      },
      {
        word: 'opportunity cost',
        meaning:
          'What someone gives up when choosing one path instead of another.',
        emoji: '⚖️',
      },
      {
        word: 'resilience',
        meaning:
          'The ability to recover, adapt, and continue after setbacks or uncertainty.',
        emoji: '🛡️',
      },
    ],
    expressions: [
      'Career reinvention often requires...',
      'The fear of starting over comes from...',
      'A transferable skill could be...',
      'The opportunity cost is...',
      'A meaningful career should...',
    ],
    miniPractice: [
      {
        prompt: 'Redefining your professional path and goals is career ______.',
        answer: 'reinvention',
        hint: 'transformation',
      },
      {
        prompt:
          'What you sacrifice when choosing one path over another is ______ cost.',
        answer: 'opportunity',
        hint: 'trade-off cost',
      },
      {
        prompt: 'Recovering and adapting after setbacks demonstrates ______.',
        answer: 'resilience',
        hint: 'mental toughness',
      },
      {
        prompt:
          'Abilities like leadership and problem-solving are ______ skills.',
        answer: 'transferable',
        hint: 'applicable anywhere',
      },
      {
        prompt:
          'Meaningful career change combines courage with practical ______.',
        answer: 'realism',
        hint: 'grounded planning',
      },
    ],
    audio: {
      title: 'C1 Audio 10 – Career Reinvention and the Fear of Starting Over',
      description:
        'A speaker discusses the emotional complexity of career reinvention and why starting over does not mean starting from zero.',
      script: [
        "Career reinvention is not always about failure. Sometimes it happens because a person's values, goals, or circumstances have changed. From the outside, a career may look successful, yet internally the person feels disconnected.",
        'Starting over can feel frightening because work is connected to identity, status, routine, and confidence. People often fear losing progress or beginning from zero.',
        'However, many skills—such as communication, problem-solving, leadership, and emotional intelligence—are transferable across industries. Planning matters: researching the new field, testing small projects, and understanding the opportunity cost.',
        'In my view, meaningful career change requires both courage and realism: courage to question a path that no longer fits, and realism to prepare for the consequences.',
      ],
      questions: [
        {
          q: '1. What does the speaker say about career reinvention?',
          options: [
            'It is always a sign of failure',
            'It can be a response to changing values, goals, or circumstances',
            'It should only happen when there is no other option',
          ],
          correctIndex: 1,
        },
        {
          q: '2. Why does the speaker mention transferable skills?',
          options: [
            'To show people carry valuable experience into a new path',
            'To argue past experience becomes useless',
            'To suggest no preparation is needed',
          ],
          correctIndex: 0,
        },
        {
          q: "3. What is the speaker's main message?",
          options: [
            'Starting over means losing everything',
            'Career reinvention is possible when people combine courage with planning',
            'Stability must always beat purpose',
          ],
          correctIndex: 1,
        },
      ],
      checkingQuestions: [
        {
          q: 'Why can career reinvention feel emotionally difficult?',
          a: 'Because work is tied to identity, status, income, routine, and confidence.',
        },
        {
          q: 'What is the difference between a brave decision and an impulsive one?',
          a: 'A brave decision includes research, planning, and weighing opportunity costs; an impulsive one ignores consequences.',
        },
      ],
    },
    speakingDiscussion: [
      'To what extent is career reinvention a privilege?',
      'Should people prioritize purpose over stability when choosing a career?',
      "How does professional identity affect someone's willingness to change paths?",
      'Can staying in a safe but unfulfilling career be riskier than changing careers?',
      'Is it ever too late to reinvent yourself professionally?',
    ],
    followUpPrompts: [
      'What would be the biggest trade-off?',
      'What would make the risk more manageable?',
    ],
    specialActivity: {
      type: 'matching',
      title: 'Career Reinvention: Courage + Realism',
      instructions:
        'Match each transition concept on the left with its strategic execution on the right.',
      pairs: [
        {
          id: 'c1cr1',
          left: '1. Opportunity Cost',
          right:
            'Evaluating the income, status, or comfort you temporarily trade',
        },
        {
          id: 'c1cr2',
          left: '2. Transferable Skills Audit',
          right: 'Mapping leadership and communication to a new industry',
        },
        {
          id: 'c1cr3',
          left: '3. Low-Risk Pilot Step',
          right: 'Testing small projects or shadowing before resigning',
        },
        {
          id: 'c1cr4',
          left: '4. Professional Resilience',
          right: 'Navigating early uncertainty without losing self-confidence',
        },
      ],
    },
    finalTask: {
      title: 'Career Reinvention Plan',
      instruction:
        'Create a realistic career reinvention plan covering the shift, transferable skills, risk/opportunity cost, and a low-risk first step.',
      fields: [
        {
          key: 'shift',
          label: 'Current role to new direction',
          placeholder:
            'e.g., from corporate finance to sustainability consulting',
        },
        {
          key: 'skills',
          label: 'Two transferable skills',
          placeholder:
            'e.g., analytical problem-solving and stakeholder communication',
        },
        {
          key: 'step',
          label: 'Risk & low-risk test step',
          placeholder:
            'e.g., temporary income dip; test via part-time advisory projects first',
        },
      ],
      template: (v) =>
        `Transitioning ${
          v.shift ||
          'from a traditional corporate role into a purpose-driven field'
        } does not mean starting from zero because core strengths like ${
          v.skills || 'strategic communication and problem-solving'
        } are highly transferable. Recognizing the opportunity cost of ${
          v.step ||
          'short-term stability, a smart first step is testing small projects while building network credibility'
        }.`,
    },
  },
];

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

// ============================================================================
// ICON RESOLVER
// ============================================================================
const LessonIcon = ({ name, className = 'w-5 h-5' }) => {
  const icons = {
    Coffee,
    Clock,
    ShoppingBag,
    MapPin,
    Utensils,
    Calendar,
    ShoppingCart,
    Heart,
    Building,
    Stethoscope,
    Brain,
    Smartphone,
    Briefcase,
    Globe,
    Compass,
    Scale,
    Target,
    ShieldCheck,
    Lightbulb,
  };
  const IconComp = icons[name] || BookOpen;
  return <IconComp className={className} />;
};

// ============================================================================
// INITIAL STUDENTS & GAMIFIED PROGRESSION DATA FOR TEACHER BRUNO
// ============================================================================
const createInitialProgress = (
  completedLessonIds = [],
  unlockedLessonIds = [1]
) => {
  const progress = {};
  LESSONS.forEach((l) => {
    const isCompleted = completedLessonIds.includes(l.id);
    const isUnlocked = isCompleted || unlockedLessonIds.includes(l.id);
    progress[l.id] = {
      status: isCompleted
        ? 'completed'
        : isUnlocked
        ? 'in_progress'
        : 'not_started',
      unlocked: isUnlocked,
      vocabReviewed: isCompleted ? l.vocabulary.map((v) => v.word) : [],
      miniPracticeScore: isCompleted ? 100 : null,
      listeningScore: isCompleted ? 100 : null,
      finalTaskText: isCompleted ? l.finalTask.template({}) : '',
      teacherNote: isCompleted ? 'Great fluency and clear speaking!' : '',
      completedDate: isCompleted ? '2026-12-01' : null,
    };
  });
  return progress;
};

const INITIAL_STUDENTS = [
  {
    id: 'stu-1',
    name: 'Carla Mendes',
    accessCode: 'carla123',
    targetLevel: 'A1',
    goal: 'Travel & Daily Conversation',
    activeLessonId: 4,
    xp: 480,
    streak: 4,
    badges: [
      'first_voice',
      'vocab_master',
      'sharp_ear',
      'streak_3',
      'lesson_champ',
      'high_scorer',
    ],
    progress: createInitialProgress([1, 2, 3], [1, 2, 3, 4]),
    audioSubmissions: [
      {
        id: 'sub-sample-1',
        lessonId: 3,
        lessonLevel: 'A1',
        lessonTitle: 'Buying Clothes at a Store',
        taskType: 'Speaking Discussion Q&A',
        promptAsked: 'What clothes do you like wearing?',
        audioUrl: null,
        durationSec: 6,
        submittedAt: 'Yesterday',
        transcript: 'I like wearing blue T-shirts and comfortable jackets.',
        overallScore: 92,
        pronunciationScore: 90,
        grammarScore: 95,
        taskScore: 92,
        praise:
          "Wonderful complete sentence and clear pronunciation of 'comfortable'!",
        tip: 'Keep using full sentences like this in every conversation.',
        correctedExample:
          'I like wearing blue T-shirts and comfortable jackets.',
        teacherComment: 'Very natural rhythm, Carla!',
      },
    ],
  },
  {
    id: 'stu-2',
    name: 'Lucas Almeida',
    accessCode: 'lucas123',
    targetLevel: 'B1',
    goal: 'Career Growth & Fluent Speaking',
    activeLessonId: 22,
    xp: 920,
    streak: 6,
    badges: [
      'first_voice',
      'vocab_master',
      'sharp_ear',
      'streak_3',
      'lesson_champ',
      'high_scorer',
    ],
    progress: createInitialProgress(
      [1, 2, 3, 11, 12, 21],
      [1, 2, 3, 11, 12, 21, 22]
    ),
    audioSubmissions: [],
  },
  {
    id: 'stu-3',
    name: 'Fernanda Lima',
    accessCode: 'fernanda123',
    targetLevel: 'C1',
    goal: 'Executive Fluency & Leadership',
    activeLessonId: 41,
    xp: 1640,
    streak: 8,
    badges: [
      'first_voice',
      'vocab_master',
      'sharp_ear',
      'streak_3',
      'lesson_champ',
      'high_scorer',
    ],
    progress: createInitialProgress([31, 32, 33], [31, 32, 33, 41]),
    audioSubmissions: [],
  },
];

// ============================================================================
// REUSABLE SPEAKING RECORDER + AI GRADER COMPONENT (WITH XP REWARDS)
// ============================================================================
const SpeakingRecorderCard = ({
  lesson,
  taskType,
  promptAsked,
  speakPromptText,
  hearButtonLabel = 'Hear Question',
  suggestedExample,
  evaluationContext,
  studentName,
  onSaveSubmission,
  onSpeakText,
  speakingTextId,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordedMimeType, setRecordedMimeType] = useState('audio/webm');
  const [recordedUrl, setRecordedUrl] = useState(null);
  const [isGrading, setIsGrading] = useState(false);
  const [gradeResult, setGradeResult] = useState(null);
  const [micError, setMicError] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);
  const [xpEarnedBanner, setXpEarnedBanner] = useState(0);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    setRecordedBlob(null);
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
    setGradeResult(null);
    setSentSuccess(false);
    setXpEarnedBanner(0);
    setMicError('');
    setRecordSeconds(0);
  }, [lesson.id, promptAsked, taskType]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const startVisualizer = (stream) => {
    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioContextClass();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const draw = () => {
        if (!canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const width = (canvas.width = canvas.offsetWidth || 260);
        const height = (canvas.height = canvas.offsetHeight || 48);

        analyser.getByteFrequencyData(dataArray);
        ctx.clearRect(0, 0, width, height);

        const barCount = 24;
        const barWidth = (width / barCount) * 0.65;
        const gap = (width / barCount) * 0.35;

        for (let i = 0; i < barCount; i++) {
          const val = dataArray[i] || 12;
          const barHeight = Math.max(4, (val / 255) * (height - 8));
          const x = i * (barWidth + gap) + gap / 2;
          const y = (height - barHeight) / 2;

          ctx.fillStyle = '#0D2558';
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, 4);
          ctx.fill();
        }
        animFrameRef.current = requestAnimationFrame(draw);
      };
      draw();
    } catch {
      // Visualizer fallback
    }
  };

  const handleStartRecording = async () => {
    setMicError('');
    setSentSuccess(false);
    setGradeResult(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const supportedType =
        preferredTypes.find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
      const recorder = supportedType
        ? new MediaRecorder(stream, { mimeType: supportedType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || supportedType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        setRecordedBlob(blob);
        setRecordedMimeType(finalMime);
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);

        stream.getTracks().forEach((track) => track.stop());
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
          audioCtxRef.current.close().catch(() => {});
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      startVisualizer(stream);

      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev >= 59) {
            handleStopRecording();
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setMicError(
        'Could not access microphone. Please allow microphone permission in your browser.'
      );
    }
  };

  const handleStopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleGradeAndSend = async () => {
    if (!recordedBlob) return;
    setIsGrading(true);
    setMicError('');
    try {
      const evaluation = await evaluateStudentAudioWithGemini({
        audioBlob: recordedBlob,
        mimeType: recordedMimeType,
        lessonTitle: `${lesson.level} Lesson ${lesson.levelNumber}: ${lesson.title}`,
        lessonLevel: lesson.level,
        taskType,
        promptAsked,
        evaluationContext,
        studentName,
      });

      const earnedXp =
        evaluation.overallScore >= 90
          ? 45
          : evaluation.overallScore >= 75
          ? 35
          : 25;
      setXpEarnedBanner(earnedXp);
      setGradeResult(evaluation);
      setSentSuccess(true);

      const submission = {
        id: `sub-${Date.now()}`,
        lessonId: lesson.id,
        lessonLevel: lesson.level,
        lessonTitle: lesson.title,
        taskType,
        promptAsked,
        audioUrl: recordedUrl,
        durationSec: Math.max(1, recordSeconds),
        submittedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        ...evaluation,
        teacherComment: '',
      };
      onSaveSubmission(submission, earnedXp);
    } catch {
      setMicError(
        'Could not connect to the AI Speech Grader right now. Please try again.'
      );
    } finally {
      setIsGrading(false);
    }
  };

  const formatTimer = (sec) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(
      sec % 60
    ).padStart(2, '0')}`;

  const promptSpeechText = speakPromptText || promptAsked;
  const promptSpeakId = `rec-prompt-${
    lesson.id
  }-${taskType}-${promptAsked.slice(0, 18)}`;

  return (
    <div className="bg-gradient-to-br from-[#0D2558]/[0.04] via-white to-amber-50/70 border-2 border-[#0D2558]/20 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
      {/* Header & Question Prompt */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#0D2558] text-yellow-300">
              <Mic className="w-3.5 h-3.5" /> {taskType}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-yellow-300 text-[#0D2558]">
              <Zap className="w-3 h-3" /> +25–45 XP
            </span>
          </div>
          <h4 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
            “{promptAsked}”
          </h4>
        </div>

        <button
          type="button"
          onClick={() => onSpeakText(promptSpeechText, promptSpeakId, false)}
          className={`self-start sm:self-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
            speakingTextId === promptSpeakId
              ? 'bg-[#0D2558] text-yellow-300 shadow-md'
              : 'bg-white border border-slate-300 text-[#0D2558] hover:bg-yellow-50'
          }`}
        >
          <Volume2 className="w-4 h-4" />
          {speakingTextId === promptSpeakId ? 'Speaking...' : hearButtonLabel}
        </button>
      </div>

      {/* Helpful Model / Tip */}
      {suggestedExample && (
        <div className="bg-white/95 border border-amber-200 rounded-xl p-3.5 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 mb-0.5">
              {lesson.level} Speaking Model / Sample
            </p>
            <p className="text-xs sm:text-sm text-slate-700 italic">
              “{suggestedExample}”
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onSpeakText(suggestedExample, `${promptSpeakId}-ex`, true)
            }
            className="text-xs font-bold text-[#0D2558] hover:bg-yellow-300 px-2.5 py-1.5 rounded-lg bg-yellow-200/80 shrink-0 transition-colors"
            title="Listen to slow example"
          >
            🔊 Model
          </button>
        </div>
      )}

      {/* Microphone Recorder Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col items-center text-center space-y-4">
        {!isRecording && !recordedUrl && (
          <>
            <p className="text-sm text-slate-600 max-w-md">
              Click the microphone button below, speak clearly in English, and
              send your audio to Teacher Bruno for instant AI grading & XP!
            </p>
            <button
              type="button"
              onClick={handleStartRecording}
              className="inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-extrabold text-sm shadow-lg shadow-rose-200 transition-all"
            >
              <Mic className="w-5 h-5" /> Record My Answer
            </button>
          </>
        )}

        {isRecording && (
          <div className="w-full max-w-md space-y-3">
            <div className="flex items-center justify-center gap-2 text-rose-600 font-extrabold text-sm">
              <span className="w-3 h-3 rounded-full bg-rose-600 animate-ping" />
              Recording... {formatTimer(recordSeconds)}
            </div>
            <canvas
              ref={canvasRef}
              className="w-full h-12 rounded-xl bg-slate-50 border border-slate-200"
            />
            <button
              type="button"
              onClick={handleStopRecording}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0D2558] hover:bg-[#16387d] text-white font-bold text-sm shadow-md"
            >
              <Square className="w-4 h-4 fill-current" /> Stop Recording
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
              <audio
                controls
                src={recordedUrl}
                className="h-9 w-full sm:w-64"
              />
              <button
                type="button"
                onClick={handleStartRecording}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-rose-600 px-3 py-1.5 rounded-lg hover:bg-rose-50"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Re-record
              </button>
            </div>

            {!gradeResult && (
              <button
                type="button"
                disabled={isGrading}
                onClick={handleGradeAndSend}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0D2558] hover:bg-[#173b85] disabled:bg-slate-400 text-yellow-300 font-extrabold text-sm shadow-md transition-all"
              >
                {isGrading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Listening &
                    Grading Your English...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Grade My Speaking & Send to
                    Teacher Bruno
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {micError && (
          <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-3 py-2 rounded-lg">
            {micError}
          </p>
        )}
      </div>

      {/* AI Grading Report Card */}
      {gradeResult && (
        <div className="bg-white border-2 border-emerald-300 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex flex-col items-center justify-center font-extrabold leading-none">
                <span className="text-base">{gradeResult.overallScore}</span>
                <span className="text-[9px] uppercase tracking-wider opacity-90">
                  Score
                </span>
              </div>
              <div>
                <h5 className="font-extrabold text-slate-900 text-sm sm:text-base flex flex-wrap items-center gap-1.5">
                  AI Speaking Evaluation
                  {sentSuccess && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      ✓ Sent to Teacher Bruno
                    </span>
                  )}
                  {xpEarnedBanner > 0 && (
                    <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-yellow-300 text-[#0D2558]">
                      +{xpEarnedBanner} XP Earned!
                    </span>
                  )}
                </h5>
                <p className="text-xs text-slate-500">
                  Evaluated for CEFR {lesson.level} Conversation
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-200">
                Clarity: {gradeResult.pronunciationScore}%
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200">
                Grammar: {gradeResult.grammarScore}%
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200">
                Task: {gradeResult.taskScore}%
              </span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              What the AI Heard You Say
            </p>
            <p className="text-sm font-semibold text-slate-800">
              “{gradeResult.transcript}”
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5">
              <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 mb-1">
                <ThumbsUp className="w-3.5 h-3.5" /> Great Job!
              </p>
              <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                {gradeResult.praise}
              </p>
            </div>
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5">
              <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5" /> {lesson.level} Coach Tip
              </p>
              <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                {gradeResult.tip}
              </p>
            </div>
          </div>

          {gradeResult.correctedExample && (
            <div className="bg-[#0D2558]/5 border border-[#0D2558]/20 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0D2558] mb-0.5">
                  Try Saying It Like This
                </p>
                <p className="text-sm font-bold text-slate-900">
                  “{gradeResult.correctedExample}”
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSpeakText(
                    gradeResult.correctedExample,
                    `${promptSpeakId}-corrected`,
                    true
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D2558] hover:bg-[#173b85] text-yellow-300 text-xs font-bold shrink-0"
              >
                <Volume1 className="w-4 h-4" /> Listen & Practice
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
const STORAGE_KEY_STUDENTS = 'tb_academy_students_v1';
const STORAGE_KEY_TEACHER_PASS = 'tb_academy_teacher_pass_v1';

export default function App() {
  // Authentication & Front Page State: "landing" | "student" | "teacher"
  const [authSession, setAuthSession] = useState('landing');
  const [loginRoleTab, setLoginRoleTab] = useState('student');
  const [loginStudentNameOrCode, setLoginStudentNameOrCode] = useState('');
  const [loginStudentPin, setLoginStudentPin] = useState('');
  const [loginTeacherPassword, setLoginTeacherPassword] = useState('');
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [teacherPassword, setTeacherPassword] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_TEACHER_PASS) || 'bruno2026';
    } catch {
      return 'bruno2026';
    }
  });
  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [newTeacherPassDraft, setNewTeacherPassDraft] = useState('');

  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STUDENTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial students
    }
    return INITIAL_STUDENTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
    } catch {
      // Ignore storage quota errors
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TEACHER_PASS, teacherPassword);
    } catch {
      // Ignore storage errors
    }
  }, [teacherPassword]);

  const [selectedStudentId, setSelectedStudentId] = useState(
    INITIAL_STUDENTS[0].id
  );
  const [selectedLevelFilter, setSelectedLevelFilter] = useState('A1');
  const [currentLessonId, setCurrentLessonId] = useState(
    INITIAL_STUDENTS[0].activeLessonId
  );
  const [activeTab, setActiveTab] = useState('warmup');
  const [xpToast, setXpToast] = useState(null);

  // Natural Human TTS Voice & Playback State
  const [selectedVoice, setSelectedVoice] = useState('Aoede');
  const [speakingTextId, setSpeakingTextId] = useState(null);
  const [audioRate, setAudioRate] = useState(1.0);
  const [isPlayingFullAudio, setIsPlayingFullAudio] = useState(false);
  const [isLoadingFullAudio, setIsLoadingFullAudio] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const ttsAudioRef = useRef(null);
  const ttsCacheRef = useRef({});

  // Interactive Lesson Exercise States
  const [miniInputs, setMiniInputs] = useState({});
  const [miniChecked, setMiniChecked] = useState(false);
  const [listeningAnswers, setListeningAnswers] = useState({});
  const [listeningSubmitted, setListeningSubmitted] = useState(false);
  const [selectedPreListeningIdx, setSelectedPreListeningIdx] = useState(0);
  const [selectedCheckingIdx, setSelectedCheckingIdx] = useState(0);
  const [finalTaskValues, setFinalTaskValues] = useState({});

  // Interactive Warm-Up, Key Vocabulary Definition & Useful Expressions Recorder States
  const [selectedWarmupIdx, setSelectedWarmupIdx] = useState(0);
  const [selectedVocabIdx, setSelectedVocabIdx] = useState(0);
  const [selectedExpressionIdx, setSelectedExpressionIdx] = useState(0);

  // Speaking Studio States
  const [selectedSpeakingQuestionIdx, setSelectedSpeakingQuestionIdx] =
    useState(0);
  const [speakingMode, setSpeakingMode] = useState('discussion');

  // Special Activity States
  const [cafeOrder, setCafeOrder] = useState({});
  const [routineSequence, setRoutineSequence] = useState([]);
  const [foodPrefs, setFoodPrefs] = useState({});
  const [shoppingCounts, setShoppingCounts] = useState({
    Milk: 1,
    Bread: 2,
    Eggs: 6,
    Apples: 4,
  });
  const [matchSelectedLeft, setMatchSelectedLeft] = useState(null);
  const [matchedPairs, setMatchedPairs] = useState({});

  // Teacher Dashboard States
  const [searchQuery, setSearchQuery] = useState('');
  const [teacherSubTab, setTeacherSubTab] = useState('audio_reviews');
  const [teacherLevelFilter, setTeacherLevelFilter] = useState('A1');
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentPin, setNewStudentPin] = useState('');
  const [newStudentGoal, setNewStudentGoal] = useState(
    'General English Conversation'
  );
  const [newStudentLevel, setNewStudentLevel] = useState('A1');
  const [editingNoteLessonId, setEditingNoteLessonId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [editingSubId, setEditingSubId] = useState(null);
  const [subCommentDraft, setSubCommentDraft] = useState('');
  const [subScoreDraft, setSubScoreDraft] = useState(90);

  // Refs for smooth auto-scroll to embedded recorders
  const vocabRecorderRef = useRef(null);
  const exprRecorderRef = useRef(null);
  const preListeningRecorderRef = useRef(null);
  const checkingRecorderRef = useRef(null);

  const activeStudent =
    students.find((s) => s.id === selectedStudentId) || students[0];

  const triggerXpToast = (points, label) => {
    setXpToast({ points, label });
    setTimeout(() => setXpToast(null), 3200);
  };

  const awardStudentXpAndBadges = (studentId, xpGain, badgeIdsToCheck = []) => {
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== studentId) return stu;
        const nextXp = (stu.xp || 0) + xpGain;
        const currentBadges = new Set(stu.badges || []);
        badgeIdsToCheck.forEach((b) => currentBadges.add(b));
        return {
          ...stu,
          xp: nextXp,
          badges: Array.from(currentBadges),
        };
      })
    );
  };

  const isLessonUnlockedForStudent = (student, lessonId) => {
    const rec = student?.progress?.[lessonId];
    return Boolean(
      rec?.unlocked ||
        rec?.status === 'completed' ||
        rec?.status === 'in_progress'
    );
  };

  const getFirstUnlockedLessonInLevel = (student, level) => {
    const levelLessons = LESSONS.filter((l) => l.level === level);
    const unlocked = levelLessons.find((l) =>
      isLessonUnlockedForStudent(student, l.id)
    );
    return unlocked ? unlocked.id : levelLessons[0]?.id || 1;
  };

  const currentLesson =
    LESSONS.find((l) => l.id === currentLessonId) || LESSONS[0];
  const isCurrentLessonUnlocked = isLessonUnlockedForStudent(
    activeStudent,
    currentLesson.id
  );
  const currentProgress = activeStudent.progress[currentLesson.id] || {
    status: 'not_started',
    unlocked: false,
    vocabReviewed: [],
    miniPracticeScore: null,
    listeningScore: null,
    finalTaskText: '',
    teacherNote: '',
  };

  const levelFilteredLessons = LESSONS.filter(
    (l) => l.level === selectedLevelFilter
  );

  // Stop any playing audio cleanly
  const stopCurrentTtsAudio = () => {
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current.currentTime = 0;
      ttsAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingTextId(null);
    setIsPlayingFullAudio(false);
    setIsLoadingFullAudio(false);
  };

  // Reset exercise state when switching lesson or student
  useEffect(() => {
    setMiniInputs({});
    setMiniChecked(false);
    setListeningAnswers({});
    setListeningSubmitted(false);
    setSelectedPreListeningIdx(0);
    setSelectedCheckingIdx(0);
    setFinalTaskValues({});
    setCafeOrder({});
    setRoutineSequence([]);
    setFoodPrefs({});
    setMatchSelectedLeft(null);
    setMatchedPairs({});
    setShowTranscript(false);
    setSelectedWarmupIdx(0);
    setSelectedVocabIdx(0);
    setSelectedExpressionIdx(0);
    setSelectedSpeakingQuestionIdx(0);
    setSpeakingMode('discussion');
    stopCurrentTtsAudio();
  }, [currentLessonId, selectedStudentId]);

  // Natural Human Voice Speech Helper (Gemini 2.5 Flash TTS with caching & fallback)
  const speakText = async (text, id = null, forceSlow = false) => {
    if (id && speakingTextId === id) {
      stopCurrentTtsAudio();
      return;
    }
    stopCurrentTtsAudio();

    const isSlow = forceSlow || audioRate < 0.9;
    const cacheKey = `${selectedVoice}|${isSlow ? 'slow' : 'norm'}|${text}`;
    setSpeakingTextId(id);

    try {
      let audioUrl = ttsCacheRef.current[cacheKey];
      if (!audioUrl) {
        audioUrl = await fetchGeminiTtsUrl(text, selectedVoice, isSlow);
        ttsCacheRef.current[cacheKey] = audioUrl;
      }

      const audio = new Audio(audioUrl);
      ttsAudioRef.current = audio;
      audio.onended = () => {
        setSpeakingTextId(null);
        ttsAudioRef.current = null;
      };
      audio.onerror = () => {
        setSpeakingTextId(null);
        ttsAudioRef.current = null;
      };
      await audio.play();
    } catch {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = isSlow ? 0.78 : 0.96;
        utterance.onend = () => setSpeakingTextId(null);
        utterance.onerror = () => setSpeakingTextId(null);
        window.speechSynthesis.speak(utterance);
      } else {
        setSpeakingTextId(null);
      }
    }
  };

  // Play Full Lesson Listening Audio in Natural Human Voice
  const playFullListeningAudio = async () => {
    if (isPlayingFullAudio || isLoadingFullAudio) {
      stopCurrentTtsAudio();
      return;
    }
    stopCurrentTtsAudio();

    const fullNarrative = currentLesson.audio.script.join(' ');
    const isSlow = audioRate < 0.9;
    const cacheKey = `FULL|${selectedVoice}|${isSlow ? 'slow' : 'norm'}|${
      currentLesson.id
    }`;

    setIsLoadingFullAudio(true);
    try {
      let audioUrl = ttsCacheRef.current[cacheKey];
      if (!audioUrl) {
        audioUrl = await fetchGeminiTtsUrl(
          fullNarrative,
          selectedVoice,
          isSlow
        );
        ttsCacheRef.current[cacheKey] = audioUrl;
      }
      setIsLoadingFullAudio(false);
      setIsPlayingFullAudio(true);

      const audio = new Audio(audioUrl);
      ttsAudioRef.current = audio;
      audio.onended = () => {
        setIsPlayingFullAudio(false);
        ttsAudioRef.current = null;
      };
      audio.onerror = () => {
        setIsPlayingFullAudio(false);
        ttsAudioRef.current = null;
      };
      await audio.play();
    } catch {
      setIsLoadingFullAudio(false);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        setIsPlayingFullAudio(true);
        const utterance = new SpeechSynthesisUtterance(fullNarrative);
        utterance.lang = 'en-US';
        utterance.rate = isSlow ? 0.78 : 0.96;
        utterance.onend = () => setIsPlayingFullAudio(false);
        utterance.onerror = () => setIsPlayingFullAudio(false);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  // Update Student Lesson Progress Helper
  const updateStudentLessonProgress = (studentId, lessonId, patch) => {
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== studentId) return stu;
        const existing = stu.progress[lessonId] || {
          status: 'not_started',
          unlocked: false,
          vocabReviewed: [],
          miniPracticeScore: null,
          listeningScore: null,
          finalTaskText: '',
          teacherNote: '',
          completedDate: null,
        };
        const updatedLesson = { ...existing, ...patch };
        if (
          patch.unlocked === undefined &&
          updatedLesson.status === 'not_started'
        ) {
          updatedLesson.status = 'in_progress';
        }
        if (
          updatedLesson.status === 'completed' ||
          updatedLesson.status === 'in_progress'
        ) {
          updatedLesson.unlocked = true;
        }
        return {
          ...stu,
          progress: {
            ...stu.progress,
            [lessonId]: updatedLesson,
          },
        };
      })
    );
  };

  // Toggle Lock / Unlock for a Specific Lesson (Teacher Bruno Control)
  const handleToggleLessonLock = (studentId, lessonId) => {
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== studentId) return stu;
        const existing = stu.progress[lessonId] || {
          status: 'not_started',
          unlocked: false,
          vocabReviewed: [],
          miniPracticeScore: null,
          listeningScore: null,
          finalTaskText: '',
          teacherNote: '',
          completedDate: null,
        };
        const currentlyUnlocked = Boolean(
          existing.unlocked ||
            existing.status === 'completed' ||
            existing.status === 'in_progress'
        );
        const nextUnlocked = !currentlyUnlocked;
        const updatedProgress = {
          ...stu.progress,
          [lessonId]: {
            ...existing,
            unlocked: nextUnlocked,
            status: nextUnlocked
              ? existing.status === 'not_started'
                ? 'in_progress'
                : existing.status
              : 'not_started',
          },
        };

        let nextActiveLessonId = stu.activeLessonId;
        if (nextUnlocked) {
          nextActiveLessonId = lessonId;
        } else if (stu.activeLessonId === lessonId) {
          const fallback = LESSONS.find(
            (l) =>
              updatedProgress[l.id]?.unlocked ||
              updatedProgress[l.id]?.status === 'completed' ||
              updatedProgress[l.id]?.status === 'in_progress'
          );
          nextActiveLessonId = fallback ? fallback.id : 1;
        }

        return {
          ...stu,
          activeLessonId: nextActiveLessonId,
          progress: updatedProgress,
        };
      })
    );
  };

  // Save Audio Recording & AI Grade to Student's Portfolio + Gamification XP
  const handleSaveAudioSubmission = (submission, earnedXp = 30) => {
    const newBadges = ['first_voice'];
    if (submission.overallScore >= 90) newBadges.push('high_scorer');

    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== activeStudent.id) return stu;
        const updatedSubs = [submission, ...(stu.audioSubmissions || [])];
        const vocabDefsCount = updatedSubs.filter(
          (s) => s.taskType === 'Key Vocabulary Definition'
        ).length;
        const badgesSet = new Set([...(stu.badges || []), ...newBadges]);
        if (vocabDefsCount >= 5) badgesSet.add('vocab_master');

        return {
          ...stu,
          xp: (stu.xp || 0) + earnedXp,
          badges: Array.from(badgesSet),
          audioSubmissions: updatedSubs,
        };
      })
    );

    triggerXpToast(earnedXp, `${submission.taskType} Graded!`);

    if (submission.taskType === 'Key Vocabulary Definition') {
      const matchedVocab = currentLesson.vocabulary.find((v) =>
        submission.promptAsked
          .toLowerCase()
          .includes(`"${v.word.toLowerCase()}"`)
      );
      if (matchedVocab) {
        const currentList = currentProgress.vocabReviewed || [];
        if (!currentList.includes(matchedVocab.word)) {
          updateStudentLessonProgress(activeStudent.id, currentLesson.id, {
            vocabReviewed: [...currentList, matchedVocab.word],
          });
        }
      }
    }
  };

  // Mark Vocabulary Word Reviewed
  const toggleVocabReviewed = (word) => {
    const currentList = currentProgress.vocabReviewed || [];
    const adding = !currentList.includes(word);
    const updated = adding
      ? [...currentList, word]
      : currentList.filter((w) => w !== word);
    updateStudentLessonProgress(activeStudent.id, currentLesson.id, {
      vocabReviewed: updated,
    });
    if (adding) {
      awardStudentXpAndBadges(
        activeStudent.id,
        10,
        updated.length >= 5 ? ['vocab_master'] : []
      );
      triggerXpToast(10, `Word "${word}" explained!`);
    }
  };

  // Check Mini Practice Answers
  const handleCheckMiniPractice = () => {
    setMiniChecked(true);
    let correct = 0;
    currentLesson.miniPractice.forEach((item, idx) => {
      const userVal = (miniInputs[idx] || '').trim().toLowerCase();
      if (userVal === item.answer.toLowerCase()) correct++;
    });
    const score = Math.round(
      (correct / currentLesson.miniPractice.length) * 100
    );
    updateStudentLessonProgress(activeStudent.id, currentLesson.id, {
      miniPracticeScore: score,
    });
    if (score > 0) {
      const xpGain = score === 100 ? 30 : 15;
      awardStudentXpAndBadges(activeStudent.id, xpGain);
      triggerXpToast(xpGain, `Mini Practice: ${score}%`);
    }
  };

  // Submit Listening Comprehension
  const handleSubmitListening = () => {
    setListeningSubmitted(true);
    let correct = 0;
    currentLesson.audio.questions.forEach((q, idx) => {
      if (listeningAnswers[idx] === q.correctIndex) correct++;
    });
    const score = Math.round(
      (correct / currentLesson.audio.questions.length) * 100
    );
    updateStudentLessonProgress(activeStudent.id, currentLesson.id, {
      listeningScore: score,
    });
    if (score > 0) {
      const xpGain = score === 100 ? 40 : 20;
      awardStudentXpAndBadges(
        activeStudent.id,
        xpGain,
        score === 100 ? ['sharp_ear'] : []
      );
      triggerXpToast(xpGain, `Listening Quiz: ${score}%`);
    }
  };

  // Complete Current Lesson & Award 100 XP Bonus
  const handleCompleteLesson = () => {
    const generatedSpeech = currentLesson.finalTask.template(finalTaskValues);
    const todayStr = new Date().toISOString().split('T')[0];
    const alreadyDone = currentProgress.status === 'completed';

    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== activeStudent.id) return stu;
        const curr = stu.progress[currentLesson.id] || {};
        const nextUnlockedLesson = LESSONS.find(
          (l) =>
            l.id > currentLesson.id && isLessonUnlockedForStudent(stu, l.id)
        );
        const updatedProgress = {
          ...stu.progress,
          [currentLesson.id]: {
            ...curr,
            status: 'completed',
            unlocked: true,
            finalTaskText: generatedSpeech,
            completedDate: todayStr,
          },
        };
        const totalCompleted = Object.values(updatedProgress).filter(
          (p) => p.status === 'completed'
        ).length;
        const badgesSet = new Set(stu.badges || []);
        if (totalCompleted >= 3) badgesSet.add('lesson_champ');

        return {
          ...stu,
          xp: alreadyDone ? stu.xp : (stu.xp || 0) + 100,
          streak: alreadyDone ? stu.streak : (stu.streak || 1) + 1,
          badges: Array.from(badgesSet),
          activeLessonId: nextUnlockedLesson
            ? nextUnlockedLesson.id
            : currentLesson.id,
          progress: updatedProgress,
        };
      })
    );

    if (!alreadyDone) {
      triggerXpToast(100, `Lesson ${currentLesson.levelNumber} Completed!`);
    }
  };

  // Add a New Student in Teacher Dashboard
  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    const startingLesson =
      LESSONS.find((l) => l.level === newStudentLevel)?.id || 1;
    const generatedPin =
      newStudentPin.trim() ||
      `${newStudentName.trim().split(' ')[0].toLowerCase()}123`;
    const newStu = {
      id: `stu-${Date.now()}`,
      name: newStudentName.trim(),
      accessCode: generatedPin,
      targetLevel: newStudentLevel,
      goal: newStudentGoal.trim() || 'General English Conversation',
      activeLessonId: startingLesson,
      xp: 0,
      streak: 1,
      badges: [],
      progress: createInitialProgress([], [startingLesson]),
      audioSubmissions: [],
    };
    setStudents((prev) => [...prev, newStu]);
    setSelectedStudentId(newStu.id);
    setSelectedLevelFilter(newStudentLevel);
    setCurrentLessonId(startingLesson);
    setNewStudentName('');
    setNewStudentPin('');
    setShowAddStudentModal(false);
  };

  // Handle Student Login Form
  const handleStudentLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    const query = loginStudentNameOrCode.trim().toLowerCase();
    const pin = loginStudentPin.trim().toLowerCase();
    if (!query || !pin) {
      setLoginError('Please enter your name and access code.');
      return;
    }
    const matched = students.find(
      (s) =>
        s.name.toLowerCase() === query || s.name.toLowerCase().includes(query)
    );
    if (!matched) {
      setLoginError(
        'Student not found. Please check your name or ask Teacher Bruno.'
      );
      return;
    }
    if ((matched.accessCode || '').toLowerCase() !== pin) {
      setLoginError(
        'Incorrect access code. Please try again or ask Teacher Bruno.'
      );
      return;
    }
    setSelectedStudentId(matched.id);
    const activeLes =
      LESSONS.find((l) => l.id === matched.activeLessonId) || LESSONS[0];
    setSelectedLevelFilter(activeLes.level);
    setCurrentLessonId(activeLes.id);
    setActiveTab('warmup');
    setAuthSession('student');
    setLoginStudentNameOrCode('');
    setLoginStudentPin('');
  };

  // Handle Teacher Login Form
  const handleTeacherLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    if (loginTeacherPassword.trim() !== teacherPassword) {
      setLoginError('Incorrect Teacher Bruno password.');
      return;
    }
    setAuthSession('teacher');
    setLoginTeacherPassword('');
  };

  // Logout Handler
  const handleLogout = () => {
    stopCurrentTtsAudio();
    setAuthSession('landing');
    setLoginError('');
  };

  // Delete a Student from Teacher Dashboard
  const handleConfirmDeleteStudent = () => {
    if (!studentToDelete) return;
    setStudents((prev) => {
      const remaining = prev.filter((s) => s.id !== studentToDelete.id);
      if (remaining.length > 0 && selectedStudentId === studentToDelete.id) {
        setSelectedStudentId(remaining[0].id);
        setCurrentLessonId(remaining[0].activeLessonId);
      }
      return remaining;
    });
    setStudentToDelete(null);
  };

  // Calculate overall student progress percentage across all 50 lessons
  const getStudentCompletionStats = (student) => {
    const completedCount = Object.values(student.progress).filter(
      (p) => p.status === 'completed'
    ).length;
    const percent = Math.round((completedCount / LESSONS.length) * 100);
    return { completedCount, percent };
  };

  // Matching Activity Handler
  const handleMatchClick = (side, itemValue, pairId) => {
    if (matchedPairs[pairId]) return;
    if (side === 'left') {
      setMatchSelectedLeft({ pairId, value: itemValue });
    } else if (side === 'right' && matchSelectedLeft) {
      if (matchSelectedLeft.pairId === pairId) {
        setMatchedPairs((prev) => ({ ...prev, [pairId]: true }));
        setMatchSelectedLeft(null);
        awardStudentXpAndBadges(activeStudent.id, 5);
      } else {
        setMatchSelectedLeft(null);
      }
    }
  };

  const activeWarmupQuestion =
    currentLesson.warmUp[selectedWarmupIdx] || currentLesson.warmUp[0];
  const activeVocabItem =
    currentLesson.vocabulary[selectedVocabIdx] || currentLesson.vocabulary[0];
  const activeExpressionSentence =
    currentLesson.expressions[selectedExpressionIdx] ||
    currentLesson.expressions[0];
  const activeDiscussionQuestion =
    currentLesson.speakingDiscussion[selectedSpeakingQuestionIdx] ||
    currentLesson.speakingDiscussion[0];
  const activePreListeningQuestion =
    currentLesson.preListening[selectedPreListeningIdx] ||
    currentLesson.preListening[0];
  const activeCheckingItem =
    currentLesson.audio.checkingQuestions[selectedCheckingIdx] ||
    currentLesson.audio.checkingQuestions[0];

  const totalAudioReviewsCount = students.reduce(
    (sum, s) => sum + (s.audioSubmissions?.length || 0),
    0
  );

  const studentRankInfo = getRankForXp(activeStudent.xp || 0);
  const leaderboardStudents = [...students].sort(
    (a, b) => (b.xp || 0) - (a.xp || 0)
  );

  // ============================================================================
  // FRONT PAGE & DUAL LOGIN PORTAL (STUDENT LOGIN & TEACHER LOGIN)
  // ============================================================================
  if (authSession === 'landing') {
    return (
      <div className="min-h-screen bg-[#0D2558] text-white font-sans flex flex-col justify-between relative overflow-hidden">
        {/* Decorative Organic Yellow Brand Waves */}
        <svg
          className="absolute right-0 bottom-0 w-full h-72 sm:h-96 pointer-events-none"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path
            d="M0 320 C340 270, 520 295, 780 185 C1020 85, 1210 145, 1440 20 L1440 320 Z"
            fill="#FACC15"
            fillOpacity="0.18"
          />
          <path
            d="M280 320 C560 285, 740 305, 980 205 C1180 120, 1320 155, 1440 65 L1440 320 Z"
            fill="#FACC15"
            fillOpacity="0.95"
          />
        </svg>

        {/* Top Minimal Brand Bar */}
        <header className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#091A3E] border border-white/15 flex items-center justify-center shadow-lg">
              <TeacherBrunoLogo className="w-10 h-10 text-white" />
            </div>
            <div>
              <span className="font-black tracking-wider text-lg sm:text-xl uppercase block leading-none">
                TEACHER BRUNO
              </span>
              <span className="text-xs text-yellow-300 font-semibold">
                English Conversation Academy
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-full text-xs font-bold text-blue-100">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>CEFR A1 • A2 • B1 • B2 • C1</span>
          </div>
        </header>

        {/* Main Hero & Dual Login Card */}
        <main className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Side: Welcome Front Page Hero */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-yellow-400 text-[#0D2558] text-xs font-black uppercase tracking-wider shadow-sm">
              <Mic className="w-3.5 h-3.5" /> Interactive Speaking & Listening
              Platform
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
              Speak English with{' '}
              <span className="text-yellow-300 underline decoration-yellow-400/50 underline-offset-8">
                Confidence
              </span>{' '}
              Every Single Week.
            </h1>

            <p className="text-sm sm:text-lg text-blue-100 max-w-xl leading-relaxed">
              Welcome to{' '}
              <strong className="text-white">
                Teacher Bruno's Conversation Portal
              </strong>
              . Practice real-life English across 50 guided lessons, listen to
              natural human voices, record your answers, get instant AI speaking
              feedback, and earn XP badges!
            </p>

            {/* Feature Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 max-w-2xl">
              <div className="bg-[#091A3E]/85 border border-white/15 rounded-2xl p-4">
                <div className="w-9 h-9 rounded-xl bg-yellow-400/20 text-yellow-300 flex items-center justify-center mb-2.5">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-sm text-white">
                  50 Structured Lessons
                </h3>
                <p className="text-xs text-blue-200 mt-1">
                  Complete A1 to C1 roadmap unlocked weekly by Teacher Bruno.
                </p>
              </div>

              <div className="bg-[#091A3E]/85 border border-white/15 rounded-2xl p-4">
                <div className="w-9 h-9 rounded-xl bg-yellow-400/20 text-yellow-300 flex items-center justify-center mb-2.5">
                  <Mic className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-sm text-white">
                  Voice & AI Grader
                </h3>
                <p className="text-xs text-blue-200 mt-1">
                  Record answers, get pronunciation scores, and send audio
                  directly to your teacher.
                </p>
              </div>

              <div className="bg-[#091A3E]/85 border border-white/15 rounded-2xl p-4">
                <div className="w-9 h-9 rounded-xl bg-yellow-400/20 text-yellow-300 flex items-center justify-center mb-2.5">
                  <Trophy className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-sm text-white">
                  XP, Ranks & Streaks
                </h3>
                <p className="text-xs text-blue-200 mt-1">
                  Level up from Starter Explorer to Global Communicator as you
                  practice.
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Student & Teacher Dual Login Card */}
          <div className="lg:col-span-5">
            <div className="bg-white text-slate-800 rounded-3xl shadow-2xl border-4 border-yellow-400 p-6 sm:p-8 space-y-6">
              {/* Role Switcher Tabs */}
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setLoginRoleTab('student');
                    setLoginError('');
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
                    loginRoleTab === 'student'
                      ? 'bg-[#0D2558] text-yellow-300 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserCheck className="w-4 h-4" /> Student Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginRoleTab('teacher');
                    setLoginError('');
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
                    loginRoleTab === 'teacher'
                      ? 'bg-[#0D2558] text-yellow-300 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <KeyRound className="w-4 h-4" /> Teacher Login
                </button>
              </div>

              {loginError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                  {loginError}
                </div>
              )}

              {/* STUDENT LOGIN FORM */}
              {loginRoleTab === 'student' ? (
                <form onSubmit={handleStudentLogin} className="space-y-4">
                  <div>
                    <h2 className="text-xl font-black text-[#0D2558]">
                      Student Portal
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Enter your name and personal access code to open your
                      unlocked lessons.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Student Name
                    </label>
                    <input
                      type="text"
                      required
                      value={loginStudentNameOrCode}
                      onChange={(e) =>
                        setLoginStudentNameOrCode(e.target.value)
                      }
                      placeholder="e.g., Carla Mendes"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2558]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Personal Access Code
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswordInput ? 'text' : 'password'}
                        required
                        value={loginStudentPin}
                        onChange={(e) => setLoginStudentPin(e.target.value)}
                        placeholder="Enter your access code"
                        className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2558]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswordInput(!showPasswordInput)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      >
                        {showPasswordInput ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-xl bg-[#0D2558] hover:bg-[#173b85] text-yellow-300 font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Enter My Classroom</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                /* TEACHER BRUNO LOGIN FORM */
                <form onSubmit={handleTeacherLogin} className="space-y-4">
                  <div>
                    <h2 className="text-xl font-black text-[#0D2558]">
                      Teacher Bruno Login
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Manage students, open or lock lessons (A1–C1), and review
                      student voice recordings.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Teacher Admin Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPasswordInput ? 'text' : 'password'}
                        required
                        value={loginTeacherPassword}
                        onChange={(e) =>
                          setLoginTeacherPassword(e.target.value)
                        }
                        placeholder="Enter Teacher Bruno password"
                        className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2558]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswordInput(!showPasswordInput)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      >
                        {showPasswordInput ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-[#0D2558] font-black text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>Access Teacher Dashboard</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0D2558] sm:text-blue-100 font-semibold">
          <span>
            © {new Date().getFullYear()} Teacher Bruno • English Conversation
            Academy
          </span>
          <span className="bg-[#0D2558]/90 text-yellow-300 px-3 py-1 rounded-full">
            50 Conversation Lessons • AI Speech Coach
          </span>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-800 font-sans flex flex-col">
      {/* FLOATING XP REWARD TOAST */}
      {xpToast && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce bg-[#0D2558] text-white border-2 border-yellow-400 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-yellow-400 text-[#0D2558] font-extrabold flex items-center justify-center text-sm">
            +{xpToast.points}
          </div>
          <div>
            <p className="text-xs font-extrabold text-yellow-300 uppercase tracking-wider">
              XP Earned!
            </p>
            <p className="text-xs font-medium text-white">{xpToast.label}</p>
          </div>
        </div>
      )}

      {/* =====================================================================
          TEACHER BRUNO SIGNATURE HEADER (NAVY BLUE #0D2558 + GOLD WAVE #FACC15)
      ====================================================================== */}
      <header className="sticky top-0 z-30 bg-[#0D2558] text-white shadow-md overflow-hidden border-b-4 border-yellow-400">
        {/* Decorative Organic Gold Wave Accent matching Teacher Bruno's Visual Identity */}
        <svg
          className="absolute right-0 bottom-0 h-full w-1/2 max-w-xl pointer-events-none opacity-95"
          viewBox="0 0 600 120"
          preserveAspectRatio="none"
        >
          <path
            d="M120 120 C210 95, 250 110, 330 65 C400 25, 450 55, 515 10 C545 -8, 580 0, 600 0 L600 120 Z"
            fill="#FACC15"
            fillOpacity="0.16"
          />
          <path
            d="M220 120 C295 102, 340 115, 415 72 C480 35, 530 52, 600 15 L600 120 Z"
            fill="#FACC15"
            fillOpacity="0.28"
          />
        </svg>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo & Wordmark */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#091A3E] border border-white/15 text-white flex items-center justify-center shadow-inner shrink-0">
              <TeacherBrunoLogo className="w-9 h-9 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black tracking-wide text-base sm:text-lg text-white uppercase leading-none">
                  TEACHER BRUNO
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-yellow-400 text-[#0D2558]">
                  A1 • A2 • B1 • B2 • C1 (50 Lessons)
                </span>
              </div>
              <p className="text-xs text-blue-200 mt-0.5">
                {authSession === 'teacher'
                  ? 'Teacher Control & Progression Dashboard'
                  : `Student Classroom • ${activeStudent.name}`}
              </p>
            </div>
          </div>

          {/* Center Controls: Student Selector (Teacher only), Gamification Pill & Voice Selector */}
          <div className="flex flex-wrap items-center gap-2">
            {authSession === 'teacher' ? (
              <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/15">
                <span className="text-xs font-medium text-blue-200">
                  Viewing Student:
                </span>
                <select
                  value={selectedStudentId}
                  onChange={(e) => {
                    const stu = students.find((s) => s.id === e.target.value);
                    setSelectedStudentId(e.target.value);
                    if (stu) {
                      const activeLes =
                        LESSONS.find((l) => l.id === stu.activeLessonId) ||
                        LESSONS[0];
                      setSelectedLevelFilter(activeLes.level);
                      setCurrentLessonId(activeLes.id);
                    }
                  }}
                  className="bg-transparent text-xs sm:text-sm font-bold text-white focus:outline-none cursor-pointer"
                  aria-label="Select Student"
                >
                  {students.map((stu) => (
                    <option
                      key={stu.id}
                      value={stu.id}
                      className="text-slate-900"
                    >
                      {stu.name} ({stu.xp || 0} XP)
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/15">
                <UserCheck className="w-3.5 h-3.5 text-yellow-300" />
                <span className="text-xs sm:text-sm font-bold text-white">
                  {activeStudent.name}
                </span>
              </div>
            )}

            {/* Quick Streak & XP Pill */}
            <div className="hidden sm:flex items-center gap-2 bg-[#091A3E] px-3 py-1.5 rounded-xl border border-yellow-400/40 text-xs font-extrabold">
              <span
                className="flex items-center gap-1 text-orange-400"
                title="Daily Streak"
              >
                <Flame className="w-3.5 h-3.5 fill-current" />{' '}
                {activeStudent.streak || 1}d
              </span>
              <span className="text-white/25">|</span>
              <span
                className="flex items-center gap-1 text-yellow-300"
                title="Total XP"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />{' '}
                {activeStudent.xp || 0} XP
              </span>
            </div>

            {/* Natural Human Voice Selector */}
            <div className="hidden lg:flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
              <Volume2 className="w-3.5 h-3.5 text-yellow-300" />
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
                aria-label="Select Natural Human Voice"
              >
                {TTS_VOICES.map((v) => (
                  <option key={v.id} value={v.id} className="text-slate-900">
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Role-Based Navigation & Log Out */}
          <div className="flex items-center gap-2">
            {authSession === 'teacher' && (
              <button
                onClick={() => {
                  setNewTeacherPassDraft(teacherPassword);
                  setShowChangePassModal(true);
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-yellow-300 border border-white/15 transition-colors"
                title="Change Teacher Admin Password"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Admin PIN</span>
              </button>
            )}

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-[#0D2558] text-xs sm:text-sm font-extrabold shadow-xs transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          MODE 1: STUDENT INTERACTIVE LESSON WORKSPACE
      ====================================================================== */}
      {authSession === 'student' ? (
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT SIDEBAR: GAMIFICATION CARD + CEFR LEVEL TABS + LESSON ROADMAP */}
          <aside className="lg:col-span-3 space-y-4">
            {/* Student Gamification & Rank Card */}
            <div className="bg-gradient-to-br from-[#0D2558] to-[#16387d] text-white rounded-2xl p-4 shadow-sm border border-[#0D2558] space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-yellow-400 text-[#0D2558]">
                  {studentRankInfo.current.icon} {studentRankInfo.current.title}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-300">
                  <Flame className="w-4 h-4 fill-current" />{' '}
                  {activeStudent.streak || 1} Day Streak
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-yellow-300">
                    {activeStudent.xp || 0} XP
                  </span>
                  <span className="text-blue-200">
                    {studentRankInfo.next
                      ? `Next: ${studentRankInfo.next.title} (${studentRankInfo.next.minXp} XP)`
                      : 'Max Rank Reached!'}
                  </span>
                </div>
                <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-400 rounded-full transition-all duration-500"
                    style={{ width: `${studentRankInfo.progressToNext}%` }}
                  />
                </div>
              </div>

              {/* Mini Badges Shelf */}
              <div className="pt-2 border-t border-white/10">
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200 mb-1.5">
                  Earned Badges ({(activeStudent.badges || []).length}/
                  {BADGES_CATALOG.length})
                </p>
                <div className="grid grid-cols-6 gap-1">
                  {BADGES_CATALOG.map((badge) => {
                    const unlocked = (activeStudent.badges || []).includes(
                      badge.id
                    );
                    return (
                      <div
                        key={badge.id}
                        title={`${badge.name}: ${badge.desc}${
                          unlocked ? ' (Unlocked!)' : ' (Locked)'
                        }`}
                        className={`h-8 rounded-lg flex items-center justify-center text-sm border transition-all ${
                          unlocked
                            ? 'bg-yellow-400/20 border-yellow-400 text-white shadow-2xs'
                            : 'bg-white/5 border-white/10 opacity-35 grayscale'
                        }`}
                      >
                        {badge.icon}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 50-Lesson Course Navigator (Filtered by CEFR Level A1 / A2 / B1 / B2 / C1) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Course Levels (50 Lessons)
                </span>
                <span className="text-xs font-extrabold text-[#0D2558]">
                  {getStudentCompletionStats(activeStudent).completedCount}/50
                  Done
                </span>
              </div>

              {/* Level Pill Switcher: A1 | A2 | B1 | B2 | C1 */}
              <div className="grid grid-cols-5 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 mb-3">
                {LEVELS.map((lvl) => {
                  const lvlLessons = LESSONS.filter((l) => l.level === lvl);
                  const unlockedInLvl = lvlLessons.filter((l) =>
                    isLessonUnlockedForStudent(activeStudent, l.id)
                  ).length;
                  const isActiveLvl = selectedLevelFilter === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setSelectedLevelFilter(lvl);
                        const targetId = getFirstUnlockedLessonInLevel(
                          activeStudent,
                          lvl
                        );
                        setCurrentLessonId(targetId);
                        setActiveTab('warmup');
                      }}
                      className={`py-1.5 rounded-lg text-xs font-extrabold transition-all flex flex-col items-center ${
                        isActiveLvl
                          ? 'bg-[#0D2558] text-yellow-300 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span>{lvl}</span>
                      <span className="text-[9px] opacity-80">
                        {unlockedInLvl}/10
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Lessons List for Selected Level */}
              <div className="space-y-1.5 max-h-[52vh] overflow-y-auto pr-1">
                {levelFilteredLessons.map((lesson) => {
                  const prog = activeStudent.progress[lesson.id];
                  const isUnlocked = isLessonUnlockedForStudent(
                    activeStudent,
                    lesson.id
                  );
                  const isCompleted = prog?.status === 'completed';
                  const isCurrent = lesson.id === currentLesson.id;

                  return (
                    <button
                      key={lesson.id}
                      disabled={!isUnlocked}
                      onClick={() => {
                        if (!isUnlocked) return;
                        setCurrentLessonId(lesson.id);
                        setActiveTab('warmup');
                      }}
                      title={
                        isUnlocked
                          ? `${lesson.level} Lesson ${lesson.levelNumber}: ${lesson.title}`
                          : 'Locked — Ask Teacher Bruno to open this lesson for you'
                      }
                      className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-all border ${
                        !isUnlocked
                          ? 'bg-slate-50/80 border-slate-100 text-slate-400 cursor-not-allowed opacity-70'
                          : isCurrent
                          ? 'bg-[#0D2558]/5 border-[#0D2558] text-[#0D2558] shadow-2xs'
                          : 'bg-white border-transparent hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          !isUnlocked
                            ? 'bg-slate-200/80 text-slate-400'
                            : isCompleted
                            ? 'bg-emerald-100 text-emerald-700'
                            : isCurrent
                            ? 'bg-[#0D2558] text-yellow-300'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {!isUnlocked ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : isCompleted ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          lesson.levelNumber
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold truncate">
                          {lesson.title}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {!isUnlocked
                            ? 'Locked by Teacher'
                            : isCompleted
                            ? 'Completed (+100 XP)'
                            : 'Open to Practice'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-400 flex items-center gap-1.5">
                <Lock className="w-3 h-3 shrink-0" />
                <span>Teacher Bruno unlocks lessons for your level.</span>
              </p>
            </div>
          </aside>

          {/* MAIN LESSON CONTENT AREA */}
          <main className="lg:col-span-9 space-y-5">
            {!isCurrentLessonUnlocked ? (
              /* LOCKED LEVEL / LESSON NOTICE */
              <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-10 text-center space-y-4 shadow-xs">
                <div className="w-16 h-16 rounded-2xl bg-[#0D2558]/10 text-[#0D2558] flex items-center justify-center mx-auto">
                  <Lock className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {selectedLevelFilter} Lessons Are Currently Locked for{' '}
                  {activeStudent.name}
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Teacher Bruno opens each lesson when you are ready for that
                  level or week. Ask Teacher Bruno to unlock{' '}
                  <strong>{selectedLevelFilter}</strong> in the Teacher Panel!
                </p>
              </div>
            ) : (
              <>
                {/* Lesson Banner Card */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-extrabold bg-[#0D2558] text-yellow-300">
                          <LessonIcon
                            name={currentLesson.iconName}
                            className="w-3.5 h-3.5"
                          />
                          {currentLesson.level} • LESSON{' '}
                          {currentLesson.levelNumber}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600">
                          {currentLesson.skillFocus}
                        </span>
                        {currentProgress.status === 'completed' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                          </span>
                        )}
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        {currentLesson.title}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        <strong className="text-slate-800">Goal:</strong>{' '}
                        {currentLesson.goal}
                      </p>
                    </div>

                    {/* Voice Pace Control */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200 text-xs">
                        <button
                          onClick={() => setAudioRate(0.75)}
                          className={`px-2.5 py-1 rounded-lg font-bold ${
                            audioRate === 0.75
                              ? 'bg-[#0D2558] text-yellow-300 shadow-2xs'
                              : 'text-slate-600'
                          }`}
                          title="Slow Clear Speed"
                        >
                          🐢 Slow
                        </button>
                        <button
                          onClick={() => setAudioRate(1.0)}
                          className={`px-2.5 py-1 rounded-lg font-bold ${
                            audioRate === 1.0
                              ? 'bg-[#0D2558] text-yellow-300 shadow-2xs'
                              : 'text-slate-600'
                          }`}
                          title="Natural Speed"
                        >
                          🎙️ Natural
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Step-by-Step Lesson Navigation Tabs */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                    {[
                      { id: 'warmup', label: '1. Warm-up & Vocab' },
                      {
                        id: 'expressions',
                        label: '2. Expressions & Mini Practice',
                      },
                      { id: 'listening', label: '3. Listening Task' },
                      { id: 'practice', label: '4. Interactive Practice' },
                      {
                        id: 'speaking',
                        label: '5. Speaking Studio & AI Grader',
                      },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                          activeTab === tab.id
                            ? 'bg-[#0D2558] text-yellow-300 shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* =================================================================
                    TAB 1: WARM-UP (WITH AUDIO RECORDER) & KEY VOCABULARY (WORD-ONLY + AUDIO DEFINITION)
                ================================================================== */}
                {activeTab === 'warmup' && (
                  <div className="space-y-5">
                    {/* 1. Warm-Up Discussion + Embedded Audio Recorder */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-amber-500" />
                            1. Warm-Up Discussion
                          </h3>
                          <span className="text-xs font-extrabold text-[#0D2558] bg-yellow-300 px-2.5 py-1 rounded-full">
                            Listen & Record Your Answer
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Select a question below, listen to the question, and
                          record your spoken answer to send to Teacher Bruno.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {currentLesson.warmUp.map((q, idx) => {
                          const isSelected = selectedWarmupIdx === idx;
                          const isThisSpeaking = speakingTextId === `wu-${idx}`;
                          return (
                            <div
                              key={idx}
                              onClick={() => setSelectedWarmupIdx(idx)}
                              className={`p-3.5 rounded-xl border-2 cursor-pointer flex items-center justify-between gap-3 transition-all ${
                                isSelected
                                  ? 'bg-yellow-50 border-yellow-400 shadow-2xs'
                                  : 'bg-slate-50 border-slate-200/80 hover:border-yellow-300'
                              }`}
                            >
                              <div className="flex items-start gap-2.5">
                                <span
                                  className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                                    isSelected
                                      ? 'bg-[#0D2558] text-yellow-300'
                                      : 'bg-yellow-200 text-[#0D2558]'
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                <p className="text-sm font-semibold text-slate-800">
                                  {q}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedWarmupIdx(idx);
                                  speakText(q, `wu-${idx}`);
                                }}
                                className={`p-2 rounded-lg transition-colors shrink-0 ${
                                  isThisSpeaking
                                    ? 'bg-[#0D2558] text-yellow-300'
                                    : 'bg-white text-slate-500 hover:text-[#0D2558] border border-slate-200'
                                }`}
                                title="Listen to question"
                                aria-label="Listen to question"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Embedded Speaking Recorder for the Selected Warm-up Question */}
                      <div className="pt-2">
                        <SpeakingRecorderCard
                          lesson={currentLesson}
                          taskType="Warm-Up Discussion"
                          promptAsked={activeWarmupQuestion}
                          hearButtonLabel="Hear Question"
                          suggestedExample={null}
                          evaluationContext={`${currentLesson.level} Warm-Up Discussion question from "${currentLesson.title}": "${activeWarmupQuestion}". Check if the student answers in a clear, complete ${currentLesson.level} sentence.`}
                          studentName={activeStudent.name}
                          onSaveSubmission={handleSaveAudioSubmission}
                          onSpeakText={speakText}
                          speakingTextId={speakingTextId}
                        />
                      </div>
                    </section>

                    {/* 2. Key Vocabulary (Word Only — Student Records Audio Definition) */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-[#0D2558]" />
                            2. Key Vocabulary (Explain What Each Word Means)
                          </h3>
                          <p className="text-xs text-slate-500">
                            Select a word below, say its definition in English
                            in your own words, and send your recording to
                            Teacher Bruno.
                          </p>
                        </div>
                        <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#0D2558] text-yellow-300">
                          {(currentProgress.vocabReviewed || []).length}/
                          {currentLesson.vocabulary.length} Explained
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {currentLesson.vocabulary.map((item, idx) => {
                          const reviewed = (
                            currentProgress.vocabReviewed || []
                          ).includes(item.word);
                          const isSelected = selectedVocabIdx === idx;
                          const isWordSpeaking =
                            speakingTextId === `vocab-${idx}`;
                          const hasRecordedDef = (
                            activeStudent.audioSubmissions || []
                          ).some(
                            (s) =>
                              s.lessonId === currentLesson.id &&
                              s.taskType === 'Key Vocabulary Definition' &&
                              s.promptAsked
                                .toLowerCase()
                                .includes(`"${item.word.toLowerCase()}"`)
                          );

                          return (
                            <div
                              key={item.word}
                              onClick={() => setSelectedVocabIdx(idx)}
                              className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                                isSelected
                                  ? 'bg-[#0D2558]/[0.04] border-[#0D2558] shadow-xs'
                                  : reviewed
                                  ? 'bg-emerald-50/50 border-emerald-200'
                                  : 'bg-white border-slate-200 hover:border-[#0D2558]/40'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <span className="text-2xl">{item.emoji}</span>
                                  <div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <h4 className="font-extrabold text-base text-slate-900">
                                        {item.word}
                                      </h4>
                                      {hasRecordedDef && (
                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-yellow-300 text-[#0D2558]">
                                          🎙️ Graded
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                      Click to record what this word means
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleVocabReviewed(item.word);
                                  }}
                                  className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                                    reviewed
                                      ? 'bg-emerald-600 border-emerald-600 text-white'
                                      : 'border-slate-300 text-transparent hover:border-emerald-500'
                                  }`}
                                  title="Mark word explained (+10 XP)"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    speakText(item.word, `vocab-${idx}`);
                                  }}
                                  className={`flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-bold py-1.5 px-2.5 rounded-lg transition-colors ${
                                    isWordSpeaking
                                      ? 'bg-[#0D2558] text-yellow-300'
                                      : 'bg-slate-100 text-slate-700 hover:bg-yellow-100 hover:text-[#0D2558]'
                                  }`}
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                  {isWordSpeaking ? 'Playing...' : 'Hear Word'}
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedVocabIdx(idx);
                                    vocabRecorderRef.current?.scrollIntoView({
                                      behavior: 'smooth',
                                      block: 'nearest',
                                    });
                                  }}
                                  className={`inline-flex items-center justify-center gap-1 text-xs font-bold py-1.5 px-2.5 rounded-lg transition-colors ${
                                    isSelected
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                  }`}
                                  title="Record the definition of this word"
                                >
                                  <Mic className="w-3.5 h-3.5" />
                                  Define
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Embedded Recorder for Explaining the Selected Vocabulary Word's Meaning */}
                      <div ref={vocabRecorderRef} className="pt-2">
                        <SpeakingRecorderCard
                          lesson={currentLesson}
                          taskType="Key Vocabulary Definition"
                          promptAsked={`Explain what "${activeVocabItem.word}" means in English.`}
                          speakPromptText={`What does ${activeVocabItem.word} mean?`}
                          hearButtonLabel="Hear Word Prompt"
                          suggestedExample={null}
                          evaluationContext={`The student must explain the meaning/definition of the vocabulary word "${activeVocabItem.word}" (Target definition: "${activeVocabItem.meaning}"). Check if they accurately explain what the word means in English.`}
                          studentName={activeStudent.name}
                          onSaveSubmission={handleSaveAudioSubmission}
                          onSpeakText={speakText}
                          speakingTextId={speakingTextId}
                        />
                      </div>
                    </section>

                    <div className="flex justify-end">
                      <button
                        onClick={() => setActiveTab('expressions')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D2558] hover:bg-[#173b85] text-yellow-300 text-sm font-bold shadow-xs"
                      >
                        Next: Useful Expressions{' '}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* =================================================================
                    TAB 2: USEFUL EXPRESSIONS (LISTEN & SEND AUDIO) & MINI PRACTICE
                ================================================================== */}
                {activeTab === 'expressions' && (
                  <div className="space-y-5">
                    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-lg font-bold text-slate-900">
                            3. Useful Expressions (Listen & Record Yourself)
                          </h3>
                          <span className="text-xs font-extrabold text-[#0D2558] bg-yellow-300 px-2.5 py-1 rounded-full">
                            Listen & Speak Practice
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Read the sentence, click <strong>Listen</strong> to
                          hear how it sounds, and click <strong>Record</strong>{' '}
                          to send your pronunciation to Teacher Bruno.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {currentLesson.expressions.map((expr, idx) => {
                          const isSelected = selectedExpressionIdx === idx;
                          const isPlayingThis =
                            speakingTextId === `expr-${idx}`;
                          const hasRecordedExpr = (
                            activeStudent.audioSubmissions || []
                          ).some(
                            (s) =>
                              s.lessonId === currentLesson.id &&
                              s.taskType ===
                                'Useful Expression Pronunciation' &&
                              s.promptAsked === expr
                          );

                          return (
                            <div
                              key={idx}
                              onClick={() => setSelectedExpressionIdx(idx)}
                              className={`p-3.5 rounded-xl border-2 cursor-pointer flex items-center justify-between gap-2.5 transition-all ${
                                isSelected
                                  ? 'bg-[#0D2558]/[0.04] border-[#0D2558] shadow-2xs'
                                  : 'bg-slate-50 border-slate-200 hover:border-[#0D2558]/40'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-slate-800">
                                  “{expr}”
                                </p>
                                {hasRecordedExpr && (
                                  <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                    ✓ Recorded & Graded
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    speakText(expr, `expr-${idx}`);
                                  }}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                    isPlayingThis
                                      ? 'bg-[#0D2558] text-yellow-300'
                                      : 'bg-white border border-slate-200 text-[#0D2558] hover:bg-yellow-50'
                                  }`}
                                  title="Listen to sentence"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                  Listen
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedExpressionIdx(idx);
                                    exprRecorderRef.current?.scrollIntoView({
                                      behavior: 'smooth',
                                      block: 'nearest',
                                    });
                                  }}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                    isSelected
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                  }`}
                                  title="Record yourself saying this sentence"
                                >
                                  <Mic className="w-3.5 h-3.5" />
                                  Record
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Embedded Recorder for Saying the Selected Useful Expression */}
                      <div ref={exprRecorderRef} className="pt-2">
                        <SpeakingRecorderCard
                          lesson={currentLesson}
                          taskType="Useful Expression Pronunciation"
                          promptAsked={activeExpressionSentence}
                          speakPromptText={activeExpressionSentence}
                          hearButtonLabel="Hear Sentence"
                          suggestedExample={activeExpressionSentence}
                          evaluationContext={`The student is practicing reading and pronouncing the useful ${currentLesson.level} expression: "${activeExpressionSentence}". Check accuracy, word clarity, and natural rhythm.`}
                          studentName={activeStudent.name}
                          onSaveSubmission={handleSaveAudioSubmission}
                          onSpeakText={speakText}
                          speakingTextId={speakingTextId}
                        />
                      </div>
                    </section>

                    {/* 4. Mini Practice (Fill in the Blanks) */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">
                            4. Mini Practice: Complete the Sentences
                          </h3>
                          <p className="text-xs text-slate-500">
                            Type the missing word from today's vocabulary and
                            check your answers (+30 XP for 100%).
                          </p>
                        </div>
                        {currentProgress.miniPracticeScore !== null && (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            Score: {currentProgress.miniPracticeScore}%
                          </span>
                        )}
                      </div>

                      <div className="space-y-3">
                        {currentLesson.miniPractice.map((item, idx) => {
                          const userVal = miniInputs[idx] || '';
                          const isCorrect =
                            userVal.trim().toLowerCase() ===
                            item.answer.toLowerCase();

                          return (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#0D2558] text-yellow-300 text-xs font-bold flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                <span className="text-sm font-medium text-slate-800">
                                  {item.prompt}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={userVal}
                                  onChange={(e) => {
                                    setMiniChecked(false);
                                    setMiniInputs((prev) => ({
                                      ...prev,
                                      [idx]: e.target.value,
                                    }));
                                  }}
                                  placeholder={`Hint: ${item.hint}`}
                                  className={`px-3 py-1.5 rounded-lg text-sm border bg-white focus:outline-none focus:ring-2 focus:ring-[#0D2558] ${
                                    miniChecked
                                      ? isCorrect
                                        ? 'border-emerald-500 bg-emerald-50/50 text-emerald-900'
                                        : 'border-rose-400 bg-rose-50/50 text-rose-900'
                                      : 'border-slate-300'
                                  }`}
                                />
                                {miniChecked && (
                                  <span className="text-xs font-bold">
                                    {isCorrect ? (
                                      <span className="text-emerald-600">
                                        ✓
                                      </span>
                                    ) : (
                                      <span className="text-rose-600">
                                        → {item.answer}
                                      </span>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 text-xs text-amber-900">
                          <strong>Remember:</strong> {currentLesson.rememberTip}
                        </div>
                        <button
                          onClick={handleCheckMiniPractice}
                          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-xs"
                        >
                          Check Answers
                        </button>
                      </div>
                    </section>

                    <div className="flex justify-between">
                      <button
                        onClick={() => setActiveTab('warmup')}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
                      >
                        <ChevronLeft className="w-4 h-4" /> Previous
                      </button>
                      <button
                        onClick={() => setActiveTab('listening')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D2558] hover:bg-[#173b85] text-yellow-300 text-sm font-bold shadow-xs"
                      >
                        Next: Listening Task{' '}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* =================================================================
                    TAB 3: PRE-LISTENING, AUDIO PLAYER & CHECKING UNDERSTANDING
                ================================================================== */}
                {activeTab === 'listening' && (
                  <div className="space-y-5">
                    {/* 5. Pre-Listening Discussion (Interactive Select + Record & AI Grade) */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-amber-500" />
                            5. Pre-Listening Discussion
                          </h3>
                          <span className="text-xs font-extrabold text-[#0D2558] bg-yellow-300 px-2.5 py-1 rounded-full">
                            Listen & Record Your Answer
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Select a pre-listening question below, hear it asked
                          aloud, and record your answer for AI grading and
                          Teacher Bruno's review.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {currentLesson.preListening.map((q, idx) => {
                          const isSelected = selectedPreListeningIdx === idx;
                          const isThisSpeaking =
                            speakingTextId === `pre-${idx}`;
                          const hasRecorded = (
                            activeStudent.audioSubmissions || []
                          ).some(
                            (s) =>
                              s.lessonId === currentLesson.id &&
                              s.taskType === 'Pre-Listening Discussion' &&
                              s.promptAsked === q
                          );

                          return (
                            <div
                              key={idx}
                              onClick={() => setSelectedPreListeningIdx(idx)}
                              className={`p-3.5 rounded-xl border-2 cursor-pointer flex items-center justify-between gap-3 transition-all ${
                                isSelected
                                  ? 'bg-yellow-50 border-yellow-400 shadow-2xs'
                                  : 'bg-slate-50 border-slate-200/80 hover:border-yellow-300'
                              }`}
                            >
                              <div className="flex items-start gap-2.5 min-w-0">
                                <span
                                  className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                                    isSelected
                                      ? 'bg-[#0D2558] text-yellow-300'
                                      : 'bg-yellow-200 text-[#0D2558]'
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-slate-800">
                                    {q}
                                  </p>
                                  {hasRecorded && (
                                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                      ✓ Recorded & Graded
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedPreListeningIdx(idx);
                                    speakText(q, `pre-${idx}`);
                                  }}
                                  className={`p-2 rounded-lg transition-colors ${
                                    isThisSpeaking
                                      ? 'bg-[#0D2558] text-yellow-300'
                                      : 'bg-white text-slate-500 hover:text-[#0D2558] border border-slate-200'
                                  }`}
                                  title="Listen to question"
                                >
                                  <Volume2 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedPreListeningIdx(idx);
                                    preListeningRecorderRef.current?.scrollIntoView(
                                      {
                                        behavior: 'smooth',
                                        block: 'nearest',
                                      }
                                    );
                                  }}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                    isSelected
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                  }`}
                                >
                                  <Mic className="w-3.5 h-3.5" /> Answer
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div ref={preListeningRecorderRef} className="pt-2">
                        <SpeakingRecorderCard
                          lesson={currentLesson}
                          taskType="Pre-Listening Discussion"
                          promptAsked={activePreListeningQuestion}
                          hearButtonLabel="Hear Question"
                          suggestedExample={null}
                          evaluationContext={`${currentLesson.level} Pre-Listening Discussion question from "${currentLesson.title}": "${activePreListeningQuestion}". Check if the student shares clear ideas in complete ${currentLesson.level} sentences.`}
                          studentName={activeStudent.name}
                          onSaveSubmission={handleSaveAudioSubmission}
                          onSpeakText={speakText}
                          speakingTextId={speakingTextId}
                        />
                      </div>
                    </section>

                    <section className="bg-gradient-to-br from-[#0D2558] via-[#133273] to-[#081738] text-white rounded-2xl p-5 sm:p-6 shadow-md border-b-4 border-yellow-400">
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-yellow-300">
                            6. Listening Task • Natural Human Voice (
                            {selectedVoice})
                          </span>
                          <h3 className="text-xl font-extrabold mt-0.5">
                            {currentLesson.audio.title}
                          </h3>
                          <p className="text-xs text-blue-200 mt-1">
                            {currentLesson.audio.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={playFullListeningAudio}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-[#0D2558] font-extrabold text-sm shadow-sm transition-all"
                          >
                            {isLoadingFullAudio ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />{' '}
                                Loading Voice...
                              </>
                            ) : isPlayingFullAudio ? (
                              <>
                                <Pause className="w-4 h-4" /> Stop Audio
                              </>
                            ) : (
                              <>
                                <Play className="w-4 h-4" /> Play Audio
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => setShowTranscript(!showTranscript)}
                            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white border border-white/15"
                          >
                            {showTranscript ? 'Hide Script' : 'Show Script'}
                          </button>
                        </div>
                      </div>

                      {showTranscript && (
                        <div className="mt-4 p-4 rounded-xl bg-black/30 border border-white/10 text-sm text-blue-100 space-y-1.5 leading-relaxed">
                          {currentLesson.audio.script.map((line, i) => (
                            <p key={i}>{line}</p>
                          ))}
                        </div>
                      )}

                      {/* Multiple Choice Comprehension Questions */}
                      <div className="mt-5 bg-white text-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-sm text-slate-900">
                            Listen and choose the best answer (+40 XP & Sharp
                            Ear Badge for 100%):
                          </h4>
                          {currentProgress.listeningScore !== null && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                              Score: {currentProgress.listeningScore}%
                            </span>
                          )}
                        </div>

                        {currentLesson.audio.questions.map((qObj, qIdx) => (
                          <div
                            key={qIdx}
                            className="space-y-2 pb-3 border-b border-slate-100 last:border-none"
                          >
                            <p className="text-sm font-semibold text-slate-800">
                              {qObj.q}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {qObj.options.map((opt, optIdx) => {
                                const selected =
                                  listeningAnswers[qIdx] === optIdx;
                                const isCorrect = qObj.correctIndex === optIdx;

                                let btnStyle =
                                  'bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50';
                                if (listeningSubmitted) {
                                  if (isCorrect)
                                    btnStyle =
                                      'bg-emerald-100 border-emerald-500 text-emerald-900 font-bold';
                                  else if (selected && !isCorrect)
                                    btnStyle =
                                      'bg-rose-100 border-rose-400 text-rose-900';
                                } else if (selected) {
                                  btnStyle =
                                    'bg-[#0D2558] border-[#0D2558] text-yellow-300 font-semibold';
                                }

                                return (
                                  <button
                                    key={optIdx}
                                    onClick={() => {
                                      setListeningSubmitted(false);
                                      setListeningAnswers((prev) => ({
                                        ...prev,
                                        [qIdx]: optIdx,
                                      }));
                                    }}
                                    className={`px-3 py-2.5 rounded-xl border text-left text-xs sm:text-sm transition-all ${btnStyle}`}
                                  >
                                    {String.fromCharCode(97 + optIdx)}) {opt}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}

                        <div className="flex justify-end">
                          <button
                            onClick={handleSubmitListening}
                            className="px-5 py-2.5 rounded-xl bg-[#0D2558] hover:bg-[#173b85] text-yellow-300 text-sm font-bold"
                          >
                            Submit Listening Answers
                          </button>
                        </div>
                      </div>
                    </section>

                    {/* 7. Checking Understanding (Give Your Spoken Answer & Get AI Grade — No Reveal Answer) */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            7. Checking Understanding (Record Your Answer)
                          </h3>
                          <span className="text-xs font-extrabold text-[#0D2558] bg-yellow-300 px-2.5 py-1 rounded-full">
                            Audio Comprehension Check
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Select each comprehension question after listening to
                          the audio and record your spoken answer in complete
                          sentences.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {currentLesson.audio.checkingQuestions.map(
                          (cq, idx) => {
                            const isSelected = selectedCheckingIdx === idx;
                            const isThisSpeaking =
                              speakingTextId === `chk-${idx}`;
                            const hasRecorded = (
                              activeStudent.audioSubmissions || []
                            ).some(
                              (s) =>
                                s.lessonId === currentLesson.id &&
                                s.taskType === 'Checking Understanding' &&
                                s.promptAsked === cq.q
                            );

                            return (
                              <div
                                key={idx}
                                onClick={() => setSelectedCheckingIdx(idx)}
                                className={`p-3.5 rounded-xl border-2 cursor-pointer flex items-center justify-between gap-3 transition-all ${
                                  isSelected
                                    ? 'bg-[#0D2558]/[0.05] border-[#0D2558] shadow-2xs'
                                    : 'bg-slate-50 border-slate-200 hover:border-[#0D2558]/40'
                                }`}
                              >
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <span
                                    className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                                      isSelected
                                        ? 'bg-[#0D2558] text-yellow-300'
                                        : 'bg-slate-200 text-slate-700'
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-800">
                                      {cq.q}
                                    </p>
                                    {hasRecorded && (
                                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                        ✓ Answered & Graded
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedCheckingIdx(idx);
                                      speakText(cq.q, `chk-${idx}`);
                                    }}
                                    className={`p-2 rounded-lg transition-colors ${
                                      isThisSpeaking
                                        ? 'bg-[#0D2558] text-yellow-300'
                                        : 'bg-white text-slate-500 hover:text-[#0D2558] border border-slate-200'
                                    }`}
                                    title="Listen to question"
                                  >
                                    <Volume2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedCheckingIdx(idx);
                                      checkingRecorderRef.current?.scrollIntoView(
                                        {
                                          behavior: 'smooth',
                                          block: 'nearest',
                                        }
                                      );
                                    }}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                      isSelected
                                        ? 'bg-rose-600 text-white'
                                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                    }`}
                                  >
                                    <Mic className="w-3.5 h-3.5" /> Answer
                                  </button>
                                </div>
                              </div>
                            );
                          }
                        )}
                      </div>

                      <div ref={checkingRecorderRef} className="pt-2">
                        <SpeakingRecorderCard
                          lesson={currentLesson}
                          taskType="Checking Understanding"
                          promptAsked={activeCheckingItem.q}
                          hearButtonLabel="Hear Question"
                          suggestedExample={null}
                          evaluationContext={`Listening Comprehension Check for "${
                            currentLesson.title
                          }". Question: "${
                            activeCheckingItem.q
                          }". Expected accurate answer based on the audio: "${
                            activeCheckingItem.a
                          }". Audio story context: "${currentLesson.audio.script.join(
                            ' '
                          )}". Verify that the student understood the listening passage and answered accurately in a complete ${
                            currentLesson.level
                          } sentence.`}
                          studentName={activeStudent.name}
                          onSaveSubmission={handleSaveAudioSubmission}
                          onSpeakText={speakText}
                          speakingTextId={speakingTextId}
                        />
                      </div>
                    </section>

                    <div className="flex justify-between">
                      <button
                        onClick={() => setActiveTab('expressions')}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
                      >
                        <ChevronLeft className="w-4 h-4" /> Previous
                      </button>
                      <button
                        onClick={() => setActiveTab('practice')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D2558] hover:bg-[#173b85] text-yellow-300 text-sm font-bold shadow-xs"
                      >
                        Next: Interactive Practice{' '}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* =================================================================
                    TAB 4: INTERACTIVE LESSON-SPECIFIC ACTIVITY
                ================================================================== */}
                {activeTab === 'practice' && (
                  <div className="space-y-5">
                    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
                      <h3 className="text-lg font-bold text-slate-900 mb-1">
                        {currentLesson.specialActivity.title}
                      </h3>
                      <p className="text-xs text-slate-500 mb-5">
                        {currentLesson.specialActivity.instructions}
                      </p>

                      {/* Activity Type A: Coffee Shop / Café Menu Role Play */}
                      {currentLesson.specialActivity.type ===
                        'cafe_roleplay' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="font-bold text-sm text-slate-800 mb-3">
                              Menu (Click to Add to Order)
                            </h4>
                            <div className="space-y-2">
                              {currentLesson.specialActivity.menu.map((m) => (
                                <div
                                  key={m.item}
                                  className="flex items-center justify-between p-3 rounded-xl bg-amber-50/60 border border-amber-200"
                                >
                                  <div className="flex items-center gap-2.5">
                                    <span className="text-xl">{m.emoji}</span>
                                    <span className="font-semibold text-sm text-slate-800">
                                      {m.item}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <span className="font-bold text-sm text-amber-800">
                                      ${m.price}
                                    </span>
                                    <button
                                      onClick={() =>
                                        setCafeOrder((prev) => ({
                                          ...prev,
                                          [m.item]: (prev[m.item] || 0) + 1,
                                        }))
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-[#0D2558] hover:bg-[#173b85] text-yellow-300 text-xs font-bold"
                                    >
                                      + Add
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-bold text-sm text-slate-800">
                                  Role Play Dialogue
                                </h4>
                                <button
                                  onClick={() => setCafeOrder({})}
                                  className="text-xs text-slate-500 hover:text-rose-600 flex items-center gap-1"
                                >
                                  <RotateCcw className="w-3 h-3" /> Reset
                                </button>
                              </div>

                              {Object.keys(cafeOrder).length === 0 ? (
                                <p className="text-xs text-slate-500 italic py-6 text-center">
                                  Click "+ Add" on any item from the menu to
                                  generate your live role play!
                                </p>
                              ) : (
                                <div className="space-y-2.5 text-sm">
                                  <div className="p-3 rounded-xl bg-white border border-slate-200">
                                    <span className="text-[11px] font-bold uppercase text-[#0D2558] block">
                                      Customer
                                    </span>
                                    “Hello! I'd like{' '}
                                    {Object.entries(cafeOrder)
                                      .map(
                                        ([k, v]) => `${v} ${k.toLowerCase()}`
                                      )
                                      .join(' and ')}
                                    , please. How much is it?”
                                  </div>
                                  <div className="p-3 rounded-xl bg-yellow-100/80 border border-yellow-300">
                                    <span className="text-[11px] font-bold uppercase text-amber-900 block">
                                      Worker / Waiter
                                    </span>
                                    “Sure! It's{' '}
                                    <strong>
                                      $
                                      {currentLesson.specialActivity.menu.reduce(
                                        (sum, m) =>
                                          sum +
                                          (cafeOrder[m.item] || 0) * m.price,
                                        0
                                      )}{' '}
                                      dollars
                                    </strong>
                                    . Here you are!”
                                  </div>
                                  <div className="p-3 rounded-xl bg-white border border-slate-200">
                                    <span className="text-[11px] font-bold uppercase text-[#0D2558] block">
                                      Customer
                                    </span>
                                    “Thank you!”
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Activity Type B: Sequential Ordering */}
                      {currentLesson.specialActivity.type ===
                        'routine_order' && (
                        <div className="space-y-4">
                          <div className="flex flex-wrap gap-2">
                            {currentLesson.specialActivity.scrambledItems.map(
                              (item) => {
                                const selectedIndex = routineSequence.findIndex(
                                  (s) => s.id === item.id
                                );
                                const isPicked = selectedIndex !== -1;

                                return (
                                  <button
                                    key={item.id}
                                    disabled={isPicked}
                                    onClick={() =>
                                      setRoutineSequence((prev) => [
                                        ...prev,
                                        item,
                                      ])
                                    }
                                    className={`px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                                      isPicked
                                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                        : 'bg-blue-50 border-blue-200 text-[#0D2558] hover:bg-yellow-100'
                                    }`}
                                  >
                                    {item.text}
                                  </button>
                                );
                              }
                            )}
                          </div>

                          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs font-bold uppercase text-slate-500">
                                Your Ordered Sequence ({routineSequence.length}/
                                {
                                  currentLesson.specialActivity.scrambledItems
                                    .length
                                }
                                )
                              </span>
                              <button
                                onClick={() => setRoutineSequence([])}
                                className="text-xs font-semibold text-rose-600 hover:underline flex items-center gap-1"
                              >
                                <RotateCcw className="w-3 h-3" /> Clear Order
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {routineSequence.map((item, idx) => {
                                const isCorrectPos =
                                  item.correctOrder === idx + 1;
                                return (
                                  <div
                                    key={item.id}
                                    className={`px-3 py-2 rounded-lg border text-sm flex items-center justify-between ${
                                      isCorrectPos
                                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                                        : 'bg-amber-50 border-amber-300 text-amber-900'
                                    }`}
                                  >
                                    <span>
                                      <strong>{idx + 1}.</strong> {item.text}
                                    </span>
                                    <span className="text-xs font-bold">
                                      {isCorrectPos
                                        ? '✓'
                                        : `(Step ${item.correctOrder})`}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Activity Type C: Food Like (L) / Do Not Like (D) Board */}
                      {currentLesson.specialActivity.type === 'food_likes' && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                          {currentLesson.specialActivity.foods.map((food) => {
                            const choice = foodPrefs[food];
                            return (
                              <div
                                key={food}
                                className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-2"
                              >
                                <span className="font-bold text-sm capitalize text-slate-800">
                                  {food}
                                </span>
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() =>
                                      setFoodPrefs((p) => ({
                                        ...p,
                                        [food]: 'L',
                                      }))
                                    }
                                    className={`flex-1 py-1 rounded-lg text-xs font-bold border ${
                                      choice === 'L'
                                        ? 'bg-emerald-600 border-emerald-600 text-white'
                                        : 'bg-white border-slate-200 text-slate-600'
                                    }`}
                                  >
                                    L (Like)
                                  </button>
                                  <button
                                    onClick={() =>
                                      setFoodPrefs((p) => ({
                                        ...p,
                                        [food]: 'D',
                                      }))
                                    }
                                    className={`flex-1 py-1 rounded-lg text-xs font-bold border ${
                                      choice === 'D'
                                        ? 'bg-rose-600 border-rose-600 text-white'
                                        : 'bg-white border-slate-200 text-slate-600'
                                    }`}
                                  >
                                    D (No)
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Activity Type D: Supermarket Quantity Builder */}
                      {currentLesson.specialActivity.type ===
                        'shopping_list' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div className="space-y-2">
                            {currentLesson.specialActivity.items.map((item) => {
                              const count = shoppingCounts[item] || 0;
                              return (
                                <div
                                  key={item}
                                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                                >
                                  <span className="font-semibold text-sm text-slate-800">
                                    {item}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() =>
                                        setShoppingCounts((p) => ({
                                          ...p,
                                          [item]: Math.max(
                                            0,
                                            (p[item] || 0) - 1
                                          ),
                                        }))
                                      }
                                      className="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold text-slate-700"
                                    >
                                      -
                                    </button>
                                    <span className="w-6 text-center font-bold text-sm">
                                      {count}
                                    </span>
                                    <button
                                      onClick={() =>
                                        setShoppingCounts((p) => ({
                                          ...p,
                                          [item]: (p[item] || 0) + 1,
                                        }))
                                      }
                                      className="w-7 h-7 rounded-lg bg-[#0D2558] text-yellow-300 font-bold"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="p-4 rounded-2xl bg-yellow-50 border border-yellow-200 space-y-2">
                            <h4 className="font-bold text-sm text-[#0D2558]">
                              Say Your Shopping List Aloud:
                            </h4>
                            {Object.entries(shoppingCounts)
                              .filter(([, count]) => count > 0)
                              .map(([item, count]) => (
                                <p
                                  key={item}
                                  className="text-sm text-slate-900 font-medium"
                                >
                                  • “I need {count} {item.toLowerCase()}.”
                                </p>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Activity Type E: Interactive Matching Pairs */}
                      {currentLesson.specialActivity.type === 'matching' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            {currentLesson.specialActivity.pairs.map((pair) => {
                              const isMatched = matchedPairs[pair.id];
                              const isSelected =
                                matchSelectedLeft?.pairId === pair.id;
                              return (
                                <button
                                  key={pair.id}
                                  disabled={isMatched}
                                  onClick={() =>
                                    handleMatchClick('left', pair.left, pair.id)
                                  }
                                  className={`w-full p-3 rounded-xl border text-left text-sm font-semibold transition-all ${
                                    isMatched
                                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                      : isSelected
                                      ? 'bg-[#0D2558] border-[#0D2558] text-yellow-300'
                                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-[#0D2558]/50'
                                  }`}
                                >
                                  {pair.left} {isMatched && '✓'}
                                </button>
                              );
                            })}
                          </div>

                          <div className="space-y-2">
                            {[...currentLesson.specialActivity.pairs]
                              .reverse()
                              .map((pair) => {
                                const isMatched = matchedPairs[pair.id];
                                return (
                                  <button
                                    key={pair.id}
                                    disabled={isMatched}
                                    onClick={() =>
                                      handleMatchClick(
                                        'right',
                                        pair.right,
                                        pair.id
                                      )
                                    }
                                    className={`w-full p-3 rounded-xl border text-left text-sm transition-all ${
                                      isMatched
                                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-medium'
                                        : 'bg-white border-slate-200 text-slate-700 hover:bg-yellow-50'
                                    }`}
                                  >
                                    {pair.right}
                                  </button>
                                );
                              })}
                          </div>
                        </div>
                      )}
                    </section>

                    <div className="flex justify-between">
                      <button
                        onClick={() => setActiveTab('listening')}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
                      >
                        <ChevronLeft className="w-4 h-4" /> Previous
                      </button>
                      <button
                        onClick={() => setActiveTab('speaking')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D2558] hover:bg-[#173b85] text-yellow-300 text-sm font-bold shadow-xs"
                      >
                        Next: Speaking Studio & AI Grader{' '}
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* =================================================================
                    TAB 5: SPEAKING STUDIO (Q&A + FINAL TASK + AUDIO RECORDER & AI GRADER)
                ================================================================== */}
                {activeTab === 'speaking' && (
                  <div className="space-y-5">
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                          Speaking Studio & AI Grader
                        </h3>
                        <p className="text-xs text-slate-500">
                          Listen to natural human questions, record your answer,
                          and send your graded audio to Teacher Bruno.
                        </p>
                      </div>

                      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button
                          onClick={() => setSpeakingMode('discussion')}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            speakingMode === 'discussion'
                              ? 'bg-[#0D2558] text-yellow-300 shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          8. Speaking Discussion Q&A
                        </button>
                        <button
                          onClick={() => setSpeakingMode('final_task')}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            speakingMode === 'final_task'
                              ? 'bg-[#0D2558] text-yellow-300 shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          11. Final Speaking Task (+100 XP)
                        </button>
                      </div>
                    </div>

                    {/* MODE A: SPEAKING DISCUSSION QUESTIONS + AUDIO RECORDER */}
                    {speakingMode === 'discussion' && (
                      <div className="space-y-5">
                        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                              Choose a Question to Answer (Click to Select or
                              Hear)
                            </h4>
                            <span className="text-xs text-[#0D2558] font-bold">
                              Question {selectedSpeakingQuestionIdx + 1} of{' '}
                              {currentLesson.speakingDiscussion.length}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {currentLesson.speakingDiscussion.map((q, idx) => {
                              const isSelected =
                                selectedSpeakingQuestionIdx === idx;
                              const hasRecorded = (
                                activeStudent.audioSubmissions || []
                              ).some(
                                (s) =>
                                  s.lessonId === currentLesson.id &&
                                  s.promptAsked === q
                              );

                              return (
                                <div
                                  key={idx}
                                  onClick={() =>
                                    setSelectedSpeakingQuestionIdx(idx)
                                  }
                                  className={`p-3 rounded-xl border-2 cursor-pointer flex items-center justify-between gap-2 transition-all ${
                                    isSelected
                                      ? 'bg-[#0D2558]/[0.05] border-[#0D2558] text-[#0D2558] shadow-2xs'
                                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0D2558]/40'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ${
                                        isSelected
                                          ? 'bg-[#0D2558] text-yellow-300'
                                          : 'bg-white border border-slate-300 text-slate-600'
                                      }`}
                                    >
                                      {idx + 1}
                                    </span>
                                    <span className="text-xs sm:text-sm font-semibold truncate">
                                      {q}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    {hasRecorded && (
                                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                        ✓ Sent
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedSpeakingQuestionIdx(idx);
                                        speakText(q, `disc-${idx}`);
                                      }}
                                      className="p-1.5 rounded-lg text-slate-500 hover:text-[#0D2558] hover:bg-white"
                                      title="Listen to question"
                                    >
                                      <Volume2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-100">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                              9. Follow-Up Prompts
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {currentLesson.followUpPrompts.map(
                                (prompt, i) => (
                                  <button
                                    key={i}
                                    onClick={() => speakText(prompt, `fp-${i}`)}
                                    className="px-3 py-1.5 rounded-full bg-yellow-100 border border-yellow-300 text-xs font-bold text-[#0D2558] hover:bg-yellow-200 flex items-center gap-1.5"
                                  >
                                    <span>{prompt}</span>
                                    <Volume2 className="w-3 h-3 text-[#0D2558]" />
                                  </button>
                                )
                              )}
                            </div>
                          </div>
                        </section>

                        <SpeakingRecorderCard
                          lesson={currentLesson}
                          taskType="Speaking Discussion Q&A"
                          promptAsked={activeDiscussionQuestion}
                          suggestedExample={null}
                          evaluationContext={`${currentLesson.level} Speaking Discussion question: "${activeDiscussionQuestion}". Lesson goal: ${currentLesson.goal}`}
                          studentName={activeStudent.name}
                          onSaveSubmission={handleSaveAudioSubmission}
                          onSpeakText={speakText}
                          speakingTextId={speakingTextId}
                        />
                      </div>
                    )}

                    {/* MODE B: FINAL SPEAKING TASK + AUDIO RECORDER */}
                    {speakingMode === 'final_task' && (
                      <div className="space-y-5">
                        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                          <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-[#0D2558]">
                              11. Final Speaking Task Builder
                            </span>
                            <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                              {currentLesson.finalTask.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">
                              {currentLesson.finalTask.instruction}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {currentLesson.finalTask.fields.map((f) => (
                              <div key={f.key}>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                  {f.label}
                                </label>
                                <input
                                  type="text"
                                  value={finalTaskValues[f.key] || ''}
                                  onChange={(e) =>
                                    setFinalTaskValues((prev) => ({
                                      ...prev,
                                      [f.key]: e.target.value,
                                    }))
                                  }
                                  placeholder={f.placeholder}
                                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2558]"
                                />
                              </div>
                            ))}
                          </div>
                        </section>

                        <SpeakingRecorderCard
                          lesson={currentLesson}
                          taskType="Final Speaking Presentation"
                          promptAsked={`Present: ${currentLesson.finalTask.title}`}
                          suggestedExample={currentLesson.finalTask.template(
                            finalTaskValues
                          )}
                          evaluationContext={`Final ${
                            currentLesson.level
                          } Speaking Presentation for "${
                            currentLesson.title
                          }". Target model: "${currentLesson.finalTask.template(
                            finalTaskValues
                          )}"`}
                          studentName={activeStudent.name}
                          onSaveSubmission={handleSaveAudioSubmission}
                          onSpeakText={speakText}
                          speakingTextId={speakingTextId}
                        />

                        {/* Complete Lesson & Earn +100 XP */}
                        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs sm:text-sm text-emerald-950 font-medium">
                            Finished practicing{' '}
                            <strong>
                              {currentLesson.level} Lesson{' '}
                              {currentLesson.levelNumber}
                            </strong>
                            ? Complete it to earn{' '}
                            <strong className="text-[#0D2558] bg-yellow-300 px-2 py-0.5 rounded-md">
                              +100 XP
                            </strong>{' '}
                            and update <strong>{activeStudent.name}</strong>'s
                            progression bar!
                          </p>
                          <button
                            onClick={handleCompleteLesson}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold shadow-sm transition-all"
                          >
                            <Award className="w-4 h-4" />
                            {currentProgress.status === 'completed'
                              ? 'Lesson Completed ✓'
                              : `Complete ${currentLesson.level} Lesson ${currentLesson.levelNumber}`}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-start">
                      <button
                        onClick={() => setActiveTab('practice')}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
                      >
                        <ChevronLeft className="w-4 h-4" /> Back to Practice
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      ) : (
        /* =====================================================================
           MODE 2: TEACHER BRUNO'S PROGRESSION, GAMIFICATION & AUDIO REVIEW DASHBOARD
        ====================================================================== */
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Top Summary Header */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D2558]">
                Teacher Bruno's Class Progression, Leaderboard & Audio Review
              </h2>
              <p className="text-sm text-slate-500">
                Unlock lessons across A1, A2, B1, B2 & C1 (50 lessons), track XP
                & streaks, and grade student voice recordings.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student..."
                  className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2558]"
                />
              </div>
              <button
                onClick={() => setShowAddStudentModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0D2558] hover:bg-[#173b85] text-yellow-300 text-sm font-bold shadow-xs"
              >
                <Plus className="w-4 h-4" /> Add Student
              </button>
            </div>
          </div>

          {/* Student Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {students
              .filter((s) =>
                s.name.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((stu) => {
                const stats = getStudentCompletionStats(stu);
                const isSelected = stu.id === activeStudent.id;
                const audioCount = stu.audioSubmissions?.length || 0;
                const rankInfo = getRankForXp(stu.xp || 0);

                return (
                  <div
                    key={stu.id}
                    onClick={() => setSelectedStudentId(stu.id)}
                    className={`p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0D2558]/[0.04] border-[#0D2558] shadow-xs'
                        : 'bg-white border-slate-200 hover:border-[#0D2558]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-base text-slate-900">
                            {stu.name}
                          </h3>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#0D2558] text-yellow-300">
                            {stu.targetLevel || 'A1'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{stu.goal}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {students.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setStudentToDelete(stu);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title={`Delete ${stu.name}`}
                            aria-label={`Delete ${stu.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Student Login Credentials Badge */}
                    <div className="flex items-center justify-between text-[11px] bg-yellow-50 border border-yellow-200 px-3 py-1.5 rounded-xl mb-2.5 text-slate-700">
                      <span className="font-semibold">
                        Student Access Code:
                      </span>
                      <code className="font-mono font-extrabold text-[#0D2558] bg-white px-2 py-0.5 rounded border border-yellow-300">
                        {stu.accessCode || 'carla123'}
                      </code>
                    </div>

                    {/* Gamification XP & Streak Strip */}
                    <div className="flex items-center justify-between text-xs bg-slate-100 px-3 py-1.5 rounded-xl mb-3">
                      <span className="font-bold text-[#0D2558]">
                        {rankInfo.current.icon} {stu.xp || 0} XP
                      </span>
                      <span className="font-bold text-orange-600 flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 fill-current" />{' '}
                        {stu.streak || 1}d streak
                      </span>
                      <span className="font-bold text-slate-600">
                        🏅 {(stu.badges || []).length} badges
                      </span>
                    </div>

                    {/* 50-Lesson Mini Matrix (5 rows of 10 lessons: A1, A2, B1, B2, C1) */}
                    <div className="space-y-1 mb-2">
                      {LEVELS.map((lvl) => (
                        <div key={lvl} className="flex items-center gap-1.5">
                          <span className="text-[9px] font-extrabold text-slate-400 w-5">
                            {lvl}
                          </span>
                          <div className="flex-1 grid grid-cols-10 gap-1">
                            {LESSONS.filter((l) => l.level === lvl).map((l) => {
                              const st = stu.progress[l.id]?.status;
                              const unl = isLessonUnlockedForStudent(stu, l.id);
                              return (
                                <div
                                  key={l.id}
                                  title={`${l.level} #${l.levelNumber}: ${l.title} (${st})`}
                                  className={`h-2 rounded-xs ${
                                    st === 'completed'
                                      ? 'bg-emerald-500'
                                      : unl
                                      ? 'bg-yellow-400'
                                      : 'bg-slate-200'
                                  }`}
                                />
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                      <span className="font-semibold text-slate-700">
                        {stats.completedCount}/50 Lessons ({stats.percent}%)
                      </span>
                      <span className="font-bold text-[#0D2558]">
                        🎙️ {audioCount} Audio{audioCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Selected Student Detailed Panel */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            {(() => {
              const subs = activeStudent.audioSubmissions || [];
              const avgScore =
                subs.length > 0
                  ? Math.round(
                      subs.reduce(
                        (s, item) => s + (item.overallScore || 0),
                        0
                      ) / subs.length
                    )
                  : null;

              return (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {activeStudent.name} — Portfolio & 50-Lesson Access
                        Control
                      </h3>
                      <p className="text-xs text-slate-500">
                        {avgScore !== null
                          ? `Average AI Speaking Score: ${avgScore}% across ${subs.length} recording(s)`
                          : 'No voice recordings submitted yet.'}
                      </p>
                    </div>

                    <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1">
                      <button
                        onClick={() => setTeacherSubTab('audio_reviews')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          teacherSubTab === 'audio_reviews'
                            ? 'bg-[#0D2558] text-yellow-300 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        🎙️ Audio Recordings & AI Grades ({subs.length})
                      </button>
                      <button
                        onClick={() => setTeacherSubTab('lesson_table')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          teacherSubTab === 'lesson_table'
                            ? 'bg-[#0D2558] text-yellow-300 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        🔓 Open/Lock Lessons (A1–C1)
                      </button>
                      <button
                        onClick={() => setTeacherSubTab('leaderboard')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          teacherSubTab === 'leaderboard'
                            ? 'bg-[#0D2558] text-yellow-300 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        🏆 Class Leaderboard
                      </button>
                    </div>
                  </div>

                  {/* SUB-TAB 1: STUDENT AUDIO SUBMISSIONS & AI GRADING REVIEW */}
                  {teacherSubTab === 'audio_reviews' && (
                    <div className="space-y-4">
                      {subs.length === 0 ? (
                        <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-2">
                          <Mic className="w-8 h-8 text-slate-400 mx-auto" />
                          <p className="text-sm font-bold text-slate-700">
                            No recordings from {activeStudent.name} yet
                          </p>
                          <p className="text-xs text-slate-500 max-w-md mx-auto">
                            Switch to "Student Class", record an answer in
                            Warm-Up, Key Vocabulary, Useful Expressions,
                            Listening Task, or Speaking Studio, and it will
                            appear here with its audio player and AI grade.
                          </p>
                        </div>
                      ) : (
                        subs.map((sub) => {
                          const isEditingThis = editingSubId === sub.id;
                          return (
                            <div
                              key={sub.id}
                              className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-[#0D2558] text-yellow-300">
                                      {sub.lessonLevel || 'A1'} •{' '}
                                      {sub.lessonTitle}
                                    </span>
                                    <span className="text-xs font-semibold text-slate-500">
                                      {sub.taskType} • {sub.submittedAt}
                                    </span>
                                  </div>
                                  <h4 className="font-bold text-sm sm:text-base text-slate-900 mt-1">
                                    Prompt: “{sub.promptAsked}”
                                  </h4>
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">
                                    Score: {sub.overallScore}%
                                  </span>
                                  <button
                                    onClick={() => {
                                      setEditingSubId(sub.id);
                                      setSubScoreDraft(sub.overallScore);
                                      setSubCommentDraft(
                                        sub.teacherComment || ''
                                      );
                                    }}
                                    className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#0D2558]"
                                    title="Edit Grade or Add Teacher Comment"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              {sub.audioUrl ? (
                                <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                                  <span className="text-xs font-bold text-slate-700">
                                    🎧 Student Voice Recording (
                                    {sub.durationSec}s):
                                  </span>
                                  <audio
                                    controls
                                    src={sub.audioUrl}
                                    className="h-9 w-full sm:w-80"
                                  />
                                </div>
                              ) : (
                                <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-xs text-slate-500 italic">
                                  Sample portfolio entry (live recordings made
                                  in Student Class include full audio playback).
                                </div>
                              )}

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                <div className="bg-white p-3 rounded-xl border border-slate-200">
                                  <span className="font-bold uppercase text-[10px] text-slate-400 block mb-0.5">
                                    AI Transcript
                                  </span>
                                  <p className="text-sm font-medium text-slate-800">
                                    “{sub.transcript}”
                                  </p>
                                </div>
                                <div className="bg-white p-3 rounded-xl border border-slate-200">
                                  <span className="font-bold uppercase text-[10px] text-slate-400 block mb-0.5">
                                    AI Feedback & Sub-scores
                                  </span>
                                  <p className="text-slate-700">
                                    <strong>Clarity:</strong>{' '}
                                    {sub.pronunciationScore}% •{' '}
                                    <strong>Grammar:</strong> {sub.grammarScore}
                                    % • <strong>Task:</strong> {sub.taskScore}%
                                  </p>
                                  <p className="text-slate-600 mt-1">
                                    {sub.praise}
                                  </p>
                                </div>
                              </div>

                              {isEditingThis ? (
                                <div className="bg-white p-3.5 rounded-xl border border-[#0D2558]/40 space-y-2.5">
                                  <div className="flex items-center gap-3">
                                    <label className="text-xs font-bold text-slate-700">
                                      Override Score (%):
                                    </label>
                                    <input
                                      type="number"
                                      min="0"
                                      max="100"
                                      value={subScoreDraft}
                                      onChange={(e) =>
                                        setSubScoreDraft(Number(e.target.value))
                                      }
                                      className="w-20 px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                                    />
                                  </div>
                                  <input
                                    type="text"
                                    value={subCommentDraft}
                                    onChange={(e) =>
                                      setSubCommentDraft(e.target.value)
                                    }
                                    placeholder="Write Teacher Bruno's personal feedback..."
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <button
                                      onClick={() => setEditingSubId(null)}
                                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      onClick={() => {
                                        setStudents((prev) =>
                                          prev.map((s) =>
                                            s.id !== activeStudent.id
                                              ? s
                                              : {
                                                  ...s,
                                                  audioSubmissions:
                                                    s.audioSubmissions.map(
                                                      (item) =>
                                                        item.id === sub.id
                                                          ? {
                                                              ...item,
                                                              overallScore:
                                                                subScoreDraft,
                                                              teacherComment:
                                                                subCommentDraft,
                                                            }
                                                          : item
                                                    ),
                                                }
                                          )
                                        );
                                        setEditingSubId(null);
                                      }}
                                      className="px-4 py-1.5 rounded-lg bg-[#0D2558] text-yellow-300 text-xs font-bold"
                                    >
                                      Save Teacher Review
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                sub.teacherComment && (
                                  <div className="bg-yellow-50 border border-yellow-300 rounded-xl px-3.5 py-2 text-xs text-slate-900">
                                    <strong>Teacher Bruno:</strong>{' '}
                                    {sub.teacherComment}
                                  </div>
                                )
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {/* SUB-TAB 2: 50-LESSON ACCESS & PROGRESSION TABLE (FILTERABLE BY A1/A2/B1/B2/C1) */}
                  {teacherSubTab === 'lesson_table' && (
                    <div className="space-y-4">
                      {/* Level Filter Tabs inside Teacher Table */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                          {LEVELS.map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => setTeacherLevelFilter(lvl)}
                              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                                teacherLevelFilter === lvl
                                  ? 'bg-[#0D2558] text-yellow-300 shadow-2xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              Level {lvl} (10 Lessons)
                            </button>
                          ))}
                        </div>
                        <span className="text-xs text-slate-500">
                          Toggle <strong>Open / Locked</strong> to control which
                          lessons {activeStudent.name} can access.
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              <th className="py-3 px-3">Lesson</th>
                              <th className="py-3 px-3">Student Access</th>
                              <th className="py-3 px-3">Status</th>
                              <th className="py-3 px-3">Vocab</th>
                              <th className="py-3 px-3">Mini Quiz</th>
                              <th className="py-3 px-3">Listening</th>
                              <th className="py-3 px-3">
                                Teacher Bruno's Notes
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-sm">
                            {LESSONS.filter(
                              (l) => l.level === teacherLevelFilter
                            ).map((lesson) => {
                              const rec =
                                activeStudent.progress[lesson.id] || {};
                              const isUnlocked = isLessonUnlockedForStudent(
                                activeStudent,
                                lesson.id
                              );
                              const isEditing =
                                editingNoteLessonId === lesson.id;

                              return (
                                <tr
                                  key={lesson.id}
                                  className="hover:bg-slate-50/80"
                                >
                                  <td className="py-3 px-3 font-semibold text-slate-800">
                                    <span className="text-[#0D2558] font-extrabold mr-1.5">
                                      {lesson.level} #{lesson.levelNumber}
                                    </span>
                                    {lesson.title}
                                  </td>
                                  <td className="py-3 px-3">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleToggleLessonLock(
                                          activeStudent.id,
                                          lesson.id
                                        )
                                      }
                                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                                        isUnlocked
                                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                                          : 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-yellow-50 hover:border-yellow-400 hover:text-[#0D2558]'
                                      }`}
                                      title={
                                        isUnlocked
                                          ? 'Click to lock this lesson from student'
                                          : 'Click to open this lesson for student'
                                      }
                                    >
                                      {isUnlocked ? (
                                        <>
                                          <Unlock className="w-3.5 h-3.5 text-emerald-600" />{' '}
                                          Open
                                        </>
                                      ) : (
                                        <>
                                          <Lock className="w-3.5 h-3.5 text-slate-500" />{' '}
                                          Locked
                                        </>
                                      )}
                                    </button>
                                  </td>
                                  <td className="py-3 px-3">
                                    <select
                                      value={rec.status || 'not_started'}
                                      onChange={(e) =>
                                        updateStudentLessonProgress(
                                          activeStudent.id,
                                          lesson.id,
                                          {
                                            status: e.target.value,
                                          }
                                        )
                                      }
                                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border cursor-pointer ${
                                        rec.status === 'completed'
                                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                          : rec.status === 'in_progress'
                                          ? 'bg-amber-50 border-amber-200 text-amber-700'
                                          : 'bg-slate-100 border-slate-200 text-slate-600'
                                      }`}
                                    >
                                      <option value="not_started">
                                        Not Started
                                      </option>
                                      <option value="in_progress">
                                        In Progress
                                      </option>
                                      <option value="completed">
                                        Completed
                                      </option>
                                    </select>
                                  </td>
                                  <td className="py-3 px-3 text-xs font-medium text-slate-600">
                                    {(rec.vocabReviewed || []).length}/
                                    {lesson.vocabulary.length}
                                  </td>
                                  <td className="py-3 px-3 text-xs font-bold text-slate-700">
                                    {rec.miniPracticeScore !== null
                                      ? `${rec.miniPracticeScore}%`
                                      : '—'}
                                  </td>
                                  <td className="py-3 px-3 text-xs font-bold text-slate-700">
                                    {rec.listeningScore !== null
                                      ? `${rec.listeningScore}%`
                                      : '—'}
                                  </td>
                                  <td className="py-3 px-3 max-w-xs">
                                    {isEditing ? (
                                      <div className="flex items-center gap-1.5">
                                        <input
                                          type="text"
                                          value={noteDraft}
                                          onChange={(e) =>
                                            setNoteDraft(e.target.value)
                                          }
                                          className="w-full px-2 py-1 text-xs border border-[#0D2558] rounded-lg"
                                          placeholder="Write feedback..."
                                        />
                                        <button
                                          onClick={() => {
                                            updateStudentLessonProgress(
                                              activeStudent.id,
                                              lesson.id,
                                              {
                                                teacherNote: noteDraft,
                                              }
                                            );
                                            setEditingNoteLessonId(null);
                                          }}
                                          className="px-2 py-1 bg-[#0D2558] text-yellow-300 text-xs rounded-lg font-bold"
                                        >
                                          Save
                                        </button>
                                      </div>
                                    ) : (
                                      <div
                                        onClick={() => {
                                          setEditingNoteLessonId(lesson.id);
                                          setNoteDraft(rec.teacherNote || '');
                                        }}
                                        className="text-xs text-slate-600 hover:text-[#0D2558] cursor-pointer flex items-center gap-1.5"
                                      >
                                        <span className="truncate">
                                          {rec.teacherNote ||
                                            '+ Add feedback note'}
                                        </span>
                                      </div>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB 3: GAMIFIED CLASS LEADERBOARD & BADGE OVERVIEW */}
                  {teacherSubTab === 'leaderboard' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-3">
                        {leaderboardStudents.map((stu, idx) => {
                          const rInfo = getRankForXp(stu.xp || 0);
                          const stats = getStudentCompletionStats(stu);
                          return (
                            <div
                              key={stu.id}
                              className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-3.5">
                                <div
                                  className={`w-10 h-10 rounded-xl font-black text-base flex items-center justify-center ${
                                    idx === 0
                                      ? 'bg-yellow-400 text-[#0D2558]'
                                      : idx === 1
                                      ? 'bg-slate-300 text-slate-800'
                                      : idx === 2
                                      ? 'bg-amber-600 text-white'
                                      : 'bg-slate-200 text-slate-600'
                                  }`}
                                >
                                  #{idx + 1}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-extrabold text-slate-900">
                                      {stu.name}
                                    </h4>
                                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#0D2558] text-yellow-300">
                                      {rInfo.current.icon} {rInfo.current.title}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    {stats.completedCount}/50 lessons completed
                                    • {(stu.badges || []).length} badges
                                    unlocked
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-4">
                                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-xl border border-orange-200">
                                  <Flame className="w-4 h-4 fill-current" />{' '}
                                  {stu.streak || 1} Days
                                </span>
                                <span className="inline-flex items-center gap-1 text-sm font-black text-[#0D2558] bg-yellow-300 px-3.5 py-1.5 rounded-xl">
                                  <Trophy className="w-4 h-4" /> {stu.xp || 0}{' '}
                                  XP
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </section>
        </main>
      )}

      {/* =====================================================================
          MODAL 1: CONFIRM DELETE STUDENT MODAL
      ====================================================================== */}
      {studentToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-rose-600">
                <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                  <Trash2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Delete Student?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Are you sure you want to remove{' '}
              <strong className="text-slate-900">{studentToDelete.name}</strong>{' '}
              and all of their lesson progress, XP, and recorded audio
              submissions?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteStudent}
                className="px-5 py-2 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white"
              >
                Delete Student
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: ADD NEW STUDENT MODAL
      ====================================================================== */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAddStudent}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0D2558]">
                Add New Student
              </h3>
              <button
                type="button"
                onClick={() => setShowAddStudentModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Student Full Name
              </label>
              <input
                type="text"
                required
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="e.g., Mariana Costa"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2558]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Student Login Access Code (Password)
              </label>
              <input
                type="text"
                value={newStudentPin}
                onChange={(e) => setNewStudentPin(e.target.value)}
                placeholder="e.g., mariana123 (auto-generated if blank)"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D2558]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Starting CEFR Level
              </label>
              <select
                value={newStudentLevel}
                onChange={(e) => setNewStudentLevel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0D2558]"
              >
                <option value="A1">
                  A1 – Beginner Conversation (Lessons 1–10)
                </option>
                <option value="A2">
                  A2 – Elementary Conversation (Lessons 1–10)
                </option>
                <option value="B1">
                  B1 – Intermediate Conversation (Lessons 1–10)
                </option>
                <option value="B2">
                  B2 – Upper-Intermediate Conversation (Lessons 1–10)
                </option>
                <option value="C1">
                  C1 – Advanced Conversation (Lessons 1–10)
                </option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Learning Goal
              </label>
              <input
                type="text"
                value={newStudentGoal}
                onChange={(e) => setNewStudentGoal(e.target.value)}
                placeholder="e.g., Executive Fluency & Critical Thinking"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2558]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddStudentModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-bold bg-[#0D2558] hover:bg-[#173b85] text-yellow-300"
              >
                Create Student
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: CHANGE TEACHER ADMIN PASSWORD MODAL
      ====================================================================== */}
      {showChangePassModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newTeacherPassDraft.trim().length >= 4) {
                setTeacherPassword(newTeacherPassDraft.trim());
                setShowChangePassModal(false);
              }
            }}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0D2558]">
                Change Teacher Admin Password
              </h3>
              <button
                type="button"
                onClick={() => setShowChangePassModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Set the password you use to log in to Teacher Bruno's Dashboard on
              the front page.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                New Teacher Password (min. 4 characters)
              </label>
              <input
                type="text"
                required
                minLength={4}
                value={newTeacherPassDraft}
                onChange={(e) => setNewTeacherPassDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D2558]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowChangePassModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-bold bg-[#0D2558] hover:bg-[#173b85] text-yellow-300"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
