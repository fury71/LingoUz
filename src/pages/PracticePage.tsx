import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Headphones,
  Layers,
  MessageSquare,
  Mic,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { getAllEnglishExercises, getFreeReviewExercises } from '../data/english';
import { calculateDecayedStrength, getEffectiveNow } from '../utils/timeEngine';
import { LessonRunner } from '../features/lessons/LessonRunner';
import { playPop, speakText } from '../audio/soundEngine';

export const PracticePage: React.FC = () => {
  const navigate = useNavigate();
  const { words, mistakes, devDayOffset, recordLessonCompletion } = useAppStore();
  const now = getEffectiveNow(devDayOffset);

  const [drillMode, setDrillMode] = useState<'mistakes' | 'listening' | 'speaking' | null>(null);
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [wordFilter, setWordFilter] = useState('');

  const safeWords = useMemo(() => words ?? [], [words]);
  const safeMistakes = useMemo(() => mistakes ?? [], [mistakes]);

  const allEn = useMemo(() => getAllEnglishExercises(), []);

  const wordsWithStrength = useMemo(() => {
    return safeWords
      .map((w) => ({
        ...w,
        currentStrength: calculateDecayedStrength(w.strength, w.lastReviewedAt, now),
      }))
      .filter(
        (w) =>
          !wordFilter.trim() ||
          w.term.toLowerCase().includes(wordFilter.toLowerCase()) ||
          w.translationUz.toLowerCase().includes(wordFilter.toLowerCase())
      );
  }, [safeWords, now, wordFilter]);

  const mistakeExercises = useMemo(() => {
    const matched = safeMistakes
      .map((m) => allEn.find((e) => e.id === m.exerciseId))
      .filter((e): e is NonNullable<typeof e> => Boolean(e));
    return matched.length > 0 ? matched : getFreeReviewExercises(5);
  }, [safeMistakes, allEn]);

  const listeningExercises = useMemo(
    () => allEn.filter((e) => e.type === 'listen_tap' || e.type === 'listen_type').slice(0, 6),
    [allEn]
  );

  const speakingExercises = useMemo(
    () => allEn.filter((e) => e.type === 'speaking').slice(0, 5),
    [allEn]
  );

  if (drillMode === 'mistakes') {
    return (
      <LessonRunner
        titleUz="Xatolar ustida ishlash"
        courseId="en"
        courseNameUz="Ingliz tili"
        speechLang="en-US"
        exercises={mistakeExercises}
        isPracticeRecharge
        onExit={() => setDrillMode(null)}
        onComplete={() => {
          recordLessonCompletion({
            courseId: 'en',
            baseXp: 15,
            isPerfect: true,
            correctCount: mistakeExercises.length,
            resolvedMistakeIds: safeMistakes.map((m) => m.exerciseId),
          });
        }}
      />
    );
  }

  if (drillMode === 'listening') {
    return (
      <LessonRunner
        titleUz="Tinglab tushunish mashqi"
        courseId="en"
        courseNameUz="Ingliz tili"
        speechLang="en-US"
        exercises={listeningExercises}
        onExit={() => setDrillMode(null)}
      />
    );
  }

  if (drillMode === 'speaking') {
    return (
      <LessonRunner
        titleUz="Talaffuz va gapirish mashqi"
        courseId="en"
        courseNameUz="Ingliz tili"
        speechLang="en-US"
        exercises={speakingExercises}
        onExit={() => setDrillMode(null)}
      />
    );
  }

  const flashcardDeck =
    safeWords.length > 0
      ? safeWords
      : [
          { id: 'fc1', term: 'Hello', translationUz: 'Salom', courseId: 'en', strength: 100, lastReviewedAt: now },
          { id: 'fc2', term: 'Thank you', translationUz: 'Rahmat', courseId: 'en', strength: 100, lastReviewedAt: now },
          { id: 'fc3', term: 'Water', translationUz: 'Suv', courseId: 'en', strength: 100, lastReviewedAt: now },
          { id: 'fc4', term: 'Book', translationUz: 'Kitob', courseId: 'en', strength: 100, lastReviewedAt: now },
        ];
  const activeCard = flashcardDeck[cardIdx % flashcardDeck.length];

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Mashq markazi</h1>
        <p className="text-sm font-bold text-slate-500">
          Xatolarni tuzating, so‘zlarni mustahkamlang va jonli sahnalarda gapiring
        </p>
      </div>

      {/* Skill Drill Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => {
            playPop();
            setDrillMode('mistakes');
          }}
          className="p-4 rounded-3xl border-2 border-[#FF4B4B] bg-[#FF4B4B]/10 text-left flex items-center gap-3.5 border-b-4 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#FF4B4B] text-white flex items-center justify-center shrink-0">
            <RotateCcw className="w-6 h-6" />
          </div>
          <div>
            <div className="font-black text-base">Xatolar ustida ishlash</div>
            <div className="text-xs font-bold text-slate-500">
              {safeMistakes.length > 0
                ? `${safeMistakes.length} ta xatoni tuzating (+5 energiya)`
                : 'Hali xatolar yo‘q · Takrorlash orqali energiya oling (+5)'}
            </div>
          </div>
        </button>

        <button
          onClick={() => {
            playPop();
            navigate('/scenes');
          }}
          className="p-4 rounded-3xl border-2 border-[#22C55E] bg-[#22C55E]/10 text-left flex items-center gap-3.5 border-b-4 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#22C55E] text-white flex items-center justify-center shrink-0">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <div className="font-black text-base">Jonli suhbat sahnalari</div>
            <div className="text-xs font-bold text-slate-500">
              Kafe, aeroport, mehmonxona va AI Rol o‘yini
            </div>
          </div>
        </button>

        <button
          onClick={() => {
            playPop();
            setDrillMode('listening');
          }}
          className="p-4 rounded-3xl border-2 border-[#1CB0F6] bg-[#1CB0F6]/10 text-left flex items-center gap-3.5 border-b-4 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#1CB0F6] text-white flex items-center justify-center shrink-0">
            <Headphones className="w-6 h-6" />
          </div>
          <div>
            <div className="font-black text-base">Tinglash mashqi</div>
            <div className="text-xs font-bold text-slate-500">1.0x va sekin 0.65x audio mashqlar</div>
          </div>
        </button>

        <button
          onClick={() => {
            playPop();
            setDrillMode('speaking');
          }}
          className="p-4 rounded-3xl border-2 border-[#CE82FF] bg-[#CE82FF]/10 text-left flex items-center gap-3.5 border-b-4 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#CE82FF] text-white flex items-center justify-center shrink-0">
            <Mic className="w-6 h-6" />
          </div>
          <div>
            <div className="font-black text-base">Gapirish mashqi</div>
            <div className="text-xs font-bold text-slate-500">Mikrofon orqali talaffuzni tekshiring</div>
          </div>
        </button>
      </div>

      {/* Flashcards Toggle */}
      <div className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#FF9600]" />
            <h2 className="text-lg font-black">Fleshkartalar ({flashcardDeck.length})</h2>
          </div>
          <button
            onClick={() => setShowFlashcards((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-[#FF9600] border-b-4 border-[#E58600] text-white font-black text-xs cursor-pointer"
          >
            {showFlashcards ? 'Yopish' : 'Mashq qilish'}
          </button>
        </div>

        {showFlashcards && activeCard && (
          <div className="flex flex-col items-center gap-4">
            <button
              onClick={() => {
                setFlipped((f) => !f);
                speakText(activeCard.term, 'en-US', 1);
              }}
              className="w-full max-w-sm h-44 rounded-3xl border-2 border-[#FF9600] bg-[#FF9600]/10 flex flex-col items-center justify-center gap-2 p-4 cursor-pointer"
            >
              <span className="text-xs font-black uppercase text-[#FF9600]">
                {flipped ? 'O‘zbekcha tarjimasi' : 'Bosing va aylantiring'}
              </span>
              <span className="text-2xl font-black">
                {flipped ? activeCard.translationUz : activeCard.term}
              </span>
            </button>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => (i - 1 + flashcardDeck.length) % flashcardDeck.length);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#131F24] font-black text-xs cursor-pointer"
              >
                Oldingi
              </button>
              <button
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => (i + 1) % flashcardDeck.length);
                }}
                className="px-4 py-2 rounded-xl bg-[#22C55E] text-white font-black text-xs cursor-pointer"
              >
                Keyingi
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Learned Words List with Decay Meter */}
      <section className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#1CB0F6]" />
            <h2 className="text-lg font-black">O‘rganilgan so‘zlar ({safeWords.length})</h2>
          </div>
          <input
            type="text"
            value={wordFilter}
            onChange={(e) => setWordFilter(e.target.value)}
            placeholder="Qidirish..."
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#131F24] text-xs font-bold focus:outline-none"
          />
        </div>

        {wordsWithStrength.length === 0 ? (
          <div className="text-xs font-bold text-slate-400">
            <span className="font-black text-slate-500 dark:text-slate-300">Hali boshlanmagan. </span>
            Darslarni yakunlaganingiz sari o‘rgangan so‘zlaringiz va ularning xotiradagi mustahkamlik darajasi shu yerda ko‘rinadi.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {wordsWithStrength.map((w) => (
              <div
                key={w.id}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-[#131F24] border border-slate-200 dark:border-[#37464F] flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-black text-sm">{w.term}</div>
                  <div className="text-xs font-bold text-slate-500">{w.translationUz}</div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-2 rounded-full bg-slate-200 dark:bg-[#37464F] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        w.currentStrength >= 70
                          ? 'bg-[#22C55E]'
                          : w.currentStrength >= 40
                          ? 'bg-[#FF9600]'
                          : 'bg-[#FF4B4B]'
                      }`}
                      style={{ width: `${w.currentStrength}%` }}
                    />
                  </div>
                  <button
                    onClick={() => speakText(w.term, 'en-US', 1)}
                    className="p-1.5 rounded-lg text-[#1CB0F6] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
