import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Check, Play, Search, Sparkles } from 'lucide-react';
import { ALL_COURSES, buildStarterLessonsForCourse } from '../../data/courses';
import { Course, Lesson } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { FlagSvg } from '../../components/FlagSvg';
import { AppleEmoji } from '../../components/AppleEmoji';
import { useAiAssistant } from '../../hooks/useAiAssistant';
import { LessonRunner } from '../lessons/LessonRunner';
import { playPop, playTap } from '../../audio/soundEngine';

export const CoursesPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeCourseId, setActiveCourse } = useAppStore();
  const { generateLesson, loading: aiLoading, error: aiError } = useAiAssistant();

  const [query, setQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(() =>
    ALL_COURSES.find((c) => c.id === activeCourseId) || null
  );
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_COURSES;
    return ALL_COURSES.filter(
      (c) =>
        c.nameUz.toLowerCase().includes(q) ||
        c.nativeName.toLowerCase().includes(q) ||
        c.descriptionUz.toLowerCase().includes(q)
    );
  }, [query]);

  const popular = filteredCourses.filter((c) => c.popular);
  const others = filteredCourses.filter((c) => !c.popular);

  if (activeLesson && selectedCourse) {
    return (
      <LessonRunner
        titleUz={activeLesson.titleUz}
        courseId={selectedCourse.id}
        courseNameUz={selectedCourse.nameUz}
        speechLang={selectedCourse.speechLang}
        exercises={activeLesson.exercises}
        onExit={() => setActiveLesson(null)}
      />
    );
  }

  const handleOpenCourse = (c: Course) => {
    playTap();
    setActiveCourse(c.id);
    if (c.id === 'en') {
      navigate('/');
      return;
    }
    if (c.id === 'math') {
      navigate('/math');
      return;
    }
    if (c.id === 'chess') {
      navigate('/chess');
      return;
    }
    if (c.id === 'music') {
      navigate('/music');
      return;
    }
    setSelectedCourse(c);
  };

  const handleGenerateAiLesson = async () => {
    if (!selectedCourse) return;
    playPop();
    const generated = await generateLesson({
      courseId: selectedCourse.id,
      languageNameUz: selectedCourse.nameUz,
      unitTitleUz: `${selectedCourse.nameUz}: Amaliy suhbat va lug'at`,
      level: 'A1',
    });
    if (generated && generated.exercises.length > 0) {
      setActiveLesson(generated);
    } else {
      const starter = buildStarterLessonsForCourse(selectedCourse);
      if (starter[0]) setActiveLesson(starter[0]);
    }
  };

  const starterLessons = selectedCourse ? buildStarterLessonsForCourse(selectedCourse) : [];

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Barcha kurslar (40+ til va ko‘nikma)</h1>
        <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
          O‘zbek tilida so‘zlashuvchilar uchun tillar, Matematika, Shaxmat va Musiqa
        </p>
      </div>

      {/* Selected non-English language detail drawer */}
      {selectedCourse &&
        !['en', 'math', 'chess', 'music'].includes(selectedCourse.id) && (
          <div className="rounded-3xl border-2 border-[#1CB0F6] bg-white dark:bg-[#1A2C32] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {selectedCourse.flagCode && (
                  <FlagSvg code={selectedCourse.flagCode} className="w-12 h-8" />
                )}
                <div>
                  <h2 className="text-xl font-black">{selectedCourse.nameUz}</h2>
                  <p className="text-xs font-bold text-slate-500">
                    {selectedCourse.nativeName} · {selectedCourse.starterWords.length} ta tayanch so‘z
                  </p>
                </div>
              </div>
              <button
                onClick={handleGenerateAiLesson}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-[#CE82FF] border-2 border-[#A568CC] border-b-4 text-white font-black text-xs cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{aiLoading ? 'Yaratilmoqda...' : 'AI dars yaratish'}</span>
              </button>
            </div>

            {aiError && <p className="text-xs font-bold text-[#FF9600]">{aiError}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {starterLessons.map((lesson) => (
                <button
                  key={lesson.id}
                  onClick={() => {
                    playPop();
                    setActiveLesson(lesson);
                  }}
                  className="p-3.5 rounded-2xl border-2 border-slate-200 dark:border-[#37464F] border-b-4 bg-slate-50 dark:bg-[#131F24] text-left flex items-center justify-between gap-2 hover:border-[#22C55E] cursor-pointer"
                >
                  <div>
                    <div className="font-black text-sm">{lesson.titleUz}</div>
                    <div className="text-xs font-bold text-slate-400">
                      {lesson.exercises.length} ta mashq
                    </div>
                  </div>
                  <Play className="w-5 h-5 text-[#22C55E] fill-[#22C55E] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

      {/* Search bar */}
      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Til yoki kurs qidiring (masalan: Yapon, Ispan, Shaxmat)..."
          className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] font-bold text-sm focus:outline-none focus:border-[#1CB0F6]"
        />
      </div>

      {/* Mashhur */}
      {popular.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">Mashhur</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {popular.map((c) => {
              const isCurrent = activeCourseId === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => handleOpenCourse(c)}
                  className={`p-4 rounded-2xl border-2 border-b-4 text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                    isCurrent
                      ? 'bg-[#22C55E]/15 border-[#22C55E]'
                      : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] hover:border-[#1CB0F6]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {c.flagCode ? (
                      <FlagSvg code={c.flagCode} className="w-10 h-7 shrink-0" />
                    ) : (
                      <AppleEmoji
                        emoji={c.category === 'math' ? '🧮' : c.category === 'chess' ? '♟️' : '🎵'}
                        size={30}
                      />
                    )}
                    <div className="min-w-0">
                      <div className="font-black text-base truncate">{c.nameUz}</div>
                      <div className="text-xs font-bold text-slate-500 truncate">
                        {c.descriptionUz}
                      </div>
                    </div>
                  </div>
                  {isCurrent ? (
                    <Check className="w-5 h-5 text-[#22C55E] shrink-0" />
                  ) : (
                    <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Barcha tillar */}
      {others.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-400">
            Barcha tillar ({others.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {others.map((c) => {
              const isCurrent = activeCourseId === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => handleOpenCourse(c)}
                  className={`p-3 rounded-2xl border-2 border-b-4 text-left flex items-center gap-2.5 transition cursor-pointer ${
                    isCurrent
                      ? 'bg-[#22C55E]/15 border-[#22C55E]'
                      : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] hover:border-[#1CB0F6]'
                  }`}
                >
                  {c.flagCode && <FlagSvg code={c.flagCode} className="w-8 h-5 shrink-0" />}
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
        </section>
      )}
    </div>
  );
};
