import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Flame,
  Gem,
  Heart,
  Keyboard,
  Mic,
  MicOff,
  Sparkles,
  Turtle,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { Exercise, Mistake } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { UI_TEXT } from '../../data/i18n';
import { Mascot } from '../../components/Mascot';
import { PictureArt } from '../../components/PictureArt';
import { CharacterAvatar } from '../../components/Characters';
import { AppleEmoji } from '../../components/AppleEmoji';
import {
  playCombo,
  playCorrect,
  playPop,
  playTap,
  playVictory,
  playWrong,
  speakText,
} from '../../audio/soundEngine';
import { checkTypedAnswer } from '../../utils/answerCheck';
import { formatCountdown, getEffectiveNow } from '../../utils/timeEngine';
import { useAiAssistant } from '../../hooks/useAiAssistant';
import { ScriptTracePad } from './ScriptTracePad';

interface LessonRunnerProps {
  titleUz: string;
  courseId: string;
  courseNameUz: string;
  speechLang: string;
  exercises: Exercise[];
  sectionId?: string;
  nodeId?: string;
  nextNodeId?: string;
  isDemo?: boolean;
  isPracticeRecharge?: boolean;
  onExit: () => void;
  onComplete?: (summary: { earnedXp: number; accuracy: number; isPerfect: boolean }) => void;
}

const ACCENT_KEYS = ['‘', '’', 'é', 'ñ', 'ü', 'ö', 'ä', 'ç', 'ß', 'à'];

