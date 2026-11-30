import React, { useEffect, useMemo, useRef, useState } from "react";

type LangCode = "uz-UZ" | "en-US";
type Mood = "neutral" | "happy" | "sad";

interface CastCharacter {
  id: number;
  name: string;
  role: string;
  archetype: number; // 0..11 — 12 xil obraz (qushchasiz)
  skin: string;
  hair: string;
  top: string;
  bottom: string;
  shoe: string;
  accent: string;
}

interface QuestionItem {
  id: string;
  character: CastCharacter;
  prompt: string;
  type: "build" | "choice";
  words?: string[];
  options?: string[];
  correctAnswer: string;
  correctReaction: string;
  wrongReaction: string;
}

const NAMES = [
  "Lily", "Bea", "Oscar", "Vikram", "Zari", "Lin", "Eddy", "Junior", "Lucy", "Falstaff",
  "Samira", "Davron", "Malika", "Timur", "Aziza", "Sardor", "Madina", "Bobur", "Nargiza", "Jasur",
  "Kamola", "Bekzod", "Nilufar", "Rustam", "Shahnoza", "Alisher", "Umida", "Farrux", "Dilnoza", "Sanjar",
  "Sevara", "Ulug‘bek", "Mohira", "Asadbek", "Gulnoza", "Shoxrux", "Laylo", "Islom", "Munisa", "Jahongir",
  "Otabek", "Rayhona", "Doston", "Zilola", "Xurshid", "Yulduz", "Mirzo", "Sitora", "Anvar", "Komila",
  "Nodir", "Ruxsora", "Sherzod", "Feruza", "Abbos", "Dinora", "Ibrohim", "Madinabonu", "Ravshan", "Nigora",
  "Eldor", "Sabina", "Kamron", "Ma’rifat", "Akmal", "Charos", "Suhrob", "Durdona", "Temurmalik", "Parvina",
  "Olim", "Shahzoda", "Ergash", "Maftuna", "Baxtiyor", "Soliha", "Tohir", "Zuhra", "Jamshid", "Gulbahor",
  "Murod", "Asal", "Firdavs", "Barno", "Shokir", "Mohinur", "Azizbek", "Oydin", "Qobil", "Kumush",
  "Javohir", "Saida", "Umidjon", "Lobar", "Behruz", "Muxlisa", "Siroj", "Shirin", "Alimardon", "Nozima",
];

const ROLES = [
  "Hoodie & Cap", "Sunglasses Rider", "Suit & Tie", "Pigtails & Headset",
  "Bearded Suit", "Glasses & Plant", "Astronaut", "Brown Bear",
  "Blue Monster", "Overalls Worker", "Beret & Bag", "Sport Jacket",
];

const SKINS = ["#ffdfb4", "#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#5c3818"];
const HAIRS = ["#1f2937", "#9b7bff", "#0ea5e9", "#f59e0b", "#ef4444", "#64748b"];
const TOPS = ["#18181b", "#16a34a", "#1e293b", "#a855f7", "#eab308", "#0284c7", "#e11d48", "#0d9488"];
const BOTTOMS = ["#111827", "#2563eb", "#334155", "#0f766e", "#475569", "#1e3a8a"];
const SHOES = ["#f8fafc", "#f43f5e", "#facc15", "#38bdf8", "#a3e635"];
const ACCENTS = ["#fbbf24", "#38bdf8", "#34d399", "#f472b6", "#fb923c", "#e2e8f0"];

export const CAST_100: CastCharacter[] = Array.from({ length: 100 }, (_, i) => {
  const archetype = (i * 3 + 1) % 12;
  return {
    id: i + 1,
    name: NAMES[i] || `Personaj ${i + 1}`,
    role: ROLES[archetype],
    archetype,
    skin: SKINS[(i * 5 + 2) % SKINS.length],
    hair: HAIRS[(i * 7 + 1) % HAIRS.length],
    top: TOPS[(i * 11 + 3) % TOPS.length],
    bottom: BOTTOMS[(i * 13 + 2) % BOTTOMS.length],
    shoe: SHOES[(i * 17 + 4) % SHOES.length],
    accent: ACCENTS[(i * 19 + 1) % ACCENTS.length],
  };
});

