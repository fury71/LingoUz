import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Clock, Trophy } from 'lucide-react';
import { computeLeagueStandings, LEAGUES, useAppStore } from '../../store/useAppStore';
import { AppleEmoji } from '../../components/AppleEmoji';
import { AvatarVisual } from '../../components/AvatarVisual';
import { isFirestoreConfigured, subscribeToLeagueStandings, syncUserWeeklyXp } from '../../firebase';
import { LeagueUser } from '../../types';
import { formatCountdown, getEffectiveNow, getMsUntilNextMonday } from '../../utils/timeEngine';

export const LeaguesPage: React.FC = () => {
  const {
    user,
    leagueIndex,
    leagueWeekKey,
    weeklyXp,
    simulatedLeagueUsers,
    devDayOffset,
    pendingLeagueResult,
    dismissLeagueResult,
  } = useAppStore();

  const [cloudUsers, setCloudUsers] = useState<LeagueUser[] | null>(null);
  const currentLeague = LEAGUES[leagueIndex] || LEAGUES[0];
  const now = getEffectiveNow(devDayOffset);
  const msLeft = getMsUntilNextMonday(now);

  useEffect(() => {
    if (!isFirestoreConfigured()) return;
    syncUserWeeklyXp({
      userId: user.id,
      nickname: user.nickname,
      avatarEmoji: user.avatarEmoji,
      avatarBg: user.avatarBg,
      weeklyXp,
      leagueId: currentLeague.id,
      weekKey: leagueWeekKey,
    });
    const unsub = subscribeToLeagueStandings(currentLeague.id, leagueWeekKey, (rows) => {
      if (rows.length > 0) setCloudUsers(rows);
    });
    return () => unsub();
  }, [user, weeklyXp, currentLeague.id, leagueWeekKey]);

  const { list, rank } = useMemo(() => {
    const safeSimulated = Array.isArray(simulatedLeagueUsers) ? simulatedLeagueUsers : [];
    const source = cloudUsers && cloudUsers.length > 5 ? cloudUsers : safeSimulated;
    return computeLeagueStandings(source, {
      id: user.id,
      name: user.nickname,
      avatarEmoji: user.avatarEmoji,
      avatarBg: user.avatarBg,
      weeklyXp,
    });
  }, [cloudUsers, simulatedLeagueUsers, user, weeklyXp]);

  return (
    <div className="flex flex-col gap-5 pb-8">
      {/* League Header */}
      <div
        className="rounded-3xl p-5 text-white border-b-4 flex flex-col gap-3"
        style={{ backgroundColor: currentLeague.color, borderColor: 'rgba(0,0,0,0.22)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
              <AppleEmoji emoji={currentLeague.badgeEmoji} size={36} />
            </div>
            <div>
              <div className="text-xs font-black uppercase opacity-90">
                {leagueIndex + 1}-bosqich · Haftalik musobaqa
              </div>
              <h1 className="text-2xl font-black">{currentLeague.nameUz}</h1>
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-black/20 text-xs font-black flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>{formatCountdown(msLeft)}</span>
          </div>
        </div>

        {/* 10 League Tiers Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
          {LEAGUES.map((lg, i) => (
            <div
              key={lg.id}
              title={lg.nameUz}
              className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center border-2 ${
                i === leagueIndex
                  ? 'bg-white text-slate-900 border-white scale-110'
                  : i < leagueIndex
                  ? 'bg-white/25 border-white/40'
                  : 'bg-black/20 border-transparent opacity-55'
              }`}
            >
              <AppleEmoji emoji={lg.badgeEmoji} size={20} />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs font-black px-1">
        <span className="text-[#22C55E] flex items-center gap-1">
          <ArrowUp className="w-4 h-4" /> Top 10: Yuqori ligaga chiqadi
        </span>
        <span className="text-slate-400">Sizning o‘rningiz: #{rank}</span>
        <span className="text-[#FF4B4B] flex items-center gap-1">
          <ArrowDown className="w-4 h-4" /> Quyi 5: Tushadi
        </span>
      </div>

      {/* Standings List */}
      <div className="rounded-3xl border-2 border-slate-200 dark:border-[#37464F] bg-white dark:bg-[#1A2C32] overflow-hidden divide-y divide-slate-100 dark:divide-[#37464F]">
        {list.map((entry, idx) => {
          const pos = idx + 1;
          const isPromo = pos <= 10;
          const isDemo = pos > list.length - 5 && list.length >= 15;
          return (
            <div
              key={entry.id}
              className={`px-4 py-3 flex items-center justify-between gap-3 ${
                entry.isCurrentUser ? 'bg-[#1CB0F6]/15' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 text-center font-black text-sm ${
                    pos === 1
                      ? 'text-[#FFC800]'
                      : isPromo
                      ? 'text-[#22C55E]'
                      : isDemo
                      ? 'text-[#FF4B4B]'
                      : 'text-slate-400'
                  }`}
                >
                  {pos}
                </span>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-transparent"
                  style={{
                    backgroundColor: entry.avatarEmoji === '🦉' ? 'transparent' : entry.avatarBg,
                  }}
                >
                  <AvatarVisual
                    emoji={entry.avatarEmoji}
                    size={entry.avatarEmoji === '🦉' ? 34 : 22}
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-black text-sm truncate">
                    {entry.name} {entry.isCurrentUser ? '(Siz)' : ''}
                  </div>
                  {isPromo && pos <= 3 && (
                    <span className="text-[10px] font-black text-[#FFC800]">Podium zonasi</span>
                  )}
                </div>
              </div>
              <div className="font-black text-sm text-slate-600 dark:text-slate-200 shrink-0">
                {entry.weeklyXp} XP
              </div>
            </div>
          );
        })}
      </div>

      {/* League End Result Modal */}
      {pendingLeagueResult && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1A2C32] border-2 border-[#FFC800] p-6 text-center flex flex-col items-center gap-4">
            <Trophy className="w-14 h-14 text-[#FFC800]" />
            <h3 className="text-2xl font-black">Haftalik musobaqa natijasi</h3>
            <p className="text-sm font-bold text-slate-500 dark:text-slate-300">
              {pendingLeagueResult.oldLeague}da #{pendingLeagueResult.rank}-o‘rinni egalladingiz!
            </p>
            <div className="px-4 py-2 rounded-2xl bg-[#22C55E]/15 text-[#22C55E] font-black text-sm">
              {pendingLeagueResult.promoted
                ? `Tabriklaymiz! ${pendingLeagueResult.newLeague}ga ko‘tarildingiz!`
                : pendingLeagueResult.demoted
                ? `${pendingLeagueResult.newLeague}ga tushdingiz`
                : `${pendingLeagueResult.newLeague}da qoldingiz`}
            </div>
            <div className="font-black text-[#1CB0F6]">+{pendingLeagueResult.rewardGems} Olmos</div>
            <button
              onClick={dismissLeagueResult}
              className="w-full py-3.5 rounded-2xl bg-[#22C55E] border-2 border-[#16A34A] border-b-4 text-white font-black cursor-pointer"
            >
              DAVOM ETISH
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
