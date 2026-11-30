import { useCallback, useState } from 'react';
import { Exercise, InterfaceLang, Lesson } from '../types';
import { useAppStore } from '../store/useAppStore';

export function useAiAssistant() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cacheAiLesson = useAppStore((s) => s.cacheAiLesson);
  const aiLessonCache = useAppStore((s) => s.aiLessonCache);

  const explainAnswer = useCallback(
    async (params: {
      promptUz: string;
      question: string;
      userAnswer: string;
      correctAnswer: string;
      courseName: string;
      uiLang: InterfaceLang;
    }): Promise<string> => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/ai/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        if (!res.ok) {
          return `Lingoman izohi: «${params.correctAnswer}» — bu topshiriq uchun eng tabiiy va grammatik jihatdan to‘g‘ri shakl. So‘z tartibi va qo‘shimchalarga e’tibor bering.`;
        }
        const data = await res.json();
        return (
          data.explanation ||
          `«${params.correctAnswer}» — to‘g‘ri javob. Uni ovoz chiqarib bir necha marta takrorlang.`
        );
      } catch {
        return `Lingoman izohi: «${params.correctAnswer}» to‘g‘ri variant hisoblanadi. Takrorlash orqali tezda eslab qolasiz.`;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const generateLesson = useCallback(
    async (params: {
      courseId: string;
      languageNameUz: string;
      unitTitleUz: string;
      level?: string;
    }): Promise<Lesson | null> => {
      const cacheKey = `${params.courseId}-${params.unitTitleUz}`;
      if (aiLessonCache[cacheKey]) {
        return aiLessonCache[cacheKey];
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/ai/generate-lesson', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            languageNameUz: params.languageNameUz,
            languageCode: params.courseId,
            unitTitleUz: params.unitTitleUz,
            level: params.level || 'A1',
          }),
        });
        if (!res.ok) {
          setError("AI dars yaratish hozircha mavjud emas — o'rnatilgan darsdan foydalanildi.");
          return null;
        }
        const data = await res.json();
        const exercises: Exercise[] = [];

        (data.multipleChoice || []).forEach(
          (
            mc: { questionText: string; optionsUz: string[]; correctIndex: number },
            idx: number
          ) => {
            const opts = (mc.optionsUz || []).slice(0, 4).map((t, j) => ({
              id: `o${j}`,
              text: t,
            }));
            exercises.push({
              id: `ai-mc-${Date.now()}-${idx}`,
              type: 'multiple_choice',
              promptUz: 'To‘g‘ri tarjimani tanlang',
              questionText: mc.questionText,
              audioText: mc.questionText,
              options: opts,
              correctOptionId: `o${Math.max(0, Math.min(opts.length - 1, mc.correctIndex || 0))}`,
            });
          }
        );

        (data.wordBank || []).forEach(
          (
            wb: { sourceUz: string; targetTokens: string[]; distractors: string[] },
            idx: number
          ) => {
            exercises.push({
              id: `ai-wb-${Date.now()}-${idx}`,
              type: 'word_bank',
              promptUz: `${params.languageNameUz}ga tarjima qiling`,
              direction: 'uz_to_target',
              sourceSentence: wb.sourceUz,
              correctTokens: wb.targetTokens || [],
              distractorTokens: wb.distractors || [],
            });
          }
        );

        const lesson: Lesson = {
          id: `ai-lesson-${cacheKey}`,
          titleUz: params.unitTitleUz,
          courseId: params.courseId,
          exercises,
        };
        cacheAiLesson(cacheKey, lesson);
        return lesson;
      } catch {
        setError('Tarmoq xatosi — tayyor dars yuklandi.');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [aiLessonCache, cacheAiLesson]
  );

  const sendRoleplay = useCallback(
    async (params: {
      sceneTitle: string;
      characterName: string;
      targetLanguage: string;
      history: { role: 'user' | 'model'; text: string }[];
      userMessage: string;
      turnCount: number;
    }) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/ai/roleplay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        if (!res.ok) {
          return {
            reply: `That sounds great! Tell me more.`,
            replyUz: `Juda yaxshi! Yana davom eting.`,
            correctionUz: `Ajoyib urinish! To‘liq gap tuzishda davom eting.`,
            scoreDelta: 8,
          };
        }
        return await res.json();
      } catch {
        return {
          reply: `Thank you! Can I help you with anything else?`,
          replyUz: `Rahmat! Yana biror narsada yordam bera olamanmi?`,
          correctionUz: `Yaxshi javob! Oflayn zaxira rejimida javob qaytarildi.`,
          scoreDelta: 7,
        };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { loading, error, explainAnswer, generateLesson, sendRoleplay };
}