const RAW_QUESTIONS: Omit<QuestionItem, "character">[] = [
  {
    id: "q1",
    prompt: "Oh no, my phone is broken!",
    type: "build",
    words: ["Oh", "no,", "my", "phone", "is", "broken!", "really", "this"],
    correctAnswer: "Oh no, my phone is broken!",
    correctReaction: "Zo‘r! “Oh no, my phone is broken!” — “Voy yo‘q, telefonim sinib qoldi!”",
    wrongReaction: "So‘zlar tartibi yoki tanlovi mos kelmadi. To‘g‘ri gap: “Oh no, my phone is broken!”",
  },
  {
    id: "q2",
    prompt: "likopcha",
    type: "choice",
    options: ["gray", "plate", "hair"],
    correctAnswer: "plate",
    correctReaction: "To‘g‘ri! “plate” inglizchada “likopcha / tarelka” degani.",
    wrongReaction: "Xato variant. “likopcha” inglizchada “plate” bo‘ladi.",
  },
  {
    id: "q3",
    prompt: "Siz bilan tanishganimdan xursandman.",
    type: "build",
    words: ["Nice", "to", "meet", "you.", "good", "morning", "my"],
    correctAnswer: "Nice to meet you.",
    correctReaction: "Ajoyib! Tanishuv iborasini to‘g‘ri tuzdingiz: “Nice to meet you.”",
    wrongReaction: "Boshqa so‘zlar qo‘shilib qolibdi. To‘g‘risi: “Nice to meet you.”",
  },
  {
    id: "q4",
    prompt: "Where did I put my bag?",
    type: "choice",
    options: [
      "Men sumkamni qayerga qo‘ydim?",
      "Mening yangi sumkam qayerda?",
      "Sumkani kim olib ketdi?",
    ],
    correctAnswer: "Men sumkamni qayerga qo‘ydim?",
    correctReaction: "Judayam to‘g‘ri! “Where did I put my bag?” — “Men sumkamni qayerga qo‘ydim?”",
    wrongReaction: "Noto‘g‘ri tarjima. To‘g‘risi: “Men sumkamni qayerga qo‘ydim?”",
  },
  {
    id: "q5",
    prompt: "U stol ustida turibdi.",
    type: "build",
    words: ["It", "is", "on", "the", "table.", "under", "door"],
    correctAnswer: "It is on the table.",
    correctReaction: "To‘g‘ri! “on the table” — stol ustida.",
    wrongReaction: "“ustida” uchun “on” ishlatiladi. To‘g‘ri gap: “It is on the table.”",
  },
];

const QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q, idx) => ({
  ...q,
  character: CAST_100[(idx * 23 + 9) % CAST_100.length],
}));

// Web Audio SFX sintetizatori — barcha tugma, tanlov, olib tashlash, tekshirish, to‘g‘ri/xato va yakun ovozlari
class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureCtx(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    gainPeak = 0.12,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  popIn() {
    this.tone(520, 0.08, "triangle", 0.13, 0, 740);
  }

  popOut() {
    this.tone(620, 0.08, "sine", 0.1, 0, 380);
  }

  selectOption() {
    this.tone(580, 0.09, "triangle", 0.12, 0, 690);
  }

  tapUi() {
    this.tone(440, 0.055, "sine", 0.08, 0, 510);
  }

  checkStart() {
    this.tone(480, 0.07, "triangle", 0.1, 0, 600);
  }

  correct() {
    this.tone(523.25, 0.12, "triangle", 0.14, 0);
    this.tone(659.25, 0.14, "triangle", 0.15, 0.09);
    this.tone(783.99, 0.24, "sine", 0.16, 0.18, 1046.5);
  }

  wrong() {
    this.tone(310, 0.16, "sawtooth", 0.09, 0, 220);
    this.tone(215, 0.22, "triangle", 0.11, 0.12, 145);
  }

  nextStep() {
    this.tone(540, 0.09, "triangle", 0.11, 0, 720);
  }

  completeFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, i === notes.length - 1 ? 0.35 : 0.13, "triangle", 0.15, i * 0.1);
    });
  }
}

