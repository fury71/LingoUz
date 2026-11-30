import React, { useState } from 'react';
import { ArrowLeft, Bell, Check, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { Mascot } from '../components/Mascot';
import { FlagSvg } from '../components/FlagSvg';
import { AppleEmoji } from '../components/AppleEmoji';
import { AvatarVisual } from '../components/AvatarVisual';
import { ALL_COURSES } from '../data/courses';
import { AVATAR_OPTIONS } from '../data/shopAndAchievements';
import { getPlacementTestExercises } from '../data/english';
import { useAppStore } from '../store/useAppStore';
import { LessonRunner } from '../features/lessons/LessonRunner';
import { playPop, playTap } from '../audio/soundEngine';

interface OnboardingPageProps {
  onDone: () => void;
}

const SOURCES = [
  { id: 'telegram', label: 'Telegram / YouTube', emoji: '📱' },
  { id: 'friends', label: "Do'stlar tavsiyasi", emoji: '🤝' },
  { id: 'search', label: 'Google Play / Qidiruv', emoji: '🔍' },
  { id: 'instagram', label: 'Instagram / TikTok', emoji: '🎬' },
  { id: 'school', label: 'Maktab yoki universitet', emoji: '🎓' },
];

const PROFICIENCY_LEVELS = [
  { level: 0, label: 'Mutlaqo yangiman', bars: 1 },
  { level: 1, label: 'Bir nechta so‘zni bilaman', bars: 2 },
  { level: 2, label: 'Oddiy suhbatlarni tushunaman', bars: 3 },
  { level: 3, label: 'Ko‘p mavzularda gapira olaman', bars: 4 },
  { level: 4, label: 'Erkin muloqot qila olaman', bars: 5 },
];

const REASONS = [
  { id: 'career', label: 'Ish va karyera', emoji: '💼' },
  { id: 'travel', label: 'Sayohat qilish', emoji: '✈️' },
  { id: 'study', label: 'O‘qish va imtihonlar', emoji: '📚' },
  { id: 'brain', label: 'Xotira va zakovat', emoji: '🧠' },
  { id: 'friends', label: 'Do‘stlar va muloqot', emoji: '🌍' },
  { id: 'culture', label: 'Kino va musiqa', emoji: '🎬' },
];

export const OnboardingPage: React.FC<OnboardingPageProps> = ({ onDone }) => {
  const { completeOnboarding, equippedOutfit } = useAppStore();

  const [step, setStep] = useState(0); // 0..6
  const [selectedCourseId, setSelectedCourseId] = useState('en');
  const [showAllLangs, setShowAllLangs] = useState(false);
  const [source, setSource] = useState('');
  const [proficiencyLevel, setProficiencyLevel] = useState(0);
  const [reasons, setReasons] = useState<string[]>([]);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<5 | 10 | 15 | 20>(10);
  const [reminderTime, setReminderTime] = useState('19:00');
  const [reminderSaved, setReminderSaved] = useState(false);

  // Placement test or Demo lesson mode
  const [runningPlacement, setRunningPlacement] = useState(false);
  const [runningDemo, setRunningDemo] = useState(false);
  const [demoCompleted, setDemoCompleted] = useState(false);

  // Step 7: Profile creation
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarIdx, setAvatarIdx] = useState(0);
  const [forgotMsg, setForgotMsg] = useState('');
  const [formError, setFormError] = useState('');

  if (runningPlacement) {
    return (
      <LessonRunner
        titleUz="Darajani aniqlash testi"
        courseId={selectedCourseId}
        courseNameUz="Ingliz tili"
        speechLang="en-US"
        exercises={getPlacementTestExercises()}
        isDemo
        onExit={() => setRunningPlacement(false)}
        onComplete={(summary) => {
          const lvl = summary.accuracy >= 80 ? 3 : summary.accuracy >= 50 ? 2 : 1;
          setProficiencyLevel(lvl);
          setRunningPlacement(false);
          setStep(4);
        }}
      />
    );
  }

  if (runningDemo) {
    return (
      <LessonRunner
        titleUz="Tezkor tanishuv darsi"
        courseId={selectedCourseId}
        courseNameUz="Ingliz tili"
        speechLang="en-US"
        exercises={getPlacementTestExercises().slice(0, 3)}
        isDemo
        onExit={() => {
          setRunningDemo(false);
          setDemoCompleted(true);
        }}
        onComplete={() => {
          setDemoCompleted(true);
        }}
      />
    );
  }

  const totalSteps = 6;
  const progressPct = Math.round((step / totalSteps) * 100);

  const handleRequestReminder = async () => {
    playPop();
    setReminderSaved(true);
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore permission deny
      }
    }
  };

  const finishAsGuest = () => {
    playPop();
    const av = AVATAR_OPTIONS[avatarIdx] || AVATAR_OPTIONS[0];
    completeOnboarding(
      {
        completed: true,
        selectedCourseId,
        source,
        proficiencyLevel,
        reasons,
        dailyGoalMinutes,
        reminderTime,
      },
      {
        nickname: nickname.trim() || "O'zbekistonlik o'quvchi",
        avatarEmoji: av.emoji,
        avatarBg: av.bg,
        isGuest: true,
      }
    );
    onDone();
  };

  const finishWithAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (nickname.trim().length < 2) {
      setFormError('Iltimos, kamida 2 ta harfli nik kiriting.');
      return;
    }
    if (!email.includes('@')) {
      setFormError('To‘g‘ri elektron pochta manzilini kiriting.');
      return;
    }
    if (password.length < 6) {
      setFormError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak.');
      return;
    }
    playPop();
    const av = AVATAR_OPTIONS[avatarIdx] || AVATAR_OPTIONS[0];
    completeOnboarding(
      {
        completed: true,
        selectedCourseId,
        source,
        proficiencyLevel,
        reasons,
        dailyGoalMinutes,
        reminderTime,
      },
      {
        nickname: nickname.trim(),
        email: email.trim(),
        isGuest: false,
        avatarEmoji: av.emoji,
        avatarBg: av.bg,
      }
    );
    onDone();
  };

  const popularCourses = ALL_COURSES.filter((c) => c.popular);
  const extraCourses = ALL_COURSES.filter((c) => !c.popular);

  return (
    <div className="min-h-screen bg-[#131F24] text-white flex flex-col">
      {/* Progress bar header for steps 1..6 */}
      {step > 0 && (
        <header className="max-w-xl w-full mx-auto px-4 pt-5 pb-2 flex items-center gap-3">
          <button
            onClick={() => {
              playTap();
              setStep((s) => Math.max(0, s - 1));
            }}
            aria-label="Orqaga"
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#1A2C32] cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1 h-3 rounded-full bg-[#37464F] overflow-hidden">
            <div
              className="h-full bg-[#22C55E] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(10, progressPct)}%` }}
            />
          </div>
        </header>
      )}

      <main className="flex-1 max-w-xl w-full mx-auto px-5 py-6 flex flex-col justify-between">
        {/* STEP 0: SPLASH */}
        {step === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-7">
            <img
              src="/logo.png"
              alt="LingoUz"
              className="w-60 max-w-full rounded-3xl bg-white p-3 object-contain shadow-2xl border-2 border-[#37464F]"
            />
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight">LingoUz</h1>
              <p className="text-slate-300 font-bold text-base">
                Til va ko‘nikmalarni o‘rganish platformasi
              </p>
            </div>
            <div className="w-full max-w-sm flex flex-col gap-3 mt-4">
              <button
                onClick={() => {
                  playPop();
                  setStep(1);
                }}
                className="w-full py-4 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 text-white font-black text-base tracking-wide active:translate-y-[3px] active:border-b-2 cursor-pointer"
              >
                BOSHLASH
              </button>
              <button
                onClick={() => {
                  playTap();
                  setStep(6);
                }}
                className="w-full py-3.5 rounded-2xl bg-[#1A2C32] border-2 border-[#37464F] border-b-4 text-[#1CB0F6] font-black text-sm tracking-wide cursor-pointer"
              >
                MENDA ALLAQACHON HISOB BOR
              </button>
            </div>
          </div>
        )}

        {/* STEP 1: LINGOMAN WELCOME */}
        {step === 1 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-6">
            <div className="rounded-2xl bg-[#1A2C32] border-2 border-[#37464F] p-5 max-w-sm relative">
              <p className="text-lg font-extrabold leading-relaxed">
                Salom! Men <span className="text-[#22C55E]">Lingoman</span> — LingoUz’dagi shaxsiy
                o‘quv hamrohingizman! Keling, o‘quv rejangizni birga tuzamiz.
              </p>
            </div>
            <Mascot mood="welcome" size={180} outfit={equippedOutfit} />
            <button
              onClick={() => {
                playPop();
                setStep(2);
              }}
              className="w-full max-w-sm py-4 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 text-white font-black text-base cursor-pointer"
            >
              DAVOM ETISH
            </button>
          </div>
        )}

        {/* STEP 2: COURSE PICKER */}
        {step === 2 && (
          <div className="flex-1 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <Mascot mood="clipboard" size={76} />
              <div className="rounded-2xl bg-[#1A2C32] border-2 border-[#37464F] p-3.5 flex-1">
                <p className="font-extrabold text-sm sm:text-base">
                  Nimani o‘rganishni xohlaysiz?
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {popularCourses.map((c) => {
                const active = selectedCourseId === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      playTap();
                      setSelectedCourseId(c.id);
                    }}
                    className={`p-3.5 rounded-2xl border-2 border-b-4 flex items-center gap-2.5 text-left transition cursor-pointer ${
                      active
                        ? 'bg-[#22C55E]/20 border-[#22C55E]'
                        : 'bg-[#1A2C32] border-[#37464F]'
                    }`}
                  >
                    {c.flagCode ? (
                      <FlagSvg code={c.flagCode} className="w-9 h-6 shrink-0" />
                    ) : (
                      <AppleEmoji
                        emoji={c.category === 'math' ? '🧮' : c.category === 'chess' ? '♟️' : '🎵'}
                        size={26}
                      />
                    )}
                    <div className="min-w-0">
                      <div className="font-black text-sm truncate">{c.nameUz}</div>
                      <div className="text-[11px] font-bold text-slate-400 truncate">
                        {c.nativeName}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Collapsible: O'zbek tilini bilganlar uchun */}
            <div className="rounded-2xl border-2 border-[#37464F] bg-[#1A2C32] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowAllLangs((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between font-extrabold text-sm cursor-pointer"
              >
                <span>O‘zbek tilini bilganlar uchun (40+ til)</span>
                {showAllLangs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showAllLangs && (
                <div className="px-3 pb-3 grid grid-cols-2 gap-2 max-h-56 overflow-y-auto">
                  {extraCourses.map((c) => {
                    const active = selectedCourseId === c.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          playTap();
                          setSelectedCourseId(c.id);
                        }}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2 text-xs font-extrabold cursor-pointer ${
                          active
                            ? 'bg-[#22C55E]/20 border-[#22C55E]'
                            : 'bg-[#131F24] border-[#37464F]'
                        }`}
                      >
                        {c.flagCode && <FlagSvg code={c.flagCode} className="w-6 h-4 shrink-0" />}
                        <span className="truncate">{c.nameUz}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                playPop();
                setStep(3);
              }}
              className="mt-auto w-full py-4 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 font-black cursor-pointer"
            >
              DAVOM ETISH
            </button>
          </div>
        )}

        {/* STEP 3: REFERRAL SOURCE + PROFICIENCY LEVEL */}
        {step === 3 && (
          <div className="flex-1 flex flex-col gap-5">
            <div>
              <h2 className="text-xl font-black mb-3">LingoUz haqida qayerdan eshitdingiz?</h2>
              <div className="grid grid-cols-1 gap-2">
                {SOURCES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      playTap();
                      setSource(s.id);
                    }}
                    className={`px-4 py-3 rounded-2xl border-2 border-b-4 flex items-center gap-3 font-extrabold text-sm cursor-pointer ${
                      source === s.id
                        ? 'bg-[#1CB0F6]/20 border-[#1CB0F6]'
                        : 'bg-[#1A2C32] border-[#37464F]'
                    }`}
                  >
                    <AppleEmoji emoji={s.emoji} size={22} />
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-black">Hozirgi darajangiz qanday?</h2>
                <button
                  type="button"
                  onClick={() => setRunningPlacement(true)}
                  className="text-xs font-black text-[#1CB0F6] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Daraja testini topshirish</span>
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {PROFICIENCY_LEVELS.map((p) => (
                  <button
                    key={p.level}
                    onClick={() => {
                      playTap();
                      setProficiencyLevel(p.level);
                    }}
                    className={`px-4 py-3 rounded-2xl border-2 border-b-4 flex items-center gap-3 font-extrabold text-sm cursor-pointer ${
                      proficiencyLevel === p.level
                        ? 'bg-[#22C55E]/20 border-[#22C55E]'
                        : 'bg-[#1A2C32] border-[#37464F]'
                    }`}
                  >
                    <div className="flex items-end gap-0.5 h-5">
                      {[1, 2, 3, 4, 5].map((b) => (
                        <div
                          key={b}
                          className={`w-1.5 rounded-full ${
                            b <= p.bars ? 'bg-[#1CB0F6]' : 'bg-[#37464F]'
                          }`}
                          style={{ height: `${b * 3 + 4}px` }}
                        />
                      ))}
                    </div>
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                playPop();
                setStep(4);
              }}
              className="mt-auto w-full py-4 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 font-black cursor-pointer"
            >
              DAVOM ETISH
            </button>
          </div>
        )}

        {/* STEP 4: REASONS + DAILY GOAL */}
        {step === 4 && (
          <div className="flex-1 flex flex-col gap-5">
            <div>
              <h2 className="text-xl font-black mb-1">Nima maqsadda o‘rganyapsiz?</h2>
              <p className="text-xs font-bold text-slate-400 mb-3">Bir nechta sabab tanlashingiz mumkin</p>
              <div className="grid grid-cols-2 gap-2.5">
                {REASONS.map((r) => {
                  const active = reasons.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      onClick={() => {
                        playTap();
                        setReasons((prev) =>
                          prev.includes(r.id) ? prev.filter((x) => x !== r.id) : [...prev, r.id]
                        );
                      }}
                      className={`p-3 rounded-2xl border-2 border-b-4 flex items-center gap-2.5 font-extrabold text-xs sm:text-sm cursor-pointer ${
                        active
                          ? 'bg-[#22C55E]/20 border-[#22C55E]'
                          : 'bg-[#1A2C32] border-[#37464F]'
                      }`}
                    >
                      <AppleEmoji emoji={r.emoji} size={22} />
                      <span>{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-black mb-2">Kunlik maqsadingiz</h2>
              <div className="grid grid-cols-2 gap-2.5">
                {([5, 10, 15, 20] as const).map((min) => (
                  <button
                    key={min}
                    onClick={() => {
                      playTap();
                      setDailyGoalMinutes(min);
                    }}
                    className={`p-3.5 rounded-2xl border-2 border-b-4 flex items-center justify-between font-black cursor-pointer ${
                      dailyGoalMinutes === min
                        ? 'bg-[#FF9600]/20 border-[#FF9600]'
                        : 'bg-[#1A2C32] border-[#37464F]'
                    }`}
                  >
                    <span>{min} daqiqa / kun</span>
                    <span className="text-xs font-bold text-slate-400">
                      {min === 5 ? 'Yengil' : min === 10 ? 'Odatiy' : min === 15 ? 'Jiddiy' : 'Tezkor'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                playPop();
                setStep(5);
              }}
              className="mt-auto w-full py-4 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 font-black cursor-pointer"
            >
              DAVOM ETISH
            </button>
          </div>
        )}

        {/* STEP 5: REMINDER + SHORT DEMO LESSON */}
        {step === 5 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-6">
            <Mascot mood={demoCompleted ? 'happy' : 'thinking'} size={140} />
            <h2 className="text-2xl font-black">Kunlik eslatma va ilk mashq</h2>
            <div className="w-full rounded-2xl bg-[#1A2C32] border-2 border-[#37464F] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#FFC800]" />
                  <span>Eslatma vaqti</span>
                </span>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="rounded-xl bg-[#131F24] border border-[#37464F] px-3 py-1.5 font-black text-sm"
                />
              </div>
              <button
                type="button"
                onClick={handleRequestReminder}
                className="w-full py-2.5 rounded-xl bg-[#1CB0F6]/20 border border-[#1CB0F6] text-[#1CB0F6] font-black text-xs cursor-pointer"
              >
                {reminderSaved ? '✓ Eslatma saqlandi!' : 'Bildirishnomalarga ruxsat berish'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRunningDemo(true)}
              className="w-full py-4 rounded-2xl bg-[#1CB0F6] border-2 border-[#1899D6] border-b-4 font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              {demoCompleted ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>Qisqa sinov darsi bajarildi! (Qayta urinish)</span>
                </>
              ) : (
                <span>QISQA SINOV DARSINI BOSHLASH (3 TA SAVOL)</span>
              )}
            </button>

            <button
              onClick={() => {
                playPop();
                setStep(6);
              }}
              className="w-full py-4 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 font-black cursor-pointer"
            >
              PROFIL YARATISHGA O‘TISH
            </button>
          </div>
        )}

        {/* STEP 6: PROFILE CREATION */}
        {step === 6 && (
          <div className="flex-1 flex flex-col gap-4">
            <div className="text-center flex flex-col items-center gap-2">
              <img
                src="/logo.png"
                alt="LingoUz"
                className="w-20 h-20 rounded-2xl bg-white p-1.5 object-contain border border-[#37464F]"
              />
              <h2 className="text-2xl font-black">Profilingizni yarating</h2>
              <p className="text-xs font-bold text-slate-400">
                Yutuqlaringiz va streak natijalaringiz saqlanadi
              </p>
            </div>

            <div className="flex justify-center gap-2 flex-wrap">
              {AVATAR_OPTIONS.map((av, idx) => (
                <button
                  key={av.label}
                  type="button"
                  onClick={() => setAvatarIdx(idx)}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 shrink-0 transition cursor-pointer ${
                    avatarIdx === idx ? 'border-[#22C55E] scale-110' : 'border-[#37464F] opacity-75'
                  }`}
                  style={{ backgroundColor: av.emoji === '🦉' ? 'transparent' : av.bg }}
                >
                  <AvatarVisual emoji={av.emoji} size={av.emoji === '🦉' ? 38 : 26} />
                </button>
              ))}
            </div>

            <form onSubmit={finishWithAccount} className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Ism yoki nik (masalan: Madina)"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl bg-[#1A2C32] border-2 border-[#37464F] font-bold focus:outline-none focus:border-[#22C55E]"
              />
              <input
                type="email"
                placeholder="Elektron pochta (email@misol.uz)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl bg-[#1A2C32] border-2 border-[#37464F] font-bold focus:outline-none focus:border-[#22C55E]"
              />
              <input
                type="password"
                placeholder="Parol (kamida 6 ta belgi)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl bg-[#1A2C32] border-2 border-[#37464F] font-bold focus:outline-none focus:border-[#22C55E]"
              />

              <button
                type="button"
                onClick={() =>
                  setForgotMsg('Parolni tiklash havolasi mahalliy demo rejimida tayyor!')
                }
                className="self-end text-xs font-extrabold text-[#1CB0F6] hover:underline cursor-pointer"
              >
                Parolni unutdim
              </button>

              {forgotMsg && <p className="text-xs font-bold text-[#22C55E]">{forgotMsg}</p>}
              {formError && <p className="text-xs font-bold text-[#FF4B4B]">{formError}</p>}

              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 text-white font-black cursor-pointer"
              >
                HISOB YARATISH VA BOSHLASH
              </button>
            </form>

            <button
              type="button"
              onClick={finishAsGuest}
              className="w-full py-3.5 rounded-2xl bg-[#1A2C32] border-2 border-[#37464F] border-b-4 font-black text-sm text-slate-300 cursor-pointer"
            >
              MEHMON SIFATIDA DAVOM ETISH
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
