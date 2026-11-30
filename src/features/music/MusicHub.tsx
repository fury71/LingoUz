import React, { useState } from 'react';
import { Check, Music, Play } from 'lucide-react';
import { MUSIC_UNITS, NOTE_COLORS } from './musicCurriculum';
import { MusicLessonRunner } from './MusicLessonRunner';
import { MusicUnit } from '../../types';
import { Mascot } from '../../components/Mascot';
import { useAppStore } from '../../store/useAppStore';
import { playMusicNote, playPop } from '../../audio/soundEngine';

export const MusicHub: React.FC = () => {
  const { musicCompletedUnits, equippedOutfit } = useAppStore();
  const safeMusic = musicCompletedUnits ?? [];
  const [activeUnit, setActiveUnit] = useState<MusicUnit | null>(null);

  if (activeUnit) {
    return <MusicLessonRunner unit={activeUnit} onExit={() => setActiveUnit(null)} />;
  }

  return (
    <div className="flex flex-col gap-5 pb-8">
      <div className="rounded-3xl bg-[#CE82FF] border-b-4 border-[#A568CC] p-5 text-white flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Mascot mood="music" size={72} outfit={equippedOutfit} />
          <div>
            <div className="text-xs font-black uppercase opacity-90">Musiqa kursi</div>
            <h1 className="text-xl sm:text-2xl font-black">Musiqa va ritm</h1>
            <p className="text-xs font-bold opacity-90">
              7 ta interaktiv bo‘lim: pianino, notalar va ritm o‘yinlari ·{' '}
              {safeMusic.length > 0 ? `${safeMusic.length}/7 bajarildi` : 'Hali boshlanmagan'}
            </p>
          </div>
        </div>
        <Music className="w-8 h-8 opacity-80 shrink-0" />
      </div>

      {/* Free-play Mini Piano Sandbox */}
      <div className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4">
        <div className="text-xs font-black uppercase text-[#CE82FF] mb-2">
          Erkin pianino (sinab ko‘ring)
        </div>
        <div className="grid grid-cols-8 gap-1.5">
          {Object.entries(NOTE_COLORS).map(([note, info]) => (
            <button
              key={note}
              onClick={() => playMusicNote(note, 0.45)}
              className="h-16 rounded-xl border-2 border-b-4 text-white font-black text-xs flex items-end justify-center pb-1.5 active:translate-y-[2px] cursor-pointer"
              style={{ backgroundColor: info.bg, borderColor: info.lip }}
            >
              {note.replace(/[0-9]/g, '')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {MUSIC_UNITS.map((unit) => {
          const done = safeMusic.includes(unit.id);
          return (
            <button
              key={unit.id}
              onClick={() => {
                playPop();
                setActiveUnit(unit);
              }}
              className={`p-4 rounded-2xl border-2 border-b-4 text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                done
                  ? 'bg-[#CE82FF]/15 border-[#CE82FF]'
                  : 'bg-white dark:bg-[#1A2C32] border-slate-200 dark:border-[#37464F] hover:border-[#CE82FF]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl font-black flex items-center justify-center text-white ${
                    done ? 'bg-[#22C55E]' : 'bg-[#CE82FF]'
                  }`}
                >
                  {done ? <Check className="w-6 h-6" /> : unit.number}
                </div>
                <div>
                  <div className="font-black text-sm sm:text-base">{unit.titleUz}</div>
                  <div className="text-xs font-bold text-slate-500">{unit.subtitleUz}</div>
                </div>
              </div>
              <Play className="w-5 h-5 text-[#CE82FF] shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