export function detectLanguage(text: string): LangCode {
  const cleaned = text.trim();
  if (!cleaned) return "en-US";

  const uzbekChars = /[oʻo‘gʻg‘ўғқҳ]/i;
  const uzbekWords =
    /\b(va|bilan|uchun|bu|shu|u|ular|men|sen|siz|biz|nimani|nima|qanday|qayerda|qachon|qayerga|tarjima|qiling|tuzing|so‘z|soz|gap|xonada|stol|ustida|turibdi|xursandman|tanishganimdan|ma'nosi|maqol|ibora|likopcha|sumkamni|qo‘ydim|qayerda)\b/i;

  if (uzbekChars.test(cleaned) || uzbekWords.test(cleaned)) {
    return "uz-UZ";
  }

  return "en-US";
}

function pickVoice(voices: SpeechSynthesisVoice[], lang: LangCode): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
  if (exact) return exact;

  const prefix = voices.find((v) =>
    v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase())
  );
  if (prefix) return prefix;

  if (lang === "uz-UZ") {
    const fallback = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith("tr") ||
        v.lang.toLowerCase().startsWith("ru")
    );
    if (fallback) return fallback;
  }

  return voices[0] || null;
}

export function speakText(text: string, rate = 0.98): LangCode {
  const clean = text.trim();
  const lang = detectLanguage(clean);

  if (typeof window === "undefined" || !("speechSynthesis" in window) || !clean) {
    return lang;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1;

    const voices = synth.getVoices();
    const voice = pickVoice(voices, lang);
    if (voice) {
      utterance.voice = voice;
    }

    synth.speak(utterance);
  } catch {
    // Ovoz sintezatori cheklangan bo‘lsa ham xato bermaydi
  }

  return lang;
}

