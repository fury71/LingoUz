import React from 'react';
import confetti from 'canvas-confetti';
import { Award, Check, Gem } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ACHIEVEMENTS } from '../../data/shopAndAchievements';
import { AppleEmoji } from '../../components/AppleEmoji';
import { playChest } from '../../audio/soundEngine';

export const QuestsPage: React.FC = () => {
  const {
    quests,
    claimQuest,
    unlockedAchievements,
    xp,
    streak,
    words,
    lessonsCompletedCount,
    perfectLessonsCount,
    chessSolvedPuzzles,
    mathCompletedUnits,
    musicCompletedUnits,
  } = useAppStore();

  const safeQuests = quests ?? [];
  const safeUnlocked = unlockedAchievements ?? [];
  const safeWords = words ?? [];
  const safeChess = chessSolvedPuzzles ?? [];
  const safeMath = mathCompletedUnits ?? [];
  const safeMusic = musicCompletedUnits ?? [];

  const metricVal = (metric: string) => {
    switch (metric) {
      case 'xp':
        return xp;
      case 'streak':
        return streak;
      case 'words':
        return safeWords.length;
      case 'lessons':
        return lessonsCompletedCount;
      case 'perfect':
        return perfectLessonsCount;
      case 'chess':
        return safeChess.length;
      case 'math':
        return safeMath.length;
      case 'music':
        return safeMusic.length;
      default:
        return 0;
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div>
        <h1 className="text-2xl font-black">Kunlik vazifalar</h1>
        <p className="text-sm font-bold text-slate-500">
          Vazifalarni bajaring va qo‘shimcha olmoslar yutib oling
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {safeQuests.length === 0 ? (
          <div className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-5 text-center">
            <div className="font-black text-base">Hali boshlanmagan</div>
            <p className="text-xs font-bold text-slate-500 mt-1">
              Bugungi vazifalar hali boshlanmagan. Istalgan darsni boshlab vazifalarni oching!
            </p>
          </div>
        ) : (
          safeQuests.map((q) => {
            const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
            const ready = q.progress >= q.target && !q.claimed;
            return (
              <div
                key={q.id}
                className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-black text-base">{q.titleUz}</h3>
                    <p className="text-xs font-bold text-slate-500">{q.descriptionUz}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#1CB0F6]/15 text-[#1CB0F6] font-black text-xs shrink-0">
                    <Gem className="w-3.5 h-3.5 fill-[#1CB0F6]" />+{q.rewardGems}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3.5 rounded-full bg-slate-200 dark:bg-[#131F24] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#FFC800] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-black text-slate-400">
                    {Math.min(q.progress, q.target)}/{q.target}
                  </span>
                </div>

                {q.claimed ? (
                  <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#22C55E]">
                    <Check className="w-4 h-4" /> Mukofot olindi!
                  </div>
                ) : ready ? (
                  <button
                    onClick={() => {
                      playChest();
                      confetti({ particleCount: 55, spread: 50 });
                      claimQuest(q.id);
                    }}
                    className="w-full py-2.5 rounded-2xl bg-[#FFC800] border-2 border-[#E5B400] border-b-4 text-[#131F24] font-black text-sm cursor-pointer"
                  >
                    MUKOFOTNI OLISH (+{q.rewardGems} 💎)
                  </button>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      {/* Achievements */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[#FFC800]" />
          <h2 className="text-xl font-black">Yutuqlar ({safeUnlocked.length}/{ACHIEVEMENTS.length})</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const val = metricVal(ach.metric);
            const unlocked = safeUnlocked.includes(ach.id) || val >= ach.target;
            const pct = Math.min(100, Math.round((val / ach.target) * 100));
            return (
              <div
                key={ach.id}
                className={`rounded-2xl border-2 p-4 flex items-center gap-3 ${
                  unlocked
                    ? 'border-[#FFC800] bg-[#FFC800]/10'
                    : 'border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32]'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-[#131F24] flex items-center justify-center shrink-0">
                  <AppleEmoji emoji={ach.emoji} size={28} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-black text-sm truncate">{ach.titleUz}</div>
                  <div className="text-[11px] font-bold text-slate-500">{ach.descriptionUz}</div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-[#131F24] mt-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${unlocked ? 'bg-[#FFC800]' : 'bg-[#22C55E]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
