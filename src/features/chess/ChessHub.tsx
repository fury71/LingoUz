import React, { useState } from 'react';
import { Check, Play, Swords } from 'lucide-react';
import { CHESS_PUZZLES, CHESS_UNITS } from './chessPuzzles';
import { ChessBoardRunner } from './ChessBoardRunner';
import { CharacterAvatar } from '../../components/Characters';
import { useAppStore } from '../../store/useAppStore';
import { playPop } from '../../audio/soundEngine';

export const ChessHub: React.FC = () => {
  const { chessSolvedPuzzles } = useAppStore();
  const safeChess = chessSolvedPuzzles ?? [];
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [vsCoachLevel, setVsCoachLevel] = useState<1 | 2 | 3 | null>(null);

  if (vsCoachLevel) {
    return (
      <ChessBoardRunner
        mode="vs_coach"
        unitTitleUz={`Professor Sher (${vsCoachLevel}-daraja)`}
        aiDifficulty={vsCoachLevel}
        onExit={() => setVsCoachLevel(null)}
      />
    );
  }

  if (activeUnitId) {
    const unit = CHESS_UNITS.find((u) => u.id === activeUnitId)!;
    const puzzles = CHESS_PUZZLES.filter((p) => p.unitId === activeUnitId);
    return (
      <ChessBoardRunner
        mode="puzzles"
        unitTitleUz={`${unit.number}-bo‘lim · ${unit.titleUz}`}
        puzzles={puzzles}
        onExit={() => setActiveUnitId(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-8">
      <div className="rounded-3xl bg-[#00CD9C] border-b-4 border-[#059669] p-5 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <CharacterAvatar id="sher" size={64} />
          <div>
            <div className="text-xs font-black uppercase opacity-90">Shaxmat akademiyasi</div>
            <h1 className="text-xl sm:text-2xl font-black">Shaxmat jumboqlari</h1>
            <p className="text-xs font-bold opacity-90">
              Professor Sher bilan 9 bo‘lim, {CHESS_PUZZLES.length} ta taktik jumboq (
              {safeChess.length > 0 ? `${safeChess.length} yechildi` : 'Hali boshlanmagan'})
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {([1, 2, 3] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => {
                playPop();
                setVsCoachLevel(lvl);
              }}
              className="px-3 py-2 rounded-2xl bg-white text-[#059669] font-black text-xs border-b-4 border-[#A7F3D0] flex items-center gap-1 cursor-pointer"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>AI {lvl}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CHESS_UNITS.map((unit) => {
          const unitPuzzles = CHESS_PUZZLES.filter((p) => p.unitId === unit.id);
          const solvedHere = unitPuzzles.filter((p) => safeChess.includes(p.id)).length;
          const allDone = solvedHere >= unitPuzzles.length && unitPuzzles.length > 0;

          return (
            <button
              key={unit.id}
              onClick={() => {
                playPop();
                setActiveUnitId(unit.id);
              }}
              className={`p-4 rounded-2xl border-2 border-b-4 text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                allDone
                  ? 'bg-[#00CD9C]/15 border-[#00CD9C]'
                  : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] hover:border-[#00CD9C]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl font-black flex items-center justify-center text-white ${
                    allDone ? 'bg-[#22C55E]' : 'bg-[#00CD9C]'
                  }`}
                >
                  {allDone ? <Check className="w-6 h-6" /> : unit.number}
                </div>
                <div>
                  <div className="font-black text-sm sm:text-base">{unit.titleUz}</div>
                  <div className="text-xs font-bold text-slate-500">
                    {unit.subtitleUz} · {solvedHere}/{unitPuzzles.length}
                  </div>
                </div>
              </div>
              <Play className="w-5 h-5 text-[#00CD9C] shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
