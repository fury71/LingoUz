import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Delete, Flame, Sparkles, Timer, X } from 'lucide-react';
import { MathQuestion } from './mathCurriculum';
import { evaluateMathExpression } from './mathParser';
import { CharacterAvatar } from '../../components/Characters';
import { useAppStore } from '../../store/useAppStore';
import { playCombo, playCorrect, playPop, playTap, playVictory, playWrong } from '../../audio/soundEngine';

interface MathLessonRunnerProps {
  unitId: string;
  titleUz: string;
  questions: MathQuestion[];
  timedMode?: boolean;
  onExit: () => void;
}

export const MathLessonRunner: React.FC<MathLessonRunnerProps> = ({
  unitId,
  titleUz,
  questions,
  timedMode = false,
  onExit,
}) => {
  const { recordLessonCompletion } = useAppStore();

  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [finished, setFinished] = useState(false);

  // Timed Math Madness countdown
  const [secondsLeft, setSecondsLeft] = useState(timedMode ? 60 : 0);

  // Build Number (5 dashed slots)
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null, null, null]);
  const [usedTileIndices, setUsedTileIndices] = useState<number[]>([]);
  const [activeSlot, setActiveSlot] = useState(0);

  // MC / Bigger / Fraction
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  // Numpad / Balance scale
  const [numInput, setNumInput] = useState('');
  const [expectedLabel, setExpectedLabel] = useState('');

  const q = questions[idx];

  useEffect(() => {
    if (!timedMode || finished) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          finishSession();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timedMode, finished]);

  const resetInputs = () => {
    setSlots([null, null, null, null, null]);
    setUsedTileIndices([]);
    setActiveSlot(0);
    setSelectedChoice(null);
    setNumInput('');
    setStatus('idle');
    setExpectedLabel('');
  };

  const finishSession = () => {
    playVictory();
    confetti({ particleCount: 80, spread: 65, origin: { y: 0.65 } });
    recordLessonCompletion({
      courseId: 'math',
      mathUnitId: unitId,
      baseXp: 20 + correctCount * 2,
      isPerfect: wrongCount === 0,
      correctCount,
    });
    setFinished(true);
  };

  const handleTileTap = (tileIdx: number, val: string) => {
    if (status !== 'idle' || usedTileIndices.includes(tileIdx)) return;
    playPop();
    const targetPos = slots[activeSlot] === null ? activeSlot : slots.findIndex((s) => s === null);
    if (targetPos === -1) return;
    const nextSlots = [...slots];
    nextSlots[targetPos] = val;
    setSlots(nextSlots);
    setUsedTileIndices((u) => [...u, tileIdx]);
    const nextEmpty = nextSlots.findIndex((s) => s === null);
    setActiveSlot(nextEmpty === -1 ? 4 : nextEmpty);
  };

  const handleSlotClear = (slotIdx: number) => {
    if (status !== 'idle') return;
    const val = slots[slotIdx];
    if (!val) {
      setActiveSlot(slotIdx);
      return;
    }
    playTap();
    const nextSlots = [...slots];
    nextSlots[slotIdx] = null;
    setSlots(nextSlots);
    setActiveSlot(slotIdx);
    // Free first matching used tile index
    if (q.kind === 'build_number') {
      const matchUsedIdx = usedTileIndices.find((ti) => q.tiles[ti] === val);
      if (matchUsedIdx !== undefined) {
        setUsedTileIndices((u) => u.filter((x) => x !== matchUsedIdx));
      }
    }
  };

  const handleCheck = () => {
    if (!q || status !== 'idle') return;
    let isOk = false;
    let expected = '';

    if (q.kind === 'build_number') {
      const expr = slots.filter(Boolean).join('');
      const parsed = evaluateMathExpression(expr);
      isOk = parsed.ok && Math.abs(parsed.value - q.target) < 1e-6;
      expected = String(q.target);
    } else if (q.kind === 'mc' || q.kind === 'fraction_visual') {
      isOk = selectedChoice === q.correctIndex;
      expected = q.options[q.correctIndex];
    } else if (q.kind === 'bigger') {
      const rightIdx = q.leftValue >= q.rightValue ? 0 : 1;
      isOk = selectedChoice === rightIdx;
      expected = rightIdx === 0 ? q.leftLabel : q.rightLabel;
    } else if (q.kind === 'numpad' || q.kind === 'balance_scale') {
      isOk = Number(numInput) === q.answer;
      expected = String(q.answer);
    }

    setExpectedLabel(expected);
    if (isOk) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setCorrectCount((c) => c + 1);
      setStatus('correct');
      if (nextCombo >= 3) playCombo();
      else playCorrect();
    } else {
      setCombo(0);
      setWrongCount((w) => w + 1);
      setStatus('wrong');
      playWrong();
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      finishSession();
    } else {
      setIdx((i) => i + 1);
      resetInputs();
    }
  };

  const ready =
    q &&
    status === 'idle' &&
    ((q.kind === 'build_number' && slots.some(Boolean)) ||
      ((q.kind === 'mc' || q.kind === 'bigger' || q.kind === 'fraction_visual') &&
        selectedChoice !== null) ||
      ((q.kind === 'numpad' || q.kind === 'balance_scale') && numInput.length > 0));

  if (finished) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-[#131F24] text-center gap-5">
        <CharacterAvatar id="zara" size={115} />
        <h2 className="text-3xl font-black text-[#1CB0F6]">Matematika darsi yakunlandi!</h2>
        <p className="font-bold text-slate-500 dark:text-slate-300">
          {titleUz} · {correctCount} ta to‘g‘ri javob (+{20 + correctCount * 2} XP)
        </p>
        <button
          onClick={onExit}
          className="w-full max-w-xs py-3.5 rounded-2xl bg-[#1CB0F6] border-2 border-[#1899D6] border-b-4 text-white font-black cursor-pointer"
        >
          DAVOM ETISH
        </button>
      </div>
    );
  }

  if (!q) return null;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#131F24] text-slate-900 dark:text-white">
      <header className="max-w-2xl w-full mx-auto px-4 pt-4 pb-2 flex items-center gap-3">
        <button onClick={onExit} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2C32] cursor-pointer">
          <X className="w-6 h-6" />
        </button>
        <div className="flex-1 h-4 rounded-full bg-slate-200 dark:bg-[#37464F] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#1CB0F6] transition-all duration-300"
            style={{ width: `${Math.max(10, Math.round((idx / questions.length) * 100))}%` }}
          />
        </div>
        {timedMode && (
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FF9600]/15 text-[#FF9600] font-black text-xs">
            <Timer className="w-4 h-4" />
            <span>{secondsLeft}s</span>
          </div>
        )}
        {combo >= 2 && (
          <div className="flex items-center gap-1 text-[#FF9600] font-black text-xs">
            <Flame className="w-4 h-4 fill-[#FF9600]" />
            <span>{combo}x</span>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-5 flex flex-col justify-center gap-6">
        <div className="flex items-center gap-3">
          <CharacterAvatar id="zara" size={56} />
          <div>
            <div className="text-xs font-black uppercase text-[#1CB0F6]">Zara · Matematika</div>
            <h2 className="text-xl font-black">{q.promptUz}</h2>
          </div>
        </div>

        {/* 1. BUILD NUMBER ("Son tuzish") */}
        {q.kind === 'build_number' && (
          <div className="flex flex-col items-center gap-6">
            <div className="px-8 py-4 rounded-3xl bg-[#1CB0F6]/15 border-2 border-[#1CB0F6] text-center">
              <div className="text-xs font-extrabold uppercase text-[#1CB0F6]">Maqsadli son</div>
              <div className="text-4xl font-black text-[#1CB0F6] mt-0.5">{q.target}</div>
            </div>

            {/* 5 dashed slots */}
            <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
              {slots.map((s, sIdx) => {
                const isOp = s && ['+', '-', '×', '÷'].includes(s);
                return (
                  <button
                    key={sIdx}
                    type="button"
                    onClick={() => handleSlotClear(sIdx)}
                    className={`w-14 h-16 rounded-2xl border-2 flex items-center justify-center text-xl font-black transition cursor-pointer ${
                      s
                        ? isOp
                          ? 'bg-[#1CB0F6] border-[#1899D6] border-b-4 text-white'
                          : 'bg-white dark:bg-[#1A2C32] border-[#1CB0F6] border-b-4'
                        : activeSlot === sIdx
                        ? 'border-dashed border-[#1CB0F6] bg-[#1CB0F6]/10'
                        : 'border-dashed border-slate-300 dark:border-[#37464F]'
                    }`}
                  >
                    {s || ''}
                  </button>
                );
              })}
            </div>

            {/* White digit tiles + Blue operator tiles */}
            <div className="flex flex-wrap justify-center gap-3">
              {q.tiles.map((tile, tIdx) => {
                const used = usedTileIndices.includes(tIdx);
                const isOp = ['+', '-', '×', '÷'].includes(tile);
                return (
                  <button
                    key={tIdx}
                    type="button"
                    disabled={used || status !== 'idle'}
                    onClick={() => handleTileTap(tIdx, tile)}
                    className={`min-w-[58px] h-14 px-4 rounded-2xl border-2 border-b-4 font-black text-xl transition ${
                      used
                        ? 'bg-slate-200 dark:bg-[#37464F] border-transparent text-transparent'
                        : isOp
                        ? 'bg-[#1CB0F6] border-[#1899D6] text-white active:translate-y-[2px] cursor-pointer'
                        : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] text-slate-900 dark:text-white active:translate-y-[2px] cursor-pointer'
                    }`}
                  >
                    {tile}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. MULTIPLE CHOICE */}
        {q.kind === 'mc' && (
          <div className="flex flex-col gap-4">
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] text-center text-3xl font-black">
              {q.expression}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {q.options.map((opt, oIdx) => (
                <button
                  key={oIdx}
                  disabled={status !== 'idle'}
                  onClick={() => setSelectedChoice(oIdx)}
                  className={`py-4 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer ${
                    selectedChoice === oIdx
                      ? 'bg-[#DDF4FF] dark:bg-[#1CB0F6]/20 border-[#1CB0F6]'
                      : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3. WHICH IS BIGGER */}
        {q.kind === 'bigger' && (
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: q.leftLabel, idx: 0 },
              { label: q.rightLabel, idx: 1 },
            ].map((item) => (
              <button
                key={item.idx}
                disabled={status !== 'idle'}
                onClick={() => setSelectedChoice(item.idx)}
                className={`py-10 px-4 rounded-3xl border-2 border-b-4 font-black text-3xl cursor-pointer ${
                  selectedChoice === item.idx
                    ? 'bg-[#DDF4FF] dark:bg-[#1CB0F6]/20 border-[#1CB0F6]'
                    : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {/* 4. FRACTION VISUAL */}
        {q.kind === 'fraction_visual' && (
          <div className="flex flex-col items-center gap-5">
            <div className="flex gap-1.5 p-4 rounded-3xl bg-slate-50 dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F]">
              {Array.from({ length: q.denominator }).map((_, i) => (
                <div
                  key={i}
                  className={`w-12 h-16 rounded-xl border-2 ${
                    i < q.numerator
                      ? 'bg-[#1CB0F6] border-[#1899D6]'
                      : 'bg-slate-200 dark:bg-[#131F24] border-slate-300 dark:border-[#37464F]'
                  }`}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
              {q.options.map((opt, oIdx) => (
                <button
                  key={oIdx}
                  disabled={status !== 'idle'}
                  onClick={() => setSelectedChoice(oIdx)}
                  className={`py-4 rounded-2xl border-2 border-b-4 font-black text-xl cursor-pointer ${
                    selectedChoice === oIdx
                      ? 'bg-[#DDF4FF] dark:bg-[#1CB0F6]/20 border-[#1CB0F6]'
                      : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 5. NUMPAD & BALANCE SCALE */}
        {(q.kind === 'numpad' || q.kind === 'balance_scale') && (
          <div className="flex flex-col items-center gap-4">
            {q.kind === 'balance_scale' ? (
              <div className="w-full p-5 rounded-3xl bg-slate-50 dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] flex flex-col items-center gap-2">
                <div className="flex items-center justify-around w-full max-w-xs border-b-4 border-[#1CB0F6] pb-2">
                  <span className="px-4 py-2 rounded-xl bg-[#1CB0F6]/15 font-black text-xl text-[#1CB0F6]">
                    {q.leftDisplay}
                  </span>
                  <span className="font-black text-xl">=</span>
                  <span className="px-4 py-2 rounded-xl bg-[#22C55E]/15 font-black text-xl text-[#22C55E]">
                    {q.rightTotal}
                  </span>
                </div>
                <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-b-[16px] border-l-transparent border-r-transparent border-b-[#1CB0F6]" />
              </div>
            ) : (
              <div className="w-full p-5 rounded-3xl bg-slate-50 dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] text-center text-2xl font-black">
                {q.question}
              </div>
            )}

            <div className="w-40 h-14 rounded-2xl border-2 border-[#1CB0F6] bg-white dark:bg-[#1A2C32] flex items-center justify-center text-2xl font-black">
              {numInput || '?'}
            </div>

            <div className="grid grid-cols-3 gap-2 w-64">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '0'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    playTap();
                    setNumInput((n) => (n.length < 5 ? n + d : n));
                  }}
                  className="py-3 rounded-2xl bg-white dark:bg-[#1A2C32] border-2 border-slate-200 dark:border-[#37464F] border-b-4 font-black text-lg cursor-pointer"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setNumInput((n) => n.slice(0, -1))}
                className="py-3 rounded-2xl bg-slate-100 dark:bg-[#37464F] border-2 border-slate-200 dark:border-[#37464F] border-b-4 flex items-center justify-center cursor-pointer"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </main>

      <footer
        className={`border-t-2 p-4 ${
          status === 'correct'
            ? 'bg-[#D7FFB8] dark:bg-[#17361E] border-[#22C55E]'
            : status === 'wrong'
            ? 'bg-[#FFDFE0] dark:bg-[#3A171A] border-[#FF4B4B]'
            : 'bg-white dark:bg-[#131F24] border-slate-200 dark:border-[#37464F]'
        }`}
      >
        <div className="max-w-2xl mx-auto flex flex-col gap-3">
          {status !== 'idle' && (
            <div className={`font-black text-lg ${status === 'correct' ? 'text-[#16A34A] dark:text-[#4ADE80]' : 'text-[#EA2B2B] dark:text-[#FF7878]'}`}>
              {status === 'correct' ? (
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5" /> To‘g‘ri! Zo‘r hisob!
                </span>
              ) : (
                `To‘g‘ri javob: ${expectedLabel}`
              )}
            </div>
          )}

          {status === 'idle' ? (
            <button
              disabled={!ready}
              onClick={handleCheck}
              className={`w-full py-3.5 rounded-2xl font-black border-2 border-b-4 ${
                ready
                  ? 'bg-[#1CB0F6] border-[#1899D6] text-white cursor-pointer'
                  : 'bg-slate-200 dark:bg-[#37464F] border-transparent text-slate-400 cursor-not-allowed'
              }`}
            >
              TEKSHIRISH
            </button>
          ) : (
            <button
              onClick={handleNext}
              className={`w-full py-3.5 rounded-2xl font-black border-2 border-b-4 text-white cursor-pointer ${
                status === 'wrong' ? 'bg-[#FF4B4B] border-[#EA2B2B]' : 'bg-[#22C55E] border-[#16A34A]'
              }`}
            >
              DAVOM ETISH
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
