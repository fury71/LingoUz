import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, CheckCircle2, Volume2, X } from 'lucide-react';
import { MiniStory } from '../../types';
import { CharacterAvatar } from '../../components/Characters';
import { Mascot } from '../../components/Mascot';
import { useAppStore } from '../../store/useAppStore';
import { playCorrect, playTap, playVictory, playWrong, speakText } from '../../audio/soundEngine';

interface MiniStoryPlayerProps {
  story: MiniStory;
  courseId: string;
  sectionId: string;
  nodeId: string;
  nextNodeId?: string;
  speechLang?: string;
  onExit: () => void;
}

export const MiniStoryPlayer: React.FC<MiniStoryPlayerProps> = ({
  story,
  courseId,
  sectionId,
  nodeId,
  nextNodeId,
  speechLang = 'en-US',
  onExit,
}) => {
  const { recordLessonCompletion, equippedOutfit } = useAppStore();
  const [visibleLines, setVisibleLines] = useState(1);
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const [questionIdx, setQuestionIdx] = useState<number | null>(null);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [answerFeedback, setAnswerFeedback] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);

  const allLinesShown = visibleLines >= story.lines.length;

  const handleNextLine = () => {
    playTap();
    if (!allLinesShown) {
      const next = visibleLines + 1;
      setVisibleLines(next);
      const line = story.lines[next - 1];
      if (line) speakText(line.text, speechLang, 1);
    } else if (questionIdx === null && story.questions.length > 0) {
      setQuestionIdx(0);
    } else {
      completeStory();
    }
  };

  const handleAnswerQuestion = (idx: number) => {
    if (questionIdx === null || answerFeedback !== 'idle') return;
    const q = story.questions[questionIdx];
    setSelectedAns(idx);
    if (idx === q.correctIndex) {
      playCorrect();
      setAnswerFeedback('ok');
    } else {
      playWrong();
      setMistakes((m) => m + 1);
      setAnswerFeedback('bad');
    }
  };

  const handleNextQuestion = () => {
    if (questionIdx === null) return;
    if (questionIdx + 1 < story.questions.length) {
      setQuestionIdx(questionIdx + 1);
      setSelectedAns(null);
      setAnswerFeedback('idle');
    } else {
      completeStory();
    }
  };

  const completeStory = () => {
    playVictory();
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
    recordLessonCompletion({
      courseId,
      sectionId,
      nodeId,
      nextNodeId,
      storyId: story.id,
      baseXp: 20,
      isPerfect: mistakes === 0,
      correctCount: story.questions.length,
    });
    setFinished(true);
  };

  if (finished) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-[#131F24] text-center gap-5">
        <Mascot mood="cheering" size={145} outfit={equippedOutfit} />
        <h2 className="text-3xl font-black text-[#FFC800]">Hikoya yakunlandi!</h2>
        <p className="font-bold text-slate-500 dark:text-slate-300">
          «{story.titleUz}» hikoyasidan +20 XP va +5 olmos oldingiz!
        </p>
        <button
          onClick={onExit}
          className="w-full max-w-xs py-3.5 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 text-white font-black cursor-pointer"
        >
          DAVOM ETISH
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#131F24] text-slate-900 dark:text-white">
      <header className="max-w-2xl w-full mx-auto px-4 pt-4 pb-3 flex items-center justify-between border-b border-slate-200 dark:border-[#37464F]">
        <button
          onClick={onExit}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2C32] cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>
        <div className="text-center">
          <div className="text-xs font-extrabold uppercase text-[#CE82FF]">Hikoya</div>
          <div className="font-black text-base">{story.titleUz}</div>
        </div>
        <div className="text-xs font-black text-slate-400">
          {visibleLines}/{story.lines.length}
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-5 flex flex-col gap-3 overflow-y-auto">
        {story.lines.slice(0, visibleLines).map((line, idx) => (
          <div
            key={idx}
            className="flex items-start gap-3 p-3.5 rounded-2xl border-2 border-slate-200 dark:border-[#37464F] bg-slate-50 dark:bg-[#1A2C32]"
          >
            <CharacterAvatar id={line.characterId || 'eddi'} size={44} />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-[#1CB0F6]">{line.speaker}</span>
                <button
                  onClick={() => speakText(line.text, speechLang, 1)}
                  className="p-1 text-[#1CB0F6] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <div className="font-extrabold text-base mt-0.5 flex flex-wrap gap-x-1.5">
                {line.text.split(' ').map((raw, wIdx) => {
                  const clean = raw.replace(/[.,!?']/g, '');
                  const hint = line.wordHints?.[clean];
                  return hint ? (
                    <button
                      key={wIdx}
                      type="button"
                      onClick={() => setActiveHint(`${clean} = ${hint}`)}
                      className="underline decoration-dotted decoration-2 underline-offset-4 decoration-[#1CB0F6] cursor-pointer"
                    >
                      {raw}
                    </button>
                  ) : (
                    <span key={wIdx}>{raw}</span>
                  );
                })}
              </div>
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1">
                {line.translationUz}
              </div>
            </div>
          </div>
        ))}

        {activeHint && (
          <div className="px-4 py-2 rounded-xl bg-[#1CB0F6]/15 text-[#1CB0F6] text-xs font-black self-center">
            {activeHint}
          </div>
        )}

        {questionIdx !== null && story.questions[questionIdx] && (
          <div className="mt-3 rounded-3xl border-2 border-[#CE82FF] bg-[#CE82FF]/10 p-5 flex flex-col gap-3">
            <div className="text-xs font-black uppercase text-[#CE82FF]">
              Savol {questionIdx + 1} / {story.questions.length}
            </div>
            <div className="text-lg font-black">{story.questions[questionIdx].questionText}</div>
            <div className="flex flex-col gap-2">
              {story.questions[questionIdx].options.map((opt, oIdx) => {
                const isSel = selectedAns === oIdx;
                const isRight = oIdx === story.questions[questionIdx].correctIndex;
                return (
                  <button
                    key={oIdx}
                    disabled={answerFeedback !== 'idle'}
                    onClick={() => handleAnswerQuestion(oIdx)}
                    className={`w-full text-left px-4 py-3 rounded-2xl border-2 border-b-4 font-extrabold flex items-center justify-between cursor-pointer ${
                      answerFeedback !== 'idle' && isRight
                        ? 'bg-[#22C55E]/20 border-[#22C55E] text-[#16A34A] dark:text-[#4ADE80]'
                        : answerFeedback === 'bad' && isSel
                        ? 'bg-[#FF4B4B]/20 border-[#FF4B4B] text-[#FF4B4B]'
                        : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F]'
                    }`}
                  >
                    <span>{opt}</span>
                    {answerFeedback !== 'idle' && isRight && <CheckCircle2 className="w-5 h-5" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-2xl w-full mx-auto px-4 py-4 border-t border-slate-200 dark:border-[#37464F]">
        {questionIdx !== null ? (
          <button
            disabled={answerFeedback === 'idle'}
            onClick={handleNextQuestion}
            className={`w-full py-3.5 rounded-2xl font-black border-2 border-b-4 transition ${
              answerFeedback !== 'idle'
                ? 'bg-[#22C55E] border-[#16A34A] text-white cursor-pointer'
                : 'bg-slate-200 dark:bg-[#37464F] text-slate-400 border-transparent cursor-not-allowed'
            }`}
          >
            DAVOM ETISH
          </button>
        ) : (
          <button
            onClick={handleNextLine}
            className="w-full py-3.5 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 text-white font-black flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{allLinesShown ? 'SAVOLLARGA O‘TISH' : 'KEYINGI JUMLA'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </footer>
    </div>
  );
};
