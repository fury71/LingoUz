import React, { useState } from 'react';
import { Check, Play, Timer } from 'lucide-react';
import { MATH_UNITS } from './mathCurriculum';
import { MathLessonRunner } from './MathLessonRunner';
import { CharacterAvatar } from '../../components/Characters';
import { useAppStore } from '../../store/useAppStore';
import { playPop } from '../../audio/soundEngine';

export const MathHub: React.FC = () => {
  const { mathCompletedUnits } = useAppStore();
  const safeMath = mathCompletedUnits ?? [];
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [madnessMode, setMadnessMode] = useState(false);

  if (madnessMode) {
    const allQ = MATH_UNITS.flatMap((u) => u.questions).slice(0, 10);
    return (
      <MathLessonRunner
        unitId="math-madness"
        titleUz="Tezkor hisob (Math Madness)"
        questions={allQ}
        timedMode
        onExit={() => setMadnessMode(false)}
      />
    );
  }

  const activeUnit = MATH_UNITS.find((u) => u.id === activeUnitId);
  if (activeUnit) {
    return (
      <MathLessonRunner
        unitId={activeUnit.id}
        titleUz={`${activeUnit.number}-bo‘lim · ${activeUnit.titleUz}`}
        questions={activeUnit.questions}
        onExit={() => setActiveUnitId(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-8">
      <div className="rounded-3xl bg-[#1CB0F6] border-b-4 border-[#1899D6] p-5 text-white flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <CharacterAvatar id="zara" size={64} />
          <div>
            <div className="text-xs font-black uppercase opacity-90">Matematika kursi</div>
            <h1 className="text-xl sm:text-2xl font-black">Matematika va sonlar</h1>
            <p className="text-xs font-bold opacity-90">
              Ustoz Zara bilan 12 ta bo‘lim va tezkor hisob o‘yinlari ·{' '}
              {safeMath.length > 0 ? `${safeMath.length}/12 bajarildi` : 'Hali boshlanmagan'}
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            playPop();
            setMadnessMode(true);
          }}
          className="shrink-0 px-3.5 py-2.5 rounded-2xl bg-white text-[#1CB0F6] font-black text-xs border-b-4 border-[#BAE6FD] flex items-center gap-1.5 cursor-pointer"
        >
          <Timer className="w-4 h-4" />
          <span>Tezkor hisob (60s)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {MATH_UNITS.map((unit) => {
          const done = safeMath.includes(unit.id);
          return (
            <button
              key={unit.id}
              onClick={() => {
                playPop();
                setActiveUnitId(unit.id);
              }}
              className={`p-4 rounded-2xl border-2 border-b-4 text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                done
                  ? 'bg-[#1CB0F6]/15 border-[#1CB0F6]'
                  : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] hover:border-[#1CB0F6]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl font-black flex items-center justify-center text-white ${
                    done ? 'bg-[#22C55E]' : 'bg-[#1CB0F6]'
                  }`}
                >
                  {done ? <Check className="w-6 h-6" /> : unit.number}
                </div>
                <div>
                  <div className="font-black text-sm sm:text-base">{unit.titleUz}</div>
                  <div className="text-xs font-bold text-slate-500">{unit.subtitleUz}</div>
                </div>
              </div>
              <Play className="w-5 h-5 text-[#1CB0F6] shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
