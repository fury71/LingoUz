import React, { useEffect, useState } from 'react';
import { Calendar, Flame, Share2, Snowflake, Sparkles, X } from 'lucide-react';
import { Mascot } from '../../components/Mascot';
import { useAppStore } from '../../store/useAppStore';
import { getDayOffsetDateKey, getEffectiveNow, getLast7DayKeys } from '../../utils/timeEngine';
import { playPop } from '../../audio/soundEngine';

const UZ_WEEK_DAYS = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];

interface StreakScreenProps {
  streakCount: number;
  activeDates: string[];
  frozenDates: string[];
  onClose: () => void;
}

export const StreakScreen: React.FC<StreakScreenProps> = ({
  streakCount,
  activeDates,
  frozenDates,
  onClose,
}) => {
  const { equippedOutfit, streakFreezes, devDayOffset, lastBrokenStreak, repairBrokenStreak, gems } =
    useAppStore();
  const [displayNum, setDisplayNum] = useState(Math.max(0, streakCount - 1));
  const [showCalendar, setShowCalendar] = useState(false);
  const [shareMsg, setShareMsg] = useState('');

  useEffect(() => {
    const id = setTimeout(() => setDisplayNum(streakCount), 240);
    return () => clearTimeout(id);
  }, [streakCount]);

  const now = getEffectiveNow(devDayOffset);
  const todayKey = getDayOffsetDateKey(devDayOffset);
  const last7 = getLast7DayKeys(todayKey);

  const handleShareStreak = async () => {
    playPop();
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 720, 420);
      grad.addColorStop(0, '#131F24');
      grad.addColorStop(1, '#1E3A2F');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 420);
      ctx.fillStyle = '#FF9600';
      ctx.font = '900 84px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🔥 ${streakCount}`, 360, 180);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 34px Nunito, sans-serif';
      ctx.fillText('kunlik streak — LingoUz!', 360, 245);
      ctx.fillStyle = '#22C55E';
      ctx.font = '700 22px Nunito, sans-serif';
      ctx.fillText("Har kuni ozgina mashq katta natija beradi", 360, 310);

      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], 'lingouz-streak.png', { type: 'image/png' });
        if (navigator.share && navigator.canShare?.({ files: [file] })) {
          try {
            await navigator.share({
              title: 'LingoUz Streak',
              text: `Men LingoUz da ${streakCount} kunlik streak qildim!`,
              files: [file],
            });
            setShareMsg('Ulashildi!');
            return;
          } catch {
            // fallback download
          }
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'lingouz-streak.png';
        a.click();
        URL.revokeObjectURL(url);
        setShareMsg('Rasm saqlandi!');
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#131F24] text-white flex flex-col items-center justify-between px-5 py-6 overflow-y-auto">
      {/* Floating sparkles */}
      <div className="w-full max-w-md flex items-center justify-between">
        <button
          onClick={() => setShowCalendar((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A2C32] border border-[#37464F] text-xs font-black cursor-pointer"
        >
          <Calendar className="w-4 h-4 text-[#FF9600]" />
          <span>Taqvim</span>
        </button>
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1CB0F6]/15 text-[#1CB0F6] text-xs font-black">
          <Snowflake className="w-4 h-4" />
          <span>{streakFreezes}/2 muzlatgich</span>
        </div>
        <button
          onClick={onClose}
          aria-label="Yopish"
          className="p-2 rounded-xl text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 my-4 max-w-md w-full relative">
        <Sparkles className="w-7 h-7 text-[#FFC800] absolute top-2 left-6 animate-pulse" />
        <Sparkles className="w-6 h-6 text-[#FFC800] absolute top-14 right-8 animate-bounce" />

        {/* Proud Lingoman + Giant Flame */}
        <div className="relative flex items-center justify-center">
          <div className="w-44 h-44 rounded-full bg-[#FF9600]/15 blur-xl absolute" />
          <Mascot mood="proud" size={160} outfit={equippedOutfit} />
        </div>

        <div className="flex items-center gap-2">
          <Flame className="w-12 h-12 text-[#FF9600] fill-[#FF9600] drop-shadow" />
          <span className="text-6xl font-black bg-gradient-to-b from-[#FFC800] to-[#FF9600] bg-clip-text text-transparent transition-all">
            {displayNum}
          </span>
        </div>
        <div className="text-xl font-black tracking-wide">kunlik streak</div>

        {/* 7-day row */}
        <div className="w-full rounded-3xl bg-[#1A2C32] border-2 border-[#37464F] p-4 grid grid-cols-7 gap-1.5">
          {last7.map((dKey) => {
            const dt = new Date(`${dKey}T00:00:00Z`);
            const dayName = UZ_WEEK_DAYS[dt.getUTCDay()];
            const isActive = activeDates.includes(dKey);
            const isFrozen = frozenDates.includes(dKey);
            return (
              <div key={dKey} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-black text-slate-400">{dayName}</span>
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs border-2 ${
                    isActive
                      ? 'bg-[#FF9600] border-[#FFC800] text-white'
                      : isFrozen
                      ? 'bg-[#1CB0F6] border-[#7DD3FC] text-white'
                      : 'bg-[#131F24] border-[#37464F] text-slate-500'
                  }`}
                >
                  {isActive ? '✓' : isFrozen ? '❄' : '•'}
                </div>
              </div>
            );
          })}
        </div>

        {/* Optional 24h Streak Repair */}
        {lastBrokenStreak && now - lastBrokenStreak.brokenAt <= 24 * 60 * 60 * 1000 && (
          <div className="w-full rounded-2xl bg-[#FF4B4B]/15 border-2 border-[#FF4B4B] p-3 flex items-center justify-between gap-2 text-left">
            <div className="text-xs font-extrabold">
              Kecha {lastBrokenStreak.count} kunlik streak uzildi! 24 soat ichida tiklang:
            </div>
            <button
              disabled={gems < 60}
              onClick={() => repairBrokenStreak()}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-[#FF4B4B] text-white font-black text-xs cursor-pointer"
            >
              Tiklash (60 💎)
            </button>
          </div>
        )}

        {showCalendar && (
          <div className="w-full rounded-2xl bg-[#1A2C32] border border-[#37464F] p-4 text-left">
            <div className="text-xs font-black uppercase text-[#FFC800] mb-2">
              Faol kunlar ({activeDates.length} kun)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeDates.slice(-14).map((d) => (
                <span key={d} className="px-2 py-1 rounded-lg bg-[#22C55E]/20 text-[#4ADE80] text-[11px] font-black">
                  {d}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="w-full max-w-md flex flex-col gap-2.5">
        <button
          onClick={handleShareStreak}
          className="w-full py-3 rounded-2xl bg-[#1A2C32] border-2 border-[#37464F] border-b-4 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Share2 className="w-4 h-4 text-[#1CB0F6]" />
          <span>{shareMsg || 'NATIJANI ULASHISH'}</span>
        </button>
        <button
          onClick={onClose}
          className="w-full py-4 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 text-white font-black text-base cursor-pointer"
        >
          STREAKNI SAQLASH
        </button>
      </div>
    </div>
  );
};