export const LessonRunner: React.FC<LessonRunnerProps> = ({
  titleUz,
  courseId,
  courseNameUz,
  speechLang,
  exercises: initialExercises,
  sectionId,
  nodeId,
  nextNodeId,
  isDemo = false,
  isPracticeRecharge = false,
  onExit,
  onComplete,
}) => {
  const {
    interfaceLang,
    energy,
    heartsMode,
    hearts,
    nextEnergyTimestamp,
    nextHeartTimestamp,
    gems,
    streak,
    user,
    equippedOutfit,
    devDayOffset,
    spendResourceOnMistake,
    rechargeByPractice,
    refillResourceWithGems,
    activateSuper,
    recordLessonCompletion,
  } = useAppStore();

  const t = UI_TEXT[interfaceLang];
  const { explainAnswer, loading: aiLoading } = useAiAssistant();

  const [queue, setQueue] = useState<Exercise[]>(() => initialExercises);
  const [cursor, setCursor] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [taughtPool, setTaughtPool] = useState<{ term: string; uz: string }[]>([]);
  const [mistakesLog, setMistakesLog] = useState<Omit<Mistake, 'id' | 'createdAt'>[]>([]);

  // Per-exercise interaction state
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [pickedTokens, setPickedTokens] = useState<{ idx: number; text: string }[]>([]);
  const [typingMode, setTypingMode] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [wrongPairFlash, setWrongPairFlash] = useState(false);
  const [hasTracedInk, setHasTracedInk] = useState(false);
  const [activeHintWord, setActiveHintWord] = useState<{ word: string; hint: string } | null>(null);
  const [listeningMic, setListeningMic] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');

  // Feedback / Modal state
  const [status, setStatus] = useState<'idle' | 'correct' | 'typo' | 'wrong'>('idle');
  const [feedbackCorrectAnswer, setFeedbackCorrectAnswer] = useState('');
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [showOutOfResource, setShowOutOfResource] = useState(false);
  const [completedSummary, setCompletedSummary] = useState<{
    earnedXp: number;
    accuracy: number;
    isPerfect: boolean;
  } | null>(null);

  const current = queue[cursor];
  const progressPct = queue.length > 0 ? Math.min(100, Math.round((cursor / queue.length) * 100)) : 100;
  const resourceValue = heartsMode ? hearts : energy;
  const nextRegenTs = heartsMode ? nextHeartTimestamp : nextEnergyTimestamp;

  // Prepare shuffled tokens & matching columns per exercise
  const shuffledWordBank = useMemo(() => {
    if (!current) return [];
    if (current.type === 'word_bank') {
      return [...current.correctTokens, ...current.distractorTokens].sort(
        (a, b) => a.localeCompare(b)
      );
    }
    if (current.type === 'listen_tap') {
      return [...(current.tokens || []), ...(current.distractors || [])].sort((a, b) =>
        a.localeCompare(b)
      );
    }
    return [];
  }, [current]);

  const shuffledMatchColumns = useMemo(() => {
    if (!current || current.type !== 'matching') return { left: [], right: [] };
    const left = [...current.pairs].sort((a, b) => a.target.localeCompare(b.target));
    const right = [...current.pairs].sort((a, b) => a.uz.localeCompare(b.uz));
    return { left, right };
  }, [current]);

  const resetInteraction = () => {
    setSelectedOption(null);
    setPickedTokens([]);
    setTypingMode(false);
    setTypedInput('');
    setMatchedIds([]);
    setSelectedLeft(null);
    setSelectedRight(null);
    setHasTracedInk(false);
    setActiveHintWord(null);
    setSpokenTranscript('');
    setStatus('idle');
    setFeedbackCorrectAnswer('');
    setAiExplanation(null);
  };

  useEffect(() => {
    if (!current) return;
    if (current.type === 'listen_tap' || current.type === 'listen_type') {
      speakText(current.audioText, speechLang, 1);
    }
  }, [cursor, current, speechLang]);

  const isReadyToCheck = useMemo(() => {
    if (!current || status !== 'idle') return false;
    switch (current.type) {
      case 'multiple_choice':
      case 'picture_choice':
      case 'fill_blank':
      case 'script_sound':
      case 'story_question':
        return selectedOption !== null;
      case 'word_bank':
      case 'listen_tap':
        return typingMode ? typedInput.trim().length > 0 : pickedTokens.length > 0;
      case 'listen_type':
        return typedInput.trim().length > 0;
      case 'matching':
        return matchedIds.length === current.pairs.length;
      case 'speaking':
        return spokenTranscript.trim().length > 0;
      case 'script_trace':
        return hasTracedInk;
      default:
        return false;
    }
  }, [
    current,
    status,
    selectedOption,
    typingMode,
    typedInput,
    pickedTokens,
    matchedIds,
    spokenTranscript,
    hasTracedInk,
  ]);

  const handleMatchTap = (side: 'left' | 'right', pairId: string) => {
    if (matchedIds.includes(pairId) || status !== 'idle') return;
    playTap();
    if (side === 'left') {
      if (selectedRight) {
        if (selectedRight === pairId) {
          playPop();
          const next = [...matchedIds, pairId];
          setMatchedIds(next);
          setSelectedLeft(null);
          setSelectedRight(null);
          if (current?.type === 'matching' && next.length === current.pairs.length) {
            finalizeResult(true, false, current.pairs.map((p) => `${p.target} = ${p.uz}`).join(', '));
          }
        } else {
          playWrong();
          setWrongPairFlash(true);
          setTimeout(() => setWrongPairFlash(false), 350);
          setSelectedLeft(null);
          setSelectedRight(null);
        }
      } else {
        setSelectedLeft(pairId);
      }
    } else {
      if (selectedLeft) {
        if (selectedLeft === pairId) {
          playPop();
          const next = [...matchedIds, pairId];
          setMatchedIds(next);
          setSelectedLeft(null);
          setSelectedRight(null);
          if (current?.type === 'matching' && next.length === current.pairs.length) {
            finalizeResult(true, false, current.pairs.map((p) => `${p.target} = ${p.uz}`).join(', '));
          }
        } else {
          playWrong();
          setWrongPairFlash(true);
          setTimeout(() => setWrongPairFlash(false), 350);
          setSelectedLeft(null);
          setSelectedRight(null);
        }
      } else {
        setSelectedRight(pairId);
      }
    }
  };

  const finalizeResult = (isCorrect: boolean, isTypo: boolean, expectedDisplay: string) => {
    if (!current) return;
    if ('taughtWords' in current && current.taughtWords && current.taughtWords.length > 0) {
      setTaughtPool((prev) => [...prev, ...current.taughtWords!]);
    }

    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setCorrectCount((c) => c + 1);
      setStatus(isTypo ? 'typo' : 'correct');
      setFeedbackCorrectAnswer(expectedDisplay);
      if (nextCombo >= 3) {
        playCombo();
      } else {
        playCorrect();
      }
    } else {
      setCombo(0);
      setWrongCount((w) => w + 1);
      setStatus('wrong');
      setFeedbackCorrectAnswer(expectedDisplay);
      playWrong();
      // Re-queue wrong exercise at end so learner practices it again
      setQueue((q) => [...q, current]);
      setMistakesLog((m) => [
        ...m,
        {
          exerciseId: current.id,
          courseId,
          sectionId,
          promptUz: current.promptUz,
          questionText:
            'sourceSentence' in current
              ? current.sourceSentence
              : 'questionText' in current
              ? current.questionText
              : current.promptUz,
          correctAnswer: expectedDisplay,
        },
      ]);

      if (!isDemo && !isPracticeRecharge) {
        const remaining = spendResourceOnMistake();
        if (remaining <= 0 && !user.isSuper) {
          setShowOutOfResource(true);
        }
      }
    }
  };

  const handleCheck = () => {
    if (!current || status !== 'idle') return;

    if (current.type === 'multiple_choice' || current.type === 'picture_choice') {
      const correctOpt = current.options.find((o) => o.id === current.correctOptionId);
      const expected =
        'labelUz' in (correctOpt || {})
          ? (correctOpt as { labelUz: string }).labelUz
          : (correctOpt as { text: string })?.text || '';
      finalizeResult(selectedOption === current.correctOptionId, false, expected);
      return;
    }

    if (current.type === 'fill_blank') {
      finalizeResult(selectedOption === current.correctAnswer, false, current.correctAnswer);
      return;
    }

    if (current.type === 'script_sound') {
      finalizeResult(selectedOption === current.correctOption, false, current.correctOption || '');
      return;
    }

    if (current.type === 'story_question') {
      const expected = current.options[current.correctIndex] || '';
      finalizeResult(selectedOption === String(current.correctIndex), false, expected);
      return;
    }

    if (current.type === 'word_bank') {
      const expected = current.correctTokens.join(' ');
      const userAnswer = typingMode
        ? typedInput
        : pickedTokens.map((p) => p.text).join(' ');
      const accepted = [expected, ...(current.acceptedAlternatives || [])];
      const res = checkTypedAnswer(userAnswer, accepted);
      finalizeResult(res.isCorrect, res.isTypo, expected);
      return;
    }

    if (current.type === 'listen_tap') {
      const expected = current.acceptedAnswers[0] || (current.tokens || []).join(' ');
      const userAnswer = typingMode
        ? typedInput
        : pickedTokens.map((p) => p.text).join(' ');
      const res = checkTypedAnswer(userAnswer, current.acceptedAnswers);
      finalizeResult(res.isCorrect, res.isTypo, expected);
      return;
    }

    if (current.type === 'listen_type') {
      const expected = current.acceptedAnswers[0] || current.audioText;
      const res = checkTypedAnswer(typedInput, current.acceptedAnswers);
      finalizeResult(res.isCorrect, res.isTypo, expected);
      return;
    }

    if (current.type === 'speaking') {
      const res = checkTypedAnswer(spokenTranscript, [current.targetSentence]);
      finalizeResult(res.isCorrect, res.isTypo, current.targetSentence);
      return;
    }

    if (current.type === 'script_trace') {
      finalizeResult(hasTracedInk, false, `${current.character} (${current.romanization})`);
      return;
    }

    if (current.type === 'matching') {
      const allMatched = matchedIds.length === current.pairs.length;
      finalizeResult(allMatched, false, current.pairs.map((p) => `${p.target}=${p.uz}`).join(', '));
    }
  };

  const handleContinue = () => {
    if (cursor + 1 >= queue.length) {
      finishLesson();
    } else {
      setCursor((c) => c + 1);
      resetInteraction();
    }
  };

  const finishLesson = () => {
    playVictory();
    confetti({ particleCount: 95, spread: 75, origin: { y: 0.6 } });
    const totalAttempts = correctCount + wrongCount;
    const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;
    const isPerfect = wrongCount === 0;

    if (isDemo) {
      const summary = { earnedXp: 15, accuracy, isPerfect };
      setCompletedSummary(summary);
      onComplete?.(summary);
      return;
    }

    if (isPracticeRecharge) {
      rechargeByPractice();
    }

    const res = recordLessonCompletion({
      courseId,
      sectionId,
      nodeId,
      nextNodeId,
      baseXp: 15 + Math.min(10, correctCount),
      isPerfect,
      correctCount,
      taughtWords: taughtPool,
      newMistakes: mistakesLog,
    });
    const summary = { earnedXp: res.earnedXp, accuracy, isPerfect };
    setCompletedSummary(summary);
    onComplete?.(summary);
  };

  // Keyboard shortcuts: Enter to check/continue, 1..4 to select options
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (completedSummary || showQuitConfirm || showOutOfResource) return;
      if (e.key === 'Enter' && !e.shiftKey) {
        if (status === 'idle' && isReadyToCheck) {
          e.preventDefault();
          handleCheck();
        } else if (status !== 'idle') {
          e.preventDefault();
          handleContinue();
        }
      }
      if (
        status === 'idle' &&
        ['1', '2', '3', '4'].includes(e.key) &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        const idx = Number(e.key) - 1;
        if (current?.type === 'multiple_choice' || current?.type === 'picture_choice') {
          const opt = current.options[idx];
          if (opt) setSelectedOption(opt.id);
        } else if (current?.type === 'fill_blank') {
          const opt = current.options[idx];
          if (opt) setSelectedOption(opt);
        } else if (current?.type === 'script_sound' && current.options) {
          const opt = current.options[idx];
          if (opt) setSelectedOption(opt);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const startVoiceCapture = () => {
    if (typeof window === 'undefined') return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      // Fallback simulated speech recognition if browser lacks SpeechRecognition
      if (current?.type === 'speaking') {
        setListeningMic(true);
        setTimeout(() => {
          setListeningMic(false);
          setSpokenTranscript(current.targetSentence);
        }, 900);
      }
      return;
    }

    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    rec.lang = speechLang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListeningMic(true);
    rec.onresult = (ev) => {
      const text = ev.results?.[0]?.[0]?.transcript || '';
      setSpokenTranscript(text);
    };
    rec.onerror = () => setListeningMic(false);
    rec.onend = () => setListeningMic(false);
    try {
      rec.start();
    } catch {
      setListeningMic(false);
    }
  };

  const handleExplainAi = async () => {
    if (!current) return;
    const qText =
      'sourceSentence' in current
        ? current.sourceSentence
        : 'questionText' in current
        ? current.questionText
        : 'audioText' in current
        ? current.audioText || current.promptUz
        : current.promptUz;
    const uAns =
      typingMode || current.type === 'listen_type'
        ? typedInput
        : pickedTokens.length
        ? pickedTokens.map((p) => p.text).join(' ')
        : selectedOption || spokenTranscript || '(javobsiz)';

    const text = await explainAnswer({
      promptUz: current.promptUz,
      question: qText,
      userAnswer: uAns,
      correctAnswer: feedbackCorrectAnswer,
      courseName: courseNameUz,
      uiLang: interfaceLang,
    });
    setAiExplanation(text);
  };

  if (completedSummary) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-10 bg-white dark:bg-[#131F24] text-slate-900 dark:text-white">
        <div className="w-full max-w-md flex flex-col items-center text-center gap-6">
          <Mascot mood="cheering" size={160} outfit={equippedOutfit} />
          <div>
            <h1 className="text-3xl font-black text-[#FFC800] tracking-tight">Dars yakunlandi!</h1>
            <p className="text-slate-500 dark:text-slate-300 font-bold mt-1">{titleUz}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 w-full">
            <div className="rounded-2xl border-2 border-[#FFC800] bg-[#FFC800]/10 p-3">
              <div className="text-xs font-extrabold uppercase text-[#FFC800]">Jami XP</div>
              <div className="text-2xl font-black mt-1">+{completedSummary.earnedXp}</div>
            </div>
            <div className="rounded-2xl border-2 border-[#22C55E] bg-[#22C55E]/10 p-3">
              <div className="text-xs font-extrabold uppercase text-[#22C55E]">Aniqlik</div>
              <div className="text-2xl font-black mt-1">{completedSummary.accuracy}%</div>
            </div>
            <div className="rounded-2xl border-2 border-[#1CB0F6] bg-[#1CB0F6]/10 p-3">
              <div className="text-xs font-extrabold uppercase text-[#1CB0F6]">Olmos</div>
              <div className="text-2xl font-black mt-1">+5</div>
            </div>
          </div>
          {completedSummary.isPerfect && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#CE82FF]/20 border-2 border-[#CE82FF] text-[#CE82FF] font-extrabold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>100% Xatosiz dars bonusi!</span>
            </div>
          )}
          <button
            onClick={onExit}
            className="w-full py-4 rounded-2xl bg-[#22C55E] text-white font-black text-base tracking-wide border-2 border-[#16A34A] border-b-4 active:translate-y-[3px] active:border-b-2 transition cursor-pointer"
          >
            {t.actions.continue}
          </button>
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <button onClick={onExit} className="px-6 py-3 rounded-2xl bg-[#22C55E] text-white font-bold">
          {t.actions.back}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#131F24] text-slate-900 dark:text-white">
      {/* Top Bar */}
      <header className="max-w-2xl w-full mx-auto px-4 pt-4 pb-2 flex items-center gap-3">
        <button
          onClick={() => setShowQuitConfirm(true)}
          aria-label={t.actions.close}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2C32] text-slate-400 hover:text-slate-600 dark:hover:text-white transition cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Progress bar (turns orange w/ glow at 3+ combo streak) */}
        <div className="relative flex-1 h-4 rounded-full bg-slate-200 dark:bg-[#37464F] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 relative ${
              combo >= 3
                ? 'bg-gradient-to-r from-[#FF9600] to-[#FFC800] shadow-[0_0_16px_rgba(255,150,0,0.85)]'
                : 'bg-[#22C55E]'
            }`}
            style={{ width: `${Math.max(6, progressPct)}%` }}
          >
            <div className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/35" />
          </div>
        </div>

        {/* Combo badge */}
        {combo >= 2 && (
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FF9600]/15 text-[#FF9600] font-black text-xs animate-bounce">
            <Flame className="w-4 h-4 fill-[#FF9600]" />
            <span>{combo}x</span>
          </div>
        )}

        {/* Gems */}
        <div className="hidden sm:flex items-center gap-1 text-sm font-black text-[#1CB0F6]">
          <Gem className="w-4 h-4 fill-[#1CB0F6]" />
          <span>{gems}</span>
        </div>

        {/* Energy / Hearts */}
        <div
          className={`flex items-center gap-1 font-black text-sm px-2 py-1 rounded-xl ${
            resourceValue < 5
              ? 'text-[#FF4B4B] bg-[#FF4B4B]/10'
              : 'text-[#FF4B4B]'
          }`}
        >
          {heartsMode ? (
            <Heart className="w-5 h-5 fill-[#FF4B4B]" />
          ) : (
            <Zap className="w-5 h-5 fill-[#FF9600] text-[#FF9600]" />
          )}
          <span>{user.isSuper ? '∞' : resourceValue}</span>
        </div>
      </header>

      {/* Main Exercise Area */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 flex flex-col justify-center gap-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-black leading-snug">{current.promptUz}</h2>
          {combo >= 3 && (
            <span className="shrink-0 text-xs font-extrabold uppercase text-[#FF9600]">
              {t.feedback.comboPrefix} {combo}
            </span>
          )}
        </div>

        {/* 1. WORD BANK */}
        {current.type === 'word_bank' && (
          <div className="flex flex-col gap-5">
            <div className="flex items-start gap-3">
              <Mascot
                mood={status === 'wrong' ? 'supportive' : status === 'correct' ? 'happy' : 'thinking'}
                size={84}
                outfit={equippedOutfit}
              />
              <div className="flex-1 rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4 relative">
                <div className="flex items-start gap-2.5">
                  {current.audioText && (
                    <button
                      type="button"
                      onClick={() => speakText(current.audioText!, speechLang, 1)}
                      aria-label="Ovozli eshitish"
                      className="shrink-0 p-2 rounded-xl bg-[#1CB0F6]/15 text-[#1CB0F6] hover:bg-[#1CB0F6]/25 cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  )}
                  <div className="flex flex-wrap gap-x-1.5 gap-y-1 text-lg font-bold leading-relaxed">
                    {current.sourceSentence.split(' ').map((rawWord, idx) => {
                      const clean = rawWord.replace(/[.,!?]/g, '');
                      const hint = current.wordHints?.[clean] || current.wordHints?.[rawWord];
                      return hint ? (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveHintWord({ word: clean, hint })}
                          className="underline decoration-dotted decoration-2 underline-offset-4 decoration-[#1CB0F6] hover:text-[#1CB0F6] cursor-pointer"
                        >
                          {rawWord}
                        </button>
                      ) : (
                        <span key={idx}>{rawWord}</span>
                      );
                    })}
                  </div>
                </div>
                {activeHintWord && (
                  <div className="mt-2 px-3 py-1.5 rounded-xl bg-[#1CB0F6]/15 text-[#1CB0F6] text-xs font-extrabold inline-block">
                    {activeHintWord.word} → {activeHintWord.hint}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setTypingMode((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1CB0F6] hover:underline cursor-pointer"
              >
                <Keyboard className="w-4 h-4" />
                <span>{typingMode ? "So'zlardan terishga o'tish" : "Klaviatura bilan yozish"}</span>
              </button>
            </div>

            {typingMode ? (
              <div className="flex flex-col gap-2">
                <textarea
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  disabled={status !== 'idle'}
                  rows={3}
                  placeholder="Tarjimani shu yerga yozing..."
                  className="w-full rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-slate-50 dark:bg-[#1A2C32] p-4 font-bold text-base focus:outline-none focus:border-[#1CB0F6]"
                />
                <div className="flex flex-wrap gap-1.5">
                  {ACCENT_KEYS.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setTypedInput((tVal) => tVal + ch)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1A2C32] border border-slate-300 dark:border-[#37464F] text-sm font-bold cursor-pointer"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* Drop zone */}
                <div className="min-h-[84px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-[#37464F] bg-slate-50/70 dark:bg-[#1A2C32]/60 p-3 flex flex-wrap gap-2 items-center">
                  {pickedTokens.length === 0 ? (
                    <span className="text-sm font-bold text-slate-400">
                      Pastdagi so‘zlarni ketma-ket bosing...
                    </span>
                  ) : (
                    pickedTokens.map((item, pos) => (
                      <button
                        key={`${item.idx}-${pos}`}
                        type="button"
                        disabled={status !== 'idle'}
                        onClick={() => {
                          playTap();
                          setPickedTokens((prev) => prev.filter((_, i) => i !== pos));
                        }}
                        className="px-4 py-2.5 rounded-2xl bg-white dark:bg-[#1A2C32] border-2 border-[#1CB0F6] border-b-4 text-sm sm:text-base font-extrabold active:translate-y-[2px] active:border-b-2 cursor-pointer"
                      >
                        {item.text}
                      </button>
                    ))
                  )}
                </div>

                {/* Word bank pills */}
                <div className="flex flex-wrap gap-2 justify-center">
                  {shuffledWordBank.map((tok, idx) => {
                    const used = pickedTokens.some((p) => p.idx === idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={used || status !== 'idle'}
                        onClick={() => {
                          playPop();
                          setPickedTokens((prev) => [...prev, { idx, text: tok }]);
                        }}
                        className={`px-4 py-2.5 rounded-2xl border-2 border-b-4 text-sm sm:text-base font-extrabold transition ${
                          used
                            ? 'bg-slate-200 dark:bg-[#37464F] border-slate-300 dark:border-[#37464F] text-transparent select-none'
                            : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] hover:border-[#1CB0F6] active:translate-y-[2px] active:border-b-2 cursor-pointer'
                        }`}
                      >
                        {tok}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* 2. MULTIPLE CHOICE */}
        {current.type === 'multiple_choice' && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-slate-50 dark:bg-[#1A2C32] p-4 flex items-center gap-3">
              {current.audioText && (
                <button
                  type="button"
                  onClick={() => speakText(current.audioText!, speechLang, 1)}
                  className="p-2.5 rounded-xl bg-[#1CB0F6] text-white cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              )}
              <span className="text-xl font-black">{current.questionText}</span>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {current.options.map((opt, idx) => {
                const active = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={status !== 'idle'}
                    onClick={() => {
                      playTap();
                      setSelectedOption(opt.id);
                      if (opt.audioText) speakText(opt.audioText, speechLang, 1);
                    }}
                    className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 border-b-4 flex items-center justify-between gap-3 transition cursor-pointer ${
                      active
                        ? 'bg-[#DDF4FF] dark:bg-[#1CB0F6]/20 border-[#1CB0F6] text-[#0284C7] dark:text-[#38BDF8]'
                        : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg border-2 border-slate-300 dark:border-[#37464F] flex items-center justify-center text-xs font-black">
                        {idx + 1}
                      </span>
                      <span className="font-extrabold text-base">{opt.text}</span>
                    </div>
                    {opt.audioText && <Volume2 className="w-4 h-4 opacity-60" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. PICTURE CHOICE */}
        {current.type === 'picture_choice' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              {current.audioText && (
                <button
                  type="button"
                  onClick={() => speakText(current.audioText!, speechLang, 1)}
                  className="p-2.5 rounded-xl bg-[#1CB0F6] text-white cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              )}
              <span className="text-2xl font-black text-[#1CB0F6]">{current.targetWord}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {current.options.map((opt, idx) => {
                const active = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={status !== 'idle'}
                    onClick={() => {
                      playTap();
                      setSelectedOption(opt.id);
                    }}
                    className={`p-4 rounded-2xl border-2 border-b-4 flex flex-col items-center gap-2 transition cursor-pointer ${
                      active
                        ? 'bg-[#DDF4FF] dark:bg-[#1CB0F6]/20 border-[#1CB0F6]'
                        : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F]'
                    }`}
                  >
                    <PictureArt artKey={opt.artKey} className="w-20 h-20" />
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-slate-400">{idx + 1}.</span>
                      <span className="font-extrabold text-sm sm:text-base">{opt.labelUz}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. MATCHING PAIRS */}
        {current.type === 'matching' && (
          <div className={`grid grid-cols-2 gap-3 ${wrongPairFlash ? 'animate-shake' : ''}`}>
            <div className="flex flex-col gap-2.5">
              {shuffledMatchColumns.left.map((pair) => {
                const done = matchedIds.includes(pair.id);
                const active = selectedLeft === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={done}
                    onClick={() => handleMatchTap('left', pair.id)}
                    className={`px-3 py-3.5 rounded-2xl border-2 border-b-4 font-extrabold text-sm sm:text-base transition ${
                      done
                        ? 'bg-[#22C55E]/15 border-[#22C55E] text-[#22C55E] opacity-60'
                        : active
                        ? 'bg-[#DDF4FF] dark:bg-[#1CB0F6]/20 border-[#1CB0F6]'
                        : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] cursor-pointer'
                    }`}
                  >
                    {pair.target}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-col gap-2.5">
              {shuffledMatchColumns.right.map((pair) => {
                const done = matchedIds.includes(pair.id);
                const active = selectedRight === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={done}
                    onClick={() => handleMatchTap('right', pair.id)}
                    className={`px-3 py-3.5 rounded-2xl border-2 border-b-4 font-extrabold text-sm sm:text-base transition ${
                      done
                        ? 'bg-[#22C55E]/15 border-[#22C55E] text-[#22C55E] opacity-60'
                        : active
                        ? 'bg-[#DDF4FF] dark:bg-[#1CB0F6]/20 border-[#1CB0F6]'
                        : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] cursor-pointer'
                    }`}
                  >
                    {pair.uz}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. FILL BLANK */}
        {current.type === 'fill_blank' && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <CharacterAvatar id="lola" size={48} />
                <div className="flex-1 rounded-2xl bg-slate-100 dark:bg-[#131F24] p-3">
                  <div className="text-[11px] font-black uppercase text-[#1CB0F6]">{current.speakerA}</div>
                  <div className="font-extrabold">{current.speakerALine}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{current.speakerAUz}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CharacterAvatar id="eddi" size={48} />
                <div className="flex-1 rounded-2xl bg-slate-100 dark:bg-[#131F24] p-3">
                  <div className="text-[11px] font-black uppercase text-[#22C55E]">{current.speakerB}</div>
                  <div className="font-extrabold">
                    {current.speakerBPrefix}
                    <span className="inline-block min-w-[72px] mx-1 px-2.5 py-0.5 rounded-lg border-2 border-dashed border-[#1CB0F6] text-[#1CB0F6] text-center">
                      {selectedOption || '_____'}
                    </span>
                    {current.speakerBSuffix}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{current.speakerBUz}</div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {current.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  disabled={status !== 'idle'}
                  onClick={() => {
                    playTap();
                    setSelectedOption(opt);
                  }}
                  className={`py-3 px-4 rounded-2xl border-2 border-b-4 font-extrabold transition cursor-pointer ${
                    selectedOption === opt
                      ? 'bg-[#DDF4FF] dark:bg-[#1CB0F6]/20 border-[#1CB0F6]'
                      : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F]'
                  }`}
                >
                  <span className="text-xs opacity-50 mr-1.5">{idx + 1}.</span>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 6. LISTEN TAP / LISTEN TYPE */}
        {(current.type === 'listen_tap' || current.type === 'listen_type') && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => speakText(current.audioText, speechLang, 1)}
                className="w-24 h-24 rounded-3xl bg-[#1CB0F6] text-white border-2 border-[#1899D6] border-b-4 flex flex-col items-center justify-center gap-1 active:translate-y-[3px] cursor-pointer"
              >
                <Volume2 className="w-9 h-9" />
                <span className="text-[11px] font-black">1.0x</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(current.audioText, speechLang, 0.65)}
                className="w-20 h-20 rounded-3xl bg-[#1CB0F6]/15 text-[#1CB0F6] border-2 border-[#1CB0F6] border-b-4 flex flex-col items-center justify-center gap-1 active:translate-y-[3px] cursor-pointer"
              >
                <Turtle className="w-7 h-7" />
                <span className="text-[11px] font-black">0.65x</span>
              </button>
            </div>

            {current.type === 'listen_tap' && !typingMode ? (
              <>
                <div className="min-h-[74px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-[#37464F] p-3 flex flex-wrap gap-2 items-center">
                  {pickedTokens.map((item, pos) => (
                    <button
                      key={`${item.idx}-${pos}`}
                      type="button"
                      disabled={status !== 'idle'}
                      onClick={() => setPickedTokens((prev) => prev.filter((_, i) => i !== pos))}
                      className="px-4 py-2 rounded-2xl bg-white dark:bg-[#1A2C32] border-2 border-[#1CB0F6] border-b-4 font-extrabold cursor-pointer"
                    >
                      {item.text}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {shuffledWordBank.map((tok, idx) => {
                    const used = pickedTokens.some((p) => p.idx === idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={used || status !== 'idle'}
                        onClick={() => {
                          playPop();
                          setPickedTokens((prev) => [...prev, { idx, text: tok }]);
                        }}
                        className={`px-4 py-2 rounded-2xl border-2 border-b-4 font-extrabold ${
                          used
                            ? 'bg-slate-200 dark:bg-[#37464F] text-transparent border-transparent'
                            : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] cursor-pointer'
                        }`}
                      >
                        {tok}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <input
                type="text"
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                disabled={status !== 'idle'}
                placeholder="Eshitganingizni yozing..."
                className="w-full rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4 font-bold text-lg focus:outline-none focus:border-[#1CB0F6]"
              />
            )}
          </div>
        )}

        {/* 7. SPEAKING */}
        {current.type === 'speaking' && (
          <div className="flex flex-col items-center gap-5">
            <div className="w-full rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-5 text-center">
              <button
                type="button"
                onClick={() => speakText(current.targetSentence, speechLang, 1)}
                className="inline-flex items-center gap-2 text-[#1CB0F6] font-extrabold text-sm mb-2 cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
                <span>Tinglab ko‘rish</span>
              </button>
              <div className="text-2xl font-black">{current.targetSentence}</div>
              <div className="text-sm font-bold text-slate-500 mt-1">{current.translationUz}</div>
              <div className="text-xs font-extrabold text-[#22C55E] mt-2">
                Talaffuz: [{current.phoneticHintUz}]
              </div>
            </div>

            <button
              type="button"
              onClick={startVoiceCapture}
              disabled={status !== 'idle'}
              className={`w-full max-w-xs py-5 rounded-3xl border-2 border-b-4 font-black flex items-center justify-center gap-3 transition cursor-pointer ${
                listeningMic
                  ? 'bg-[#FF4B4B] border-[#EA2B2B] text-white animate-pulse'
                  : 'bg-[#1CB0F6] border-[#1899D6] text-white'
              }`}
            >
              {listeningMic ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              <span>{listeningMic ? 'Tinglanmoqda...' : 'Mikrofonga gapiring'}</span>
            </button>

            {spokenTranscript && (
              <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1A2C32] text-sm font-bold">
                Eshitildi: «{spokenTranscript}»
              </div>
            )}

            {status === 'idle' && (
              <button
                type="button"
                onClick={handleContinue}
                className="text-xs font-extrabold uppercase tracking-wide text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {t.actions.skip}
              </button>
            )}
          </div>
        )}

        {/* 8. NON-LATIN SCRIPT TRACE / SOUND */}
        {current.type === 'script_trace' && (
          <ScriptTracePad
            character={current.character}
            romanization={current.romanization}
            speechLang={speechLang}
            onDrawnChange={setHasTracedInk}
          />
        )}

        {current.type === 'script_sound' && (
          <div className="flex flex-col items-center gap-5">
            <button
              type="button"
              onClick={() => speakText(current.audioText || current.character, speechLang, 1)}
              className="w-32 h-32 rounded-3xl bg-white dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] border-b-4 flex flex-col items-center justify-center gap-1 cursor-pointer"
            >
              <span className="text-6xl font-black">{current.character}</span>
              <Volume2 className="w-4 h-4 text-[#1CB0F6]" />
            </button>
            <div className="grid grid-cols-2 gap-3 w-full">
              {(current.options || []).map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  disabled={status !== 'idle'}
                  onClick={() => setSelectedOption(opt)}
                  className={`py-3.5 px-4 rounded-2xl border-2 border-b-4 font-extrabold cursor-pointer ${
                    selectedOption === opt
                      ? 'bg-[#DDF4FF] dark:bg-[#1CB0F6]/20 border-[#1CB0F6]'
                      : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F]'
                  }`}
                >
                  {idx + 1}. {opt}
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Action & Feedback Banner */}
      <footer
        className={`border-t-2 transition-colors ${
          status === 'correct'
            ? 'bg-[#D7FFB8] dark:bg-[#17361E] border-[#22C55E]'
            : status === 'typo'
            ? 'bg-[#FEF3C7] dark:bg-[#3A2D0C] border-[#FFC800]'
            : status === 'wrong'
            ? 'bg-[#FFDFE0] dark:bg-[#3A171A] border-[#FF4B4B]'
            : 'bg-white dark:bg-[#131F24] border-slate-200 dark:border-[#37464F]'
        }`}
      >
        <div className="max-w-2xl mx-auto px-4 py-4 flex flex-col gap-3">
          {status !== 'idle' && (
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <div
                  className={`text-lg font-black ${
                    status === 'correct'
                      ? 'text-[#16A34A] dark:text-[#4ADE80]'
                      : status === 'typo'
                      ? 'text-[#D97706] dark:text-[#FACC15]'
                      : 'text-[#EA2B2B] dark:text-[#FF7878]'
                  }`}
                >
                  {status === 'correct' && (
                    <span className="inline-flex items-center gap-1.5">
                      <AppleEmoji emoji="🎉" size={18} />
                      {t.feedback.correct[correctCount % t.feedback.correct.length]}
                    </span>
                  )}
                  {status === 'typo' && t.feedback.typo}
                  {status === 'wrong' && `${t.feedback.wrongPrefix} ${feedbackCorrectAnswer}`}
                </div>
                {status === 'typo' && (
                  <div className="text-xs font-bold opacity-85">
                    To‘liq shakli: {feedbackCorrectAnswer}
                  </div>
                )}
                {status === 'wrong' && !aiExplanation && (
                  <button
                    type="button"
                    onClick={handleExplainAi}
                    disabled={aiLoading}
                    className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-[#1A2C32] text-[#1CB0F6] text-xs font-extrabold border border-[#1CB0F6]/40 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{aiLoading ? 'AI tahlil qilmoqda...' : t.actions.explainAi}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {aiExplanation && (
            <div className="rounded-2xl bg-white/90 dark:bg-[#1A2C32] border border-[#1CB0F6]/40 p-3 text-xs sm:text-sm font-bold leading-relaxed">
              {aiExplanation}
            </div>
          )}

          {status === 'idle' ? (
            <button
              type="button"
              disabled={!isReadyToCheck}
              onClick={handleCheck}
              className={`w-full py-3.5 rounded-2xl font-black text-base tracking-wide border-2 border-b-4 transition ${
                isReadyToCheck
                  ? 'bg-[#22C55E] border-[#16A34A] text-white active:translate-y-[3px] active:border-b-2 cursor-pointer'
                  : 'bg-slate-200 dark:bg-[#37464F] border-slate-300 dark:border-[#37464F] text-slate-400 dark:text-[#52656D] cursor-not-allowed'
              }`}
            >
              {t.actions.check}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleContinue}
              className={`w-full py-3.5 rounded-2xl font-black text-base tracking-wide border-2 border-b-4 text-white active:translate-y-[3px] active:border-b-2 cursor-pointer ${
                status === 'wrong'
                  ? 'bg-[#FF4B4B] border-[#EA2B2B]'
                  : status === 'typo'
                  ? 'bg-[#FF9600] border-[#E58600]'
                  : 'bg-[#22C55E] border-[#16A34A]'
              }`}
            >
              {t.actions.continue}
            </button>
          )}
        </div>
      </footer>

      {/* Quit Confirm Modal */}
      {showQuitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] p-6 flex flex-col items-center text-center gap-4">
            <Mascot mood="supportive" size={110} outfit={equippedOutfit} />
            <h3 className="text-xl font-black">Darsdan chiqmoqchimisiz?</h3>
            <p className="text-sm font-bold text-slate-500 dark:text-slate-300">
              Hozir chiqsangiz, ushbu darsdagi barcha jarayoningiz saqlanmaydi.
            </p>
            <button
              onClick={() => setShowQuitConfirm(false)}
              className="w-full py-3 rounded-2xl bg-[#1CB0F6] border-2 border-[#1899D6] border-b-4 text-white font-black cursor-pointer"
            >
              DAVOM ETTIRISH
            </button>
            <button
              onClick={onExit}
              className="w-full py-2.5 rounded-2xl text-[#FF4B4B] font-black cursor-pointer"
            >
              BARIBIR CHIQISH
            </button>
          </div>
        </div>
      )}

      {/* 0 Energy / 0 Hearts Modal */}
      {showOutOfResource && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] p-6 flex flex-col items-center text-center gap-4">
            <Mascot mood="sleepy" size={115} outfit={equippedOutfit} />
            <h3 className="text-xl font-black text-[#FF4B4B]">
              {heartsMode ? t.energy.outOfHearts : t.energy.outOfEnergy}
            </h3>
            {nextRegenTs && (
              <p className="text-xs font-extrabold text-slate-400">
                {t.energy.waitLabel} {formatCountdown(nextRegenTs - getEffectiveNow(devDayOffset))}
              </p>
            )}
            <button
              onClick={() => {
                rechargeByPractice();
                setShowOutOfResource(false);
              }}
              className="w-full py-3 rounded-2xl bg-[#1CB0F6] border-2 border-[#1899D6] border-b-4 text-white font-black cursor-pointer"
            >
              {t.energy.practiceRecharge}
            </button>
            <button
              disabled={gems < 50}
              onClick={() => {
                if (refillResourceWithGems()) setShowOutOfResource(false);
              }}
              className={`w-full py-3 rounded-2xl border-2 border-b-4 font-black cursor-pointer ${
                gems >= 50
                  ? 'bg-[#22C55E] border-[#16A34A] text-white'
                  : 'bg-slate-200 dark:bg-[#37464F] text-slate-400 border-transparent cursor-not-allowed'
              }`}
            >
              {t.energy.gemRefill}
            </button>
            <button
              onClick={() => {
                activateSuper();
                setShowOutOfResource(false);
              }}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#CE82FF] to-[#1CB0F6] text-white font-black cursor-pointer"
            >
              {t.energy.superLabel}
            </button>
            <button
              onClick={onExit}
              className="text-sm font-extrabold text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              Keyinroq davom etaman
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