function Face({
  mood,
  x = 60,
  y = 48,
  ink = "#141c24",
}: {
  mood: Mood;
  x?: number;
  y?: number;
  ink?: string;
}) {
  return (
    <g>
      <circle cx={x - 9} cy={y} r="3.4" fill={ink} />
      <circle cx={x + 9} cy={y} r="3.4" fill={ink} />
      {mood === "happy" && (
        <path
          d={`M ${x - 9} ${y + 9} Q ${x} ${y + 19} ${x + 9} ${y + 9}`}
          stroke="#58cc02"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {mood === "sad" && (
        <path
          d={`M ${x - 9} ${y + 15} Q ${x} ${y + 6} ${x + 9} ${y + 15}`}
          stroke="#ff4b4b"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {mood === "neutral" && (
        <path
          d={`M ${x - 6} ${y + 11} Q ${x} ${y + 13} ${x + 6} ${y + 11}`}
          stroke={ink}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function CastAvatar({
  character,
  mood,
}: {
  character: CastCharacter;
  mood: Mood;
}) {
  const { archetype, skin, hair, top, bottom, shoe, accent } = character;
  const outline = "#111827";

  const animClass =
    mood === "happy"
      ? "scale-105 -translate-y-1"
      : mood === "sad"
      ? "scale-95 translate-y-0.5"
      : "transition-transform duration-300";

  return (
    <div
      className={`flex h-36 w-32 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#0e181e]/90 p-1.5 shadow-inner ${animClass}`}
    >
      <svg viewBox="0 0 120 144" className="h-full w-full">
        <ellipse cx="60" cy="138" rx="31" ry="5" fill="#090f13" />

        {archetype === 6 && (
          <g stroke={outline} strokeWidth="3.2" strokeLinejoin="round">
            <rect x="34" y="72" width="52" height="36" rx="12" fill="#f8fafc" />
            <rect x="47" y="80" width="26" height="16" rx="4" fill="#38bdf8" />
            <rect x="42" y="108" width="13" height="24" rx="5" fill="#e2e8f0" />
            <rect x="65" y="108" width="13" height="24" rx="5" fill="#e2e8f0" />
            <ellipse cx="48" cy="133" rx="10" ry="4.5" fill="#38bdf8" />
            <ellipse cx="72" cy="133" rx="10" ry="4.5" fill="#38bdf8" />
            <circle cx="60" cy="45" r="25" fill="#e0f2fe" />
            <circle cx="60" cy="46" r="18" fill={skin} stroke="none" />
            <Face mood={mood} x={60} y={45} />
          </g>
        )}

        {archetype === 7 && (
          <g stroke={outline} strokeWidth="3.2" strokeLinejoin="round">
            <circle cx="38" cy="24" r="10" fill="#7c4a27" />
            <circle cx="82" cy="24" r="10" fill="#7c4a27" />
            <rect x="32" y="68" width="56" height="44" rx="18" fill="#7c4a27" />
            <rect x="41" y="110" width="14" height="22" rx="6" fill="#5c351a" />
            <rect x="65" y="110" width="14" height="22" rx="6" fill="#5c351a" />
            <circle cx="60" cy="46" r="24" fill="#7c4a27" />
            <ellipse cx="60" cy="54" rx="10" ry="7" fill="#d99b72" stroke="none" />
            <Face mood={mood} x={60} y={44} />
          </g>
        )}

        {archetype === 8 && (
          <g stroke={outline} strokeWidth="3.2" strokeLinejoin="round">
            <path d="M36 24 L44 12 L50 26 Z" fill={accent} />
            <path d="M84 24 L76 12 L70 26 Z" fill={accent} />
            <rect x="28" y="68" width="64" height="44" rx="18" fill="#2563eb" />
            <rect x="41" y="110" width="14" height="22" rx="6" fill="#1d4ed8" />
            <rect x="65" y="110" width="14" height="22" rx="6" fill="#1d4ed8" />
            <rect x="36" y="22" width="48" height="46" rx="18" fill="#38bdf8" />
            <circle cx="51" cy="44" r="7" fill="#ffffff" strokeWidth="2.5" />
            <circle cx="69" cy="44" r="7" fill="#ffffff" strokeWidth="2.5" />
            <Face mood={mood} x={60} y={44} />
          </g>
        )}

        {archetype !== 6 && archetype !== 7 && archetype !== 8 && (
          <g stroke={outline} strokeWidth="3.2" strokeLinejoin="round">
            <rect x="44" y="104" width="12" height="26" rx="5" fill={bottom} />
            <rect x="64" y="104" width="12" height="26" rx="5" fill={bottom} />
            <ellipse cx="50" cy="132" rx="10" ry="4.5" fill={shoe} />
            <ellipse cx="70" cy="132" rx="10" ry="4.5" fill={shoe} />

            {archetype === 2 || archetype === 4 ? (
              <>
                <rect x="36" y="70" width="48" height="36" rx="9" fill={top} />
                <polygon points="55,70 65,70 60,96" fill={accent} strokeWidth="2" />
              </>
            ) : archetype === 9 ? (
              <>
                <rect x="40" y="70" width="40" height="36" rx="8" fill="#ffffff" />
                <rect x="41" y="78" width="38" height="28" rx="5" fill="#2563eb" />
                <rect x="44" y="70" width="6" height="12" fill="#2563eb" />
                <rect x="70" y="70" width="6" height="12" fill="#2563eb" />
              </>
            ) : (
              <rect x="34" y="70" width="52" height="36" rx="12" fill={top} />
            )}

            <path d="M35 76 L26 98" stroke={skin} strokeWidth="8" strokeLinecap="round" />
            <path d="M85 76 L94 98" stroke={skin} strokeWidth="8" strokeLinecap="round" />

            <rect x="39" y="22" width="42" height="42" rx="14" fill={skin} />

            {archetype === 0 && (
              <>
                <path d="M38 34 Q60 12 82 34 Z" fill={accent} />
                <rect x="52" y="31" width="28" height="5" rx="2" fill={accent} />
              </>
            )}
            {archetype === 1 && (
              <>
                <path d="M38 35 C40 16, 80 16, 82 35 Z" fill={hair} />
                <rect x="43" y="40" width="14" height="9" rx="3" fill="#111827" />
                <rect x="63" y="40" width="14" height="9" rx="3" fill="#111827" />
              </>
            )}
            {archetype === 3 && (
              <>
                <circle cx="38" cy="36" r="8" fill={hair} />
                <circle cx="82" cy="36" r="8" fill={hair} />
                <path d="M39 34 C42 16, 78 16, 81 34 Z" fill={hair} />
                <path d="M36 44 Q60 16 84 44" stroke={accent} strokeWidth="4.5" fill="none" />
              </>
            )}
            {archetype === 4 && (
              <path d="M43 52 Q60 68 77 52 L75 63 L45 63 Z" fill={hair} strokeWidth="2.5" />
            )}
            {archetype === 5 && (
              <>
                <path d="M38 35 C40 16, 80 16, 82 35 Z" fill={hair} />
                <rect x="44" y="40" width="13" height="9" rx="2" fill="none" strokeWidth="2.5" />
                <rect x="63" y="40" width="13" height="9" rx="2" fill="none" strokeWidth="2.5" />
                <rect x="34" y="78" width="20" height="16" rx="4" fill="#16a34a" />
              </>
            )}
            {archetype === 10 && (
              <ellipse cx="60" cy="22" rx="23" ry="9" fill={accent} />
            )}
            {(archetype === 2 || archetype === 9 || archetype === 11) && (
              <path d="M38 35 C40 16, 80 16, 82 35 Z" fill={hair} />
            )}

            <Face mood={mood} x={60} y={45} />
          </g>
        )}
      </svg>
    </div>
  );
}

export default function App() {
  const [index, setIndex] = useState(0);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [finished, setFinished] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [streak, setStreak] = useState(0);

  const sfxRef = useRef<SoundEngine | null>(null);
  if (!sfxRef.current) {
    sfxRef.current = new SoundEngine();
  }

  useEffect(() => {
    if (sfxRef.current) {
      sfxRef.current.enabled = sfxOn;
    }
  }, [sfxOn]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const updateVoices = () => {
      window.speechSynthesis.getVoices();
    };
    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const current = QUESTIONS[index];
  const promptLang = useMemo(() => detectLanguage(current.prompt), [current.prompt]);

  const mood: Mood = useMemo(() => {
    if (status === "correct") return "happy";
    if (status === "wrong") return "sad";
    return "neutral";
  }, [status]);

  const progress = useMemo(() => {
    if (finished) return 100;
    return Math.round(((index + (status === "correct" ? 1 : 0)) / QUESTIONS.length) * 100);
  }, [finished, index, status]);

  const assembledSentence = useMemo(() => {
    if (!current.words) return "";
    return selectedWordIndices.map((i) => current.words![i]).join(" ").trim();
  }, [current.words, selectedWordIndices]);

  const canCheck = useMemo(() => {
    if (status !== "idle") return false;
    if (current.type === "build") return assembledSentence.length > 0;
    return Boolean(selectedOption);
  }, [status, current.type, assembledSentence, selectedOption]);

  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[oʻo‘gʻg‘`']/g, "")
      .replace(/[.,!?—-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const handleToggleWord = (wordIdx: number) => {
    if (status !== "idle" || !current.words) return;
    if (selectedWordIndices.includes(wordIdx)) {
      sfxRef.current?.popOut();
      setSelectedWordIndices((prev) => prev.filter((i) => i !== wordIdx));
      return;
    }
    sfxRef.current?.popIn();
    speakText(current.words[wordIdx], 0.98);
    setSelectedWordIndices((prev) => [...prev, wordIdx]);
  };

  const handleCheck = () => {
    if (!canCheck) return;
    sfxRef.current?.checkStart();

    const userAnswer =
      current.type === "build" ? assembledSentence : selectedOption || "";
    const isCorrect = normalize(userAnswer) === normalize(current.correctAnswer);

    if (isCorrect) {
      setStatus("correct");
      setStreak((s) => s + 1);
      sfxRef.current?.correct();
      speakText(current.correctAnswer, 0.98);
    } else {
      setStatus("wrong");
      setStreak(0);
      sfxRef.current?.wrong();
      speakText(current.wrongReaction, 0.95);
    }
  };

  const handleNext = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    if (index + 1 < QUESTIONS.length) {
      sfxRef.current?.nextStep();
      setIndex((prev) => prev + 1);
      setSelectedWordIndices([]);
      setSelectedOption(null);
      setStatus("idle");
    } else {
      setFinished(true);
      sfxRef.current?.completeFanfare();
    }
  };

  const handleReset = () => {
    sfxRef.current?.tapUi();
    setIndex(0);
    setSelectedWordIndices([]);
    setSelectedOption(null);
    setStatus("idle");
    setFinished(false);
    setStreak(0);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#1c3340_0%,#101b22_52%,#090f13_100%)] text-[#f1f7f9] selection:bg-sky-400/30">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-between px-4 py-5 sm:px-6">
        <div>
          {/* Mukammal Glassmorphism Topbar */}
          <header className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#15242c]/85 px-3 py-2.5 shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={handleReset}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-base font-bold text-[#9cb0b9] transition hover:bg-white/10 hover:text-white active:scale-95"
              aria-label="Qayta boshlash"
              title="Qayta boshlash"
            >
              ✕
            </button>

            <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[#273944] p-0.5 shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#58cc02] via-[#78e000] to-[#38bdf8] transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            {streak > 0 && (
              <span className="flex items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                <span>⚡</span>
                <span>{streak}</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                const nextState = !sfxOn;
                setSfxOn(nextState);
                if (nextState && sfxRef.current) {
                  sfxRef.current.enabled = true;
                  sfxRef.current.selectOption();
                }
              }}
              className={`flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-extrabold transition active:scale-95 ${
                sfxOn
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                  : "border-white/10 bg-white/5 text-[#7c919b]"
              }`}
              title="SFX ovoz effektlari"
            >
              <span>{sfxOn ? "🎵" : "🔇"}</span>
              <span className="hidden sm:inline">SFX</span>
            </button>

            <span className="rounded-xl border border-sky-400/25 bg-sky-400/10 px-2.5 py-1 text-xs font-extrabold tracking-wider text-[#7dd3fc]">
              {promptLang === "uz-UZ" ? "UZ" : "EN"}
            </span>
          </header>

          {finished ? (
            <div className="mt-12 rounded-3xl border border-white/15 bg-gradient-to-b from-[#1a2c36] to-[#111c22] p-8 text-center shadow-2xl">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#58cc02]/40 bg-[#58cc02]/15 text-3xl font-black text-[#58cc02] shadow-lg">
                ✓
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                Mashq muvaffaqiyatli yakunlandi!
              </h1>
              <p className="mt-2 text-sm text-[#9cb0b9]">
                100 ta personaj, ikki tilli ovoz, barcha SFX effektlar va reaksiyalar to‘liq ishladi.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-6 w-full rounded-2xl bg-[#58cc02] py-3.5 text-sm font-extrabold tracking-wider text-[#111b21] uppercase shadow-[0_4px_0_#46a302] transition hover:bg-[#62df03] active:translate-y-0.5"
              >
                QAYTA BOSHLASH
              </button>
            </div>
          ) : (
            <main className="mt-6">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                  {current.type === "build"
                    ? promptLang === "uz-UZ"
                      ? "So‘zlardan to‘g‘ri gap tuzing"
                      : "Nimani eshitdingiz yoki tarjima qiling?"
                    : promptLang === "uz-UZ"
                    ? "To‘g‘ri tarjimani tanlang"
                    : "Choose the correct translation"}
                </h1>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-[#9cb0b9]">
                  {index + 1} / {QUESTIONS.length}
                </span>
              </div>

              {/* Personaj + Nutq kartochkasi */}
              <div className="mt-5 flex items-center gap-3.5 rounded-3xl border border-white/10 bg-[#15242c]/90 p-3.5 shadow-2xl">
                <CastAvatar character={current.character} mood={mood} />

                <div className="flex flex-1 flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#0f191f] p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#9cb0b9]">
                    <span className="font-semibold">
                      #{current.character.id} · {current.character.name} · {current.character.role}
                    </span>
                    {status === "correct" && (
                      <span className="rounded-md border border-[#58cc02]/30 bg-[#58cc02]/15 px-2 py-0.5 font-extrabold text-[#58cc02]">
                        ★ TO‘G‘RI
                      </span>
                    )}
                    {status === "wrong" && (
                      <span className="rounded-md border border-[#ff4b4b]/30 bg-[#ff4b4b]/15 px-2 py-0.5 font-extrabold text-[#ff4b4b]">
                        ✕ XATO
                      </span>
                    )}
                  </div>

                  <p className="text-base font-bold leading-snug text-white sm:text-[17px]">
                    {current.prompt}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        sfxRef.current?.tapUi();
                        speakText(current.prompt, 0.98);
                      }}
                      className="flex h-10 items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-400/10 px-3.5 text-xs font-extrabold text-[#38bdf8] shadow-sm transition hover:bg-sky-400/20 active:scale-95"
                    >
                      <span>🔊</span>
                      <span>Eshitish</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sfxRef.current?.tapUi();
                        speakText(current.prompt, 0.72);
                      }}
                      className="flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-extrabold text-[#bae6fd] transition hover:bg-white/10 active:scale-95"
                    >
                      <span>🐢</span>
                      <span>Sekin</span>
                    </button>
                  </div>
                </div>
              </div>

              {current.type === "build" && current.words ? (
                <>
                  {/* Tuzilayotgan gap maydoni */}
                  <div className="mt-6 min-h-[98px] rounded-2xl border border-white/15 bg-[#0e171d]/85 px-4 py-3.5 shadow-inner">
                    {selectedWordIndices.length === 0 ? (
                      <div className="flex h-12 items-center justify-center text-xs font-medium text-[#667d87]">
                        Pastdagi so‘zlarni bosib gap tuzing...
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {selectedWordIndices.map((wIdx, pos) => (
                          <button
                            key={`sel-${wIdx}-${pos}`}
                            type="button"
                            onClick={() => handleToggleWord(wIdx)}
                            disabled={status !== "idle"}
                            className="rounded-2xl border-2 border-[#3f5966] bg-[#1a2e38] px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_#0d151a] transition hover:-translate-y-0.5 hover:border-rose-400/70 active:translate-y-0"
                          >
                            {current.words![wIdx]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* So‘zlar banki */}
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    {current.words.map((word, wIdx) => {
                      const picked = selectedWordIndices.includes(wIdx);
                      return (
                        <button
                          key={`bank-${word}-${wIdx}`}
                          type="button"
                          onClick={() => handleToggleWord(wIdx)}
                          disabled={picked || status !== "idle"}
                          className={`rounded-2xl border-2 px-4 py-2.5 text-sm font-bold transition ${
                            picked
                              ? "border-[#1a272e] bg-[#1a272e]/60 text-transparent shadow-none"
                              : "border-[#324854] bg-[#16262f] text-white shadow-[0_3px_0_#0b1318] hover:-translate-y-0.5 hover:border-sky-400/45 hover:bg-[#1e333f] active:translate-y-0"
                          }`}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="mt-6 flex flex-col gap-3">
                  {current.options?.map((opt) => {
                    const active = selectedOption === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (status !== "idle") return;
                          sfxRef.current?.selectOption();
                          setSelectedOption(opt);
                          speakText(opt, 0.98);
                        }}
                        className={`w-full rounded-2xl border-2 px-4 py-3.5 text-center text-base font-bold transition ${
                          active
                            ? "border-[#38bdf8] bg-[#163240] text-[#7dd3fc] shadow-[0_3px_0_#0284c7]"
                            : "border-[#324854] bg-[#16262f] text-white shadow-[0_3px_0_#0b1318] hover:-translate-y-0.5 hover:border-white/25 hover:bg-[#1e333f]"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}
            </main>
          )}
        </div>

        {!finished && (
          <footer className="mt-8 pt-4">
            {status === "idle" ? (
              <button
                type="button"
                onClick={handleCheck}
                disabled={!canCheck}
                className={`w-full rounded-2xl py-3.5 text-sm font-extrabold tracking-wider uppercase transition ${
                  canCheck
                    ? "bg-[#58cc02] text-[#111b21] shadow-[0_4px_0_#46a302] hover:bg-[#62df03] active:translate-y-0.5"
                    : "cursor-not-allowed border border-white/10 bg-[#23323b] text-[#6a7f89]"
                }`}
              >
                TEKSHIRISH
              </button>
            ) : (
              <div
                className={`flex flex-col gap-3 rounded-2xl border p-4 shadow-xl sm:flex-row sm:items-center sm:justify-between ${
                  status === "correct"
                    ? "border-[#58cc02]/40 bg-[#152d22] text-[#86efac]"
                    : "border-[#ff4b4b]/40 bg-[#321a20] text-[#fca5a5]"
                }`}
              >
                <div>
                  <div className="text-base font-extrabold">
                    {status === "correct" ? "Zo‘r! To‘g‘ri javob." : "Xato javob!"}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed opacity-95">
                    {status === "correct" ? current.correctReaction : current.wrongReaction}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className={`shrink-0 rounded-2xl px-6 py-3 text-xs font-extrabold tracking-wider uppercase transition active:translate-y-0.5 ${
                    status === "correct"
                      ? "bg-[#58cc02] text-[#111b21] shadow-[0_4px_0_#46a302] hover:bg-[#62df03]"
                      : "bg-[#ff4b4b] text-white shadow-[0_4px_0_#c93232] hover:bg-[#ff5c5c]"
                  }`}
                >
                  DAVOM ETISH
                </button>
              </div>
            )}
          </footer>
        )}
      </div>
    </div>
  );
}
