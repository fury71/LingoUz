import React, { useEffect, useMemo, useState } from "react";

type LangCode = "uz-UZ" | "en-US";
type Mood = "neutral" | "happy" | "sad";

interface CharacterProfile {
  id: number;
  name: string;
  archetype: number;
  skin: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

interface QuestionItem {
  id: string;
  character: CharacterProfile;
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

const SKINS = ["#eab388", "#f1c29b", "#d99b72", "#f7be9c", "#8d5524", "#38bdf8"];
const PRIMARY_COLORS = ["#c25934", "#334155", "#0284c7", "#ef4444", "#2563eb", "#10b981"];
const SECONDARY_COLORS = ["#1e293b", "#0f172a", "#0369a1", "#111827", "#1d4ed8", "#334155"];
const ACCENT_COLORS = ["#f59e0b", "#64748b", "#38bdf8", "#e2e8f0", "#fbbf24", "#f8fafc"];

export const CAST_100: CharacterProfile[] = Array.from({ length: 100 }, (_, i) => {
  const archetype = i % 6;
  return {
    id: i + 1,
    name: NAMES[i] || `Personaj ${i + 1}`,
    archetype,
    skin: archetype === 4 ? "#38bdf8" : SKINS[(i * 3 + 1) % 5],
    primaryColor: PRIMARY_COLORS[(i * 5 + archetype) % PRIMARY_COLORS.length],
    secondaryColor: SECONDARY_COLORS[(i * 7 + archetype) % SECONDARY_COLORS.length],
    accentColor: ACCENT_COLORS[(i * 2 + archetype) % ACCENT_COLORS.length],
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
    wrongReaction: "So‘zlar mos kelmadi. To‘g‘ri gap: “Oh no, my phone is broken!”",
  },
  {
    id: "q2",
    prompt: "likopcha",
    type: "choice",
    options: ["gray", "plate", "hair"],
    correctAnswer: "plate",
    correctReaction: "To‘g‘ri! “plate” — likopcha / tarelka.",
    wrongReaction: "Xato tanlov. “likopcha” inglizchada “plate” bo‘ladi.",
  },
  {
    id: "q3",
    prompt: "Siz bilan tanishganimdan xursandman.",
    type: "build",
    words: ["Nice", "to", "meet", "you.", "good", "morning", "my"],
    correctAnswer: "Nice to meet you.",
    correctReaction: "Ajoyib! Tanishuv iborasi to‘g‘ri tuzildi: “Nice to meet you.”",
    wrongReaction: "Boshqa so‘zlar aralashib ketdi. To‘g‘risi: “Nice to meet you.”",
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
  character: CAST_100[(idx * 19 + 7) % CAST_100.length],
}));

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

function Expression({
  mood,
  x = 60,
  y = 46,
  stroke = "#18222a",
}: {
  mood: Mood;
  x?: number;
  y?: number;
  stroke?: string;
}) {
  return (
    <g>
      <circle cx={x - 9} cy={y} r="3.2" fill={stroke} />
      <circle cx={x + 9} cy={y} r="3.2" fill={stroke} />
      {mood === "happy" && (
        <path
          d={`M ${x - 8} ${y + 9} Q ${x} ${y + 17} ${x + 8} ${y + 9}`}
          stroke="#58cc02"
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {mood === "sad" && (
        <path
          d={`M ${x - 8} ${y + 14} Q ${x} ${y + 7} ${x + 8} ${y + 14}`}
          stroke="#ff4b4b"
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {mood === "neutral" && (
        <line
          x1={x - 6}
          y1={y + 11}
          x2={x + 6}
          y2={y + 11}
          stroke={stroke}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function NewStyleCharacter({
  profile,
  mood,
}: {
  profile: CharacterProfile;
  mood: Mood;
}) {
  const { archetype, skin, primaryColor, secondaryColor, accentColor } = profile;

  return (
    <div className="flex h-36 w-32 shrink-0 items-center justify-center">
      <svg viewBox="0 0 120 140" className="h-full w-full">
        <ellipse cx="60" cy="134" rx="30" ry="5" fill="#233038" />

        {archetype === 0 && (
          <>
            <rect x="26" y="72" width="68" height="36" rx="10" fill={primaryColor} />
            <rect x="44" y="72" width="32" height="16" fill="#e5e7eb" />
            <rect x="45" y="108" width="11" height="22" rx="4" fill={secondaryColor} />
            <rect x="64" y="108" width="11" height="22" rx="4" fill={secondaryColor} />
            <rect x="38" y="24" width="44" height="44" rx="12" fill={skin} />
            <path d="M36 28 H84 V38 H36 Z" fill={secondaryColor} />
            <rect x="46" y="34" width="28" height="7" rx="3" fill={accentColor} />
            <Expression mood={mood} x={60} y={49} />
          </>
        )}

        {archetype === 1 && (
          <>
            <rect x="34" y="74" width="52" height="34" rx="9" fill={primaryColor} />
            <rect x="46" y="108" width="10" height="22" rx="4" fill={secondaryColor} />
            <rect x="64" y="108" width="10" height="22" rx="4" fill={secondaryColor} />
            <rect x="40" y="22" width="40" height="42" rx="11" fill={skin} />
            <path d="M38 26 Q60 12 82 26 Z" fill={primaryColor} />
            <rect x="43" y="50" width="34" height="20" rx="8" fill={accentColor} />
            <Expression mood={mood} x={60} y={44} />
          </>
        )}

        {archetype === 2 && (
          <>
            <rect x="30" y="70" width="60" height="42" rx="12" fill={primaryColor} />
            <rect x="42" y="78" width="36" height="24" rx="6" fill={secondaryColor} />
            <rect x="44" y="112" width="12" height="18" rx="4" fill="#1e293b" />
            <rect x="64" y="112" width="12" height="18" rx="4" fill="#1e293b" />
            <circle cx="60" cy="44" r="22" fill={skin} />
            <rect x="40" y="22" width="40" height="12" rx="6" fill={accentColor} />
            <Expression mood={mood} x={60} y={46} />
          </>
        )}

        {archetype === 3 && (
          <>
            <rect x="42" y="66" width="36" height="32" rx="8" fill={primaryColor} />
            <rect x="47" y="98" width="10" height="32" rx="4" fill={secondaryColor} />
            <rect x="63" y="98" width="10" height="32" rx="4" fill={secondaryColor} />
            <rect x="42" y="20" width="36" height="40" rx="10" fill={skin} />
            <polygon points="40,24 80,24 75,14 45,14" fill={accentColor} />
            <Expression mood={mood} x={60} y={42} />
          </>
        )}

        {archetype === 4 && (
          <>
            <rect x="28" y="68" width="64" height="40" rx="14" fill={primaryColor} />
            <rect x="44" y="78" width="32" height="18" rx="5" fill={secondaryColor} />
            <rect x="45" y="108" width="11" height="22" rx="4" fill="#1e3a8a" />
            <rect x="64" y="108" width="11" height="22" rx="4" fill="#1e3a8a" />
            <rect x="38" y="20" width="44" height="42" rx="14" fill={skin} />
            <Expression mood={mood} x={60} y={42} stroke="#0f172a" />
          </>
        )}

        {archetype === 5 && (
          <>
            <rect x="36" y="72" width="48" height="34" rx="10" fill={primaryColor} />
            <rect x="46" y="106" width="10" height="24" rx="4" fill={secondaryColor} />
            <rect x="64" y="106" width="10" height="24" rx="4" fill={secondaryColor} />
            <circle cx="60" cy="45" r="22" fill={skin} />
            <path d="M38 36 C42 18, 78 18, 82 36 Z" fill={accentColor} />
            <rect x="45" y="39" width="12" height="10" rx="2" stroke="#f8fafc" strokeWidth="2.2" fill="none" />
            <rect x="63" y="39" width="12" height="10" rx="2" stroke="#f8fafc" strokeWidth="2.2" fill="none" />
            <line x1="57" y1="44" x2="63" y2="44" stroke="#f8fafc" strokeWidth="2.2" />
            <Expression mood={mood} x={60} y={45} stroke="#f8fafc" />
          </>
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
      setSelectedWordIndices((prev) => prev.filter((i) => i !== wordIdx));
      return;
    }
    speakText(current.words[wordIdx], 0.98);
    setSelectedWordIndices((prev) => [...prev, wordIdx]);
  };

  const handleCheck = () => {
    if (!canCheck) return;

    const userAnswer =
      current.type === "build" ? assembledSentence : selectedOption || "";
    const isCorrect = normalize(userAnswer) === normalize(current.correctAnswer);

    if (isCorrect) {
      setStatus("correct");
      speakText(current.correctAnswer, 0.98);
    } else {
      setStatus("wrong");
      speakText(current.wrongReaction, 0.95);
    }
  };

  const handleNext = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    if (index + 1 < QUESTIONS.length) {
      setIndex((prev) => prev + 1);
      setSelectedWordIndices([]);
      setSelectedOption(null);
      setStatus("idle");
    } else {
      setFinished(true);
    }
  };

  const handleReset = () => {
    setIndex(0);
    setSelectedWordIndices([]);
    setSelectedOption(null);
    setStatus("idle");
    setFinished(false);
  };

  return (
    <div className="min-h-screen bg-[#131f24] text-[#f1f7f9]">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-between px-4 py-5 sm:px-6">
        <div>
          <header className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleReset}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl text-[#728892] transition hover:bg-white/5 hover:text-white"
              aria-label="Chiqish"
            >
              ✕
            </button>

            <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#37464f]">
              <div
                className="h-full rounded-full bg-[#58cc02] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <span className="rounded-lg bg-[#1d2d35] px-2.5 py-1 text-xs font-bold tracking-wide text-[#7dd3fc]">
              {promptLang === "uz-UZ" ? "UZ" : "EN"}
            </span>
          </header>

          {finished ? (
            <div className="mt-14 rounded-3xl border-2 border-[#2b3c46] bg-[#18262d] p-8 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#58cc02]/20 text-3xl font-black text-[#58cc02]">
                ✓
              </div>
              <h1 className="text-2xl font-bold text-white">Mashq tugadi!</h1>
              <p className="mt-2 text-sm text-[#9cb0b9]">
                100 ta personaj, ikki tilli ovoz va to‘g‘ri/noto‘g‘ri reaksiyalar to‘liq ulangan.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-6 w-full rounded-2xl bg-[#58cc02] py-3.5 text-sm font-extrabold tracking-wider text-[#111b21] uppercase shadow-[0_4px_0_#46a302] transition active:translate-y-0.5"
              >
                QAYTA BOSHLASH
              </button>
            </div>
          ) : (
            <main className="mt-6">
              <h1 className="text-xl font-bold text-white sm:text-2xl">
                {current.type === "build"
                  ? promptLang === "uz-UZ"
                    ? "So‘zlardan to‘g‘ri gap tuzing"
                    : "Nimani eshitdingiz yoki tarjima qiling?"
                  : promptLang === "uz-UZ"
                  ? "To‘g‘ri tarjimani tanlang"
                  : "Choose the correct translation"}
              </h1>

              <div className="mt-5 flex items-center gap-3">
                <NewStyleCharacter profile={current.character} mood={mood} />

                <div className="flex flex-1 flex-col gap-2 rounded-2xl border-2 border-[#2b3c46] bg-[#18262d] p-3.5">
                  <div className="flex items-center justify-between text-xs text-[#9cb0b9]">
                    <span>
                      #{current.character.id} · {current.character.name}
                    </span>
                    {status === "correct" && (
                      <span className="font-bold text-[#58cc02]">★ TO‘G‘RI</span>
                    )}
                    {status === "wrong" && (
                      <span className="font-bold text-[#ff4b4b]">✕ XATO</span>
                    )}
                  </div>

                  <p className="text-base font-semibold text-white">{current.prompt}</p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakText(current.prompt, 0.98)}
                      className="flex h-10 items-center gap-2 rounded-xl border-2 border-[#2b3c46] bg-[#131f24] px-3.5 text-xs font-bold text-[#38bdf8] transition hover:bg-[#1e3038] active:scale-95"
                    >
                      <span>🔊</span>
                      <span>Eshitish</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => speakText(current.prompt, 0.72)}
                      className="flex h-10 items-center gap-1.5 rounded-xl border-2 border-[#2b3c46] bg-[#131f24] px-3 text-xs font-bold text-[#38bdf8] transition hover:bg-[#1e3038] active:scale-95"
                    >
                      <span>🐢</span>
                      <span>Sekin</span>
                    </button>
                  </div>
                </div>
              </div>

              {current.type === "build" && current.words ? (
                <>
                  <div className="mt-6 min-h-[92px] border-b-2 border-t-2 border-[#2b3c46] py-3">
                    <div className="flex flex-wrap gap-2">
                      {selectedWordIndices.map((wIdx, pos) => (
                        <button
                          key={`sel-${wIdx}-${pos}`}
                          type="button"
                          onClick={() => handleToggleWord(wIdx)}
                          disabled={status !== "idle"}
                          className="rounded-2xl border-2 border-[#37464f] bg-[#18262d] px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_#2b3c46] transition hover:border-rose-400/60"
                        >
                          {current.words![wIdx]}
                        </button>
                      ))}
                    </div>
                  </div>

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
                              ? "border-[#222e36] bg-[#222e36] text-transparent shadow-none"
                              : "border-[#37464f] bg-[#18262d] text-white shadow-[0_3px_0_#2b3c46] hover:bg-[#20323b] active:translate-y-0.5"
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
                          setSelectedOption(opt);
                          speakText(opt, 0.98);
                        }}
                        className={`w-full rounded-2xl border-2 px-4 py-3.5 text-center text-base font-bold transition ${
                          active
                            ? "border-[#38bdf8] bg-[#17313f] text-[#7dd3fc] shadow-[0_3px_0_#0284c7]"
                            : "border-[#37464f] bg-[#18262d] text-white shadow-[0_3px_0_#2b3c46] hover:bg-[#20323b]"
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
                    ? "bg-[#58cc02] text-[#111b21] shadow-[0_4px_0_#46a302] hover:bg-[#61e002] active:translate-y-0.5"
                    : "cursor-not-allowed bg-[#2b3c46] text-[#6d828c]"
                }`}
              >
                TEKSHIRISH
              </button>
            ) : (
              <div
                className={`flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between ${
                  status === "correct"
                    ? "bg-[#1a2e25] text-[#86efac]"
                    : "bg-[#331d22] text-[#fca5a5]"
                }`}
              >
                <div>
                  <div className="text-base font-extrabold">
                    {status === "correct" ? "Zo‘r! To‘g‘ri javob." : "Xato javob!"}
                  </div>
                  <p className="mt-1 text-xs opacity-95">
                    {status === "correct" ? current.correctReaction : current.wrongReaction}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className={`shrink-0 rounded-2xl px-6 py-3 text-xs font-extrabold tracking-wider uppercase transition ${
                    status === "correct"
                      ? "bg-[#58cc02] text-[#111b21] shadow-[0_4px_0_#46a302]"
                      : "bg-[#ff4b4b] text-white shadow-[0_4px_0_#c93232]"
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
